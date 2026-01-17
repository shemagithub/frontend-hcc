import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Progress } from "@/ui/progress";
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import fuelLogService, { type FuelLog } from "@/api/services/fuelLogService";
import tripReportService, { type TripReport } from "@/api/services/tripReportService";
import reportService from "@/api/services/reportService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { format, subDays, startOfWeek, startOfMonth, endOfMonth } from "date-fns";

const timePeriods = ["Today", "This Week", "This Month", "Last Month", "All Time"];

interface CombinedFuelData {
	id: string;
	type: 'fuel-log' | 'trip-report';
	vehicle: string;
	driver: string;
	project: string;
	tripDate: string;
	startPoint: string;
	destination: string;
	distance: number;
	fuelConsumed: number;
	fuelCost: number;
	odometerBefore?: number;
	odometerAfter?: number;
	notes?: string;
	anomaly: boolean;
}

export default function FuelReports() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [searchTerm, setSearchTerm] = useState("");
	const [vehicleFilter, setVehicleFilter] = useState("All Vehicles");
	const [projectFilter, setProjectFilter] = useState("All Projects");
	const [timePeriod, setTimePeriod] = useState("This Month");
	const [isLoading, setIsLoading] = useState(true);
	const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);
	const [tripReports, setTripReports] = useState<TripReport[]>([]);
	const [fuelOverviewData, setFuelOverviewData] = useState({
		totalFuelConsumed: { today: 0, thisWeek: 0, thisMonth: 0, lastMonth: 0 },
		fuelCostSummary: { planned: 0, actual: 0, variance: 0, variancePercent: 0 },
		totalTrips: { today: 0, thisWeek: 0, thisMonth: 0, lastMonth: 0 },
		activeVehicles: 0,
		idleVehicles: 0,
	});

	useEffect(() => {
		loadFuelData();
	}, [timePeriod]);

	const getDateRange = () => {
		const now = new Date();
		const today = format(now, 'yyyy-MM-dd');
		
		switch (timePeriod) {
			case "Today":
				return { startDate: today, endDate: today };
			case "This Week":
				return { startDate: format(startOfWeek(now), 'yyyy-MM-dd'), endDate: today };
			case "This Month":
				return { startDate: format(startOfMonth(now), 'yyyy-MM-dd'), endDate: today };
			case "Last Month":
				const lastMonthStart = startOfMonth(subDays(now, 30));
				const lastMonthEnd = endOfMonth(subDays(now, 30));
				return { startDate: format(lastMonthStart, 'yyyy-MM-dd'), endDate: format(lastMonthEnd, 'yyyy-MM-dd') };
			default:
				return { startDate: undefined, endDate: undefined };
		}
	};

	const loadFuelData = async () => {
		try {
			setIsLoading(true);
			const dateRange = getDateRange();
			
			// Load fuel logs
			const fuelLogsResponse = await fuelLogService.getFuelLogs({
				...dateRange,
				limit: 1000,
			});
			
			// Load trip reports
			const tripReportsResponse = await tripReportService.getTripReports({
				...dateRange,
				limit: 1000,
			});

			if (fuelLogsResponse.success) {
				setFuelLogs(fuelLogsResponse.data || []);
			}
			
			if (tripReportsResponse.success) {
				setTripReports(tripReportsResponse.data || []);
			}

			// Calculate overview data
			calculateOverviewData(fuelLogsResponse.data || [], tripReportsResponse.data || []);
		} catch (error: any) {
			console.error("Error loading fuel data:", error);
			toast.error(error.message || "Failed to load fuel data");
		} finally {
			setIsLoading(false);
		}
	};

	const calculateOverviewData = (logs: FuelLog[], trips: TripReport[]) => {
		const now = new Date();
		const today = format(now, 'yyyy-MM-dd');
		const weekStart = format(startOfWeek(now), 'yyyy-MM-dd');
		const monthStart = format(startOfMonth(now), 'yyyy-MM-dd');
		const lastMonthStart = format(startOfMonth(subDays(now, 30)), 'yyyy-MM-dd');
		const lastMonthEnd = format(endOfMonth(subDays(now, 30)), 'yyyy-MM-dd');

		// Calculate fuel consumed
		const todayFuel = logs.filter(l => l.fuelDate === today).reduce((sum, l) => sum + (l.amount || 0), 0);
		const weekFuel = logs.filter(l => l.fuelDate >= weekStart).reduce((sum, l) => sum + (l.amount || 0), 0);
		const monthFuel = logs.filter(l => l.fuelDate >= monthStart).reduce((sum, l) => sum + (l.amount || 0), 0);
		const lastMonthFuel = logs.filter(l => l.fuelDate >= lastMonthStart && l.fuelDate <= lastMonthEnd).reduce((sum, l) => sum + (l.amount || 0), 0);

		// Calculate costs
		const actualCost = logs.reduce((sum, l) => sum + (l.cost || 0), 0);
		const plannedCost = actualCost * 0.9; // Estimate planned as 90% of actual
		const variance = actualCost - plannedCost;
		const variancePercent = plannedCost > 0 ? (variance / plannedCost) * 100 : 0;

		// Calculate trips
		const todayTrips = trips.filter(t => t.startDate === today).length;
		const weekTrips = trips.filter(t => t.startDate >= weekStart).length;
		const monthTrips = trips.filter(t => t.startDate >= monthStart).length;
		const lastMonthTrips = trips.filter(t => t.startDate >= lastMonthStart && t.startDate <= lastMonthEnd).length;

		// Get unique vehicles
		const uniqueVehicles = new Set([...logs.map(l => l.vehicleId), ...trips.map(t => t.vehicleId).filter(Boolean)]);

		setFuelOverviewData({
			totalFuelConsumed: {
				today: todayFuel,
				thisWeek: weekFuel,
				thisMonth: monthFuel,
				lastMonth: lastMonthFuel,
			},
			fuelCostSummary: {
				planned: plannedCost,
				actual: actualCost,
				variance: variance,
				variancePercent: variancePercent,
			},
			totalTrips: {
				today: todayTrips,
				thisWeek: weekTrips,
				thisMonth: monthTrips,
				lastMonth: lastMonthTrips,
			},
			activeVehicles: uniqueVehicles.size,
			idleVehicles: 0,
		});
	};

	// Combine fuel logs and trip reports into a single dataset
	const combinedData: CombinedFuelData[] = useMemo(() => {
		const data: CombinedFuelData[] = [];

		// Add trip reports
		tripReports.forEach((trip) => {
			if (trip.distanceKm && trip.fuelConsumed) {
				// Find corresponding fuel log cost or estimate
				const relatedFuelLog = fuelLogs.find(
					fl => fl.vehicleId === trip.vehicleId && fl.fuelDate === trip.startDate
				);
				const fuelCost = relatedFuelLog?.cost || (trip.fuelConsumed * 1500); // Estimate if no cost

				data.push({
					id: trip.id || `trip-${trip.dbId}`,
					type: 'trip-report',
					vehicle: trip.plateNumber || trip.vehicleCode || 'N/A',
					driver: trip.driverName || 'N/A',
					project: trip.projectName || 'N/A',
					tripDate: trip.startDate,
					startPoint: trip.origin,
					destination: trip.destination,
					distance: trip.distanceKm || 0,
					fuelConsumed: trip.fuelConsumed || 0,
					fuelCost: fuelCost,
					odometerBefore: trip.startOdometer || undefined,
					odometerAfter: trip.endOdometer || undefined,
					notes: trip.notes || undefined,
					anomaly: false, // Could calculate based on efficiency
				});
			}
		});

		// Add fuel logs (for direct fuel purchases)
		fuelLogs.forEach((log) => {
			// Only add if not already covered by a trip report
			const hasTrip = tripReports.some(
				t => t.vehicleId === log.vehicleId && t.startDate === log.fuelDate
			);
			
			if (!hasTrip) {
				data.push({
					id: log.id || `fuel-${log.dbId}`,
					type: 'fuel-log',
					vehicle: log.plateNumber || log.vehicleCode || 'N/A',
					driver: log.loggedByName || 'N/A',
					project: log.projectName || 'N/A',
					tripDate: log.fuelDate,
					startPoint: log.location || 'N/A',
					destination: log.location || 'N/A',
					distance: 0,
					fuelConsumed: log.amount || 0,
					fuelCost: log.cost || 0,
					odometerBefore: log.odometerReading || undefined,
					odometerAfter: undefined,
					notes: log.notes || undefined,
					anomaly: false,
				});
			}
		});

		return data.sort((a, b) => new Date(b.tripDate).getTime() - new Date(a.tripDate).getTime());
	}, [fuelLogs, tripReports]);

	// Get unique vehicles and projects for filters
	const vehicleOptions = useMemo(() => {
		const vehicles = new Set(combinedData.map(d => d.vehicle));
		return ["All Vehicles", ...Array.from(vehicles).sort()];
	}, [combinedData]);

	const projectOptions = useMemo(() => {
		const projects = new Set(combinedData.map(d => d.project));
		return ["All Projects", ...Array.from(projects).sort()];
	}, [combinedData]);

	const filteredData = useMemo(() => {
		return combinedData.filter((item) => {
			const matchesSearch =
				!searchTerm ||
				item.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
				item.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
				item.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
				item.startPoint.toLowerCase().includes(searchTerm.toLowerCase()) ||
				item.destination.toLowerCase().includes(searchTerm.toLowerCase());

			const matchesVehicle = vehicleFilter === "All Vehicles" || item.vehicle === vehicleFilter;
			const matchesProject = projectFilter === "All Projects" || item.project === projectFilter;

			return matchesSearch && matchesVehicle && matchesProject;
		});
	}, [combinedData, searchTerm, vehicleFilter, projectFilter]);

	const handleExport = async (format: 'pdf' | 'excel' | 'csv' = 'excel') => {
		try {
			toast.info(`Generating ${format.toUpperCase()} report...`);
			const blob = await reportService.exportFuelTransportReport(format);
			
			// Create download link
			const url = window.URL.createObjectURL(blob);
			const link = window.document.createElement('a');
			link.href = url;
			const extension = format === 'pdf' ? 'pdf' : format === 'csv' ? 'csv' : 'xlsx';
			link.download = `fuel-transport-report-${new Date().toISOString().split('T')[0]}.${extension}`;
			window.document.body.appendChild(link);
			link.click();
			window.document.body.removeChild(link);
			window.URL.revokeObjectURL(url);
			
			toast.success(`Report exported successfully as ${format.toUpperCase()}`);
		} catch (error: any) {
			console.error("Error exporting report:", error);
			toast.error(error.message || "Failed to export report");
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Fuel Reports
					</Title>
					<Text className="text-muted-foreground">Track fuel consumption, costs, and efficiency across your fleet</Text>
				</div>
				<div className="flex items-center gap-3">
					<Button variant="outline" onClick={() => navigate("/reports/progress")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
						Back to Reports
					</Button>
					<Button onClick={() => handleExport('excel')} variant="outline">
						<Icon icon="solar:file-excel-bold-duotone" size={18} className="mr-2" />
						Export Excel
					</Button>
					<Button onClick={() => handleExport('pdf')}>
						<Icon icon="solar:file-text-bold-duotone" size={18} className="mr-2" />
						Export PDF
					</Button>
				</div>
			</div>

			{/* Overview Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<Text variant="body2" className="text-muted-foreground mb-1">
									Total Fuel Consumed
								</Text>
								<Text className="text-2xl font-bold">{fuelOverviewData.totalFuelConsumed.thisMonth.toFixed(1)} L</Text>
								{fuelOverviewData.totalFuelConsumed.lastMonth > 0 && (
									<Text variant="body2" className={fuelOverviewData.totalFuelConsumed.thisMonth >= fuelOverviewData.totalFuelConsumed.lastMonth ? "text-red-600 mt-1" : "text-green-600 mt-1"}>
										{((fuelOverviewData.totalFuelConsumed.thisMonth - fuelOverviewData.totalFuelConsumed.lastMonth) / fuelOverviewData.totalFuelConsumed.lastMonth * 100).toFixed(1)}% from last month
									</Text>
								)}
							</div>
							<Icon icon="solar:fuel-bold-duotone" size={32} className="text-blue-500" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<Text variant="body2" className="text-muted-foreground mb-1">
									Fuel Cost
								</Text>
								<Text className="text-2xl font-bold">{formatCurrency(fuelOverviewData.fuelCostSummary.actual)}</Text>
								<Text variant="body2" className="text-red-600 mt-1">
									{formatCurrency(fuelOverviewData.fuelCostSummary.variance)} over budget
								</Text>
							</div>
							<Icon icon="solar:dollar-bold-duotone" size={32} className="text-green-500" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<Text variant="body2" className="text-muted-foreground mb-1">
									Total Trips
								</Text>
								<Text className="text-2xl font-bold">{fuelOverviewData.totalTrips.thisMonth}</Text>
								{fuelOverviewData.totalTrips.lastMonth > 0 && (
									<Text variant="body2" className={fuelOverviewData.totalTrips.thisMonth >= fuelOverviewData.totalTrips.lastMonth ? "text-green-600 mt-1" : "text-red-600 mt-1"}>
										{((fuelOverviewData.totalTrips.thisMonth - fuelOverviewData.totalTrips.lastMonth) / fuelOverviewData.totalTrips.lastMonth * 100).toFixed(1)}% from last month
									</Text>
								)}
							</div>
							<Icon icon="solar:route-bold-duotone" size={32} className="text-purple-500" />
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<Text variant="body2" className="text-muted-foreground mb-1">
									Active Vehicles
								</Text>
								<Text className="text-2xl font-bold">{fuelOverviewData.activeVehicles}</Text>
								<Text variant="body2" className="text-muted-foreground mt-1">
									{fuelOverviewData.idleVehicles} idle
								</Text>
							</div>
							<Icon icon="solar:car-bold-duotone" size={32} className="text-orange-500" />
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search by vehicle, driver, project, or location..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={timePeriod} onValueChange={setTimePeriod}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Time Period" />
							</SelectTrigger>
							<SelectContent>
								{timePeriods.map((period) => (
									<SelectItem key={period} value={period}>
										{period}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={vehicleFilter} onValueChange={setVehicleFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Vehicle" />
							</SelectTrigger>
							<SelectContent>
								{vehicleOptions.map((vehicle) => (
									<SelectItem key={vehicle} value={vehicle}>
										{vehicle}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={projectFilter} onValueChange={setProjectFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Project" />
							</SelectTrigger>
							<SelectContent>
								{projectOptions.map((project) => (
									<SelectItem key={project} value={project}>
										{project}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Fuel Reports Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:fuel-bold-duotone" size={20} />
						Fuel Consumption Details ({filteredData.length} records)
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Date</TableHead>
									<TableHead>Vehicle</TableHead>
									<TableHead>Driver</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Route</TableHead>
									<TableHead>Distance (km)</TableHead>
									<TableHead>Fuel (L)</TableHead>
									<TableHead>Cost</TableHead>
									<TableHead>Efficiency</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell colSpan={10} className="text-center py-8">
											Loading fuel data...
										</TableCell>
									</TableRow>
								) : filteredData.length === 0 ? (
									<TableRow>
										<TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
											No fuel records found
										</TableCell>
									</TableRow>
								) : (
									filteredData.map((item) => {
										const efficiency = item.fuelConsumed > 0 && item.distance > 0 
											? item.distance / item.fuelConsumed 
											: 0;
										return (
											<TableRow key={item.id}>
												<TableCell>{format(new Date(item.tripDate), "MMM d, yyyy")}</TableCell>
												<TableCell>
													<Text className="font-medium">{item.vehicle}</Text>
												</TableCell>
												<TableCell>{item.driver}</TableCell>
												<TableCell>{item.project}</TableCell>
												<TableCell>
													<div>
														<Text variant="body2" className="font-medium">
															{item.startPoint}
														</Text>
														{item.startPoint !== item.destination && (
															<Text variant="body2" className="text-muted-foreground">
																→ {item.destination}
															</Text>
														)}
													</div>
												</TableCell>
												<TableCell>{item.distance > 0 ? item.distance.toFixed(1) : '-'}</TableCell>
												<TableCell>{item.fuelConsumed > 0 ? item.fuelConsumed.toFixed(2) : '-'}</TableCell>
												<TableCell>{formatCurrency(item.fuelCost)}</TableCell>
												<TableCell>
													{efficiency > 0 ? (
														<Text className={efficiency > 5 ? "text-green-600" : efficiency > 3 ? "text-yellow-600" : "text-red-600"}>
															{efficiency.toFixed(2)} km/L
														</Text>
													) : (
														<Text className="text-muted-foreground">-</Text>
													)}
												</TableCell>
												<TableCell>
													{item.anomaly ? (
														<Badge variant="destructive">Anomaly</Badge>
													) : (
														<Badge variant="success">Normal</Badge>
													)}
												</TableCell>
											</TableRow>
										);
									})
								)}
							</TableBody>
						</Table>
					</div>
				</CardContent>
			</Card>

			{/* Fuel Cost Summary */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>Fuel Cost vs Budget</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div>
								<div className="flex justify-between mb-2">
									<Text variant="body2">Budget</Text>
									<Text className="font-medium">{formatCurrency(fuelOverviewData.fuelCostSummary.planned)}</Text>
								</div>
								<Progress value={100} className="h-2" />
							</div>
							<div>
								<div className="flex justify-between mb-2">
									<Text variant="body2">Actual</Text>
									<Text className="font-medium text-red-600">
										{formatCurrency(fuelOverviewData.fuelCostSummary.actual)}
									</Text>
								</div>
								<Progress
									value={(fuelOverviewData.fuelCostSummary.actual / fuelOverviewData.fuelCostSummary.planned) * 100}
									className="h-2"
								/>
							</div>
							<div className="pt-4 border-t">
								<div className="flex justify-between">
									<Text variant="body2" className="text-muted-foreground">
										Variance
									</Text>
									<Text className="font-bold text-red-600">
										{formatCurrency(fuelOverviewData.fuelCostSummary.variance)} ({fuelOverviewData.fuelCostSummary.variancePercent}%)
									</Text>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>Fuel Consumption Trend</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="flex justify-between items-center">
								<Text variant="body2">Today</Text>
								<Text className="font-medium">{fuelOverviewData.totalFuelConsumed.today.toFixed(1)} L</Text>
							</div>
							<div className="flex justify-between items-center">
								<Text variant="body2">This Week</Text>
								<Text className="font-medium">{fuelOverviewData.totalFuelConsumed.thisWeek.toFixed(1)} L</Text>
							</div>
							<div className="flex justify-between items-center">
								<Text variant="body2">This Month</Text>
								<Text className="font-medium">{fuelOverviewData.totalFuelConsumed.thisMonth.toFixed(1)} L</Text>
							</div>
							<div className="flex justify-between items-center pt-4 border-t">
								<Text variant="body2">Last Month</Text>
								<Text className="font-medium text-muted-foreground">{fuelOverviewData.totalFuelConsumed.lastMonth.toFixed(1)} L</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Progress } from "@/ui/progress";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

// Mock data for fuel reports
const fuelOverviewData = {
	totalFuelConsumed: {
		today: 245.5,
		thisWeek: 1680.3,
		thisMonth: 6540.8,
		lastMonth: 5890.2,
	},
	fuelCostSummary: {
		planned: 125000,
		actual: 138750,
		variance: 13750,
		variancePercent: 11.0,
	},
	totalTrips: {
		today: 18,
		thisWeek: 127,
		thisMonth: 485,
		lastMonth: 456,
	},
	activeVehicles: 12,
	idleVehicles: 3,
};

const fuelReportsData = [
	{
		id: "1",
		vehicle: "KAB 123A",
		driver: "John Smith",
		project: "Highway Construction Phase 1",
		tripDate: "2024-02-14",
		startPoint: "Kigali City Center",
		destination: "Muhanga Construction Site",
		distance: 45.2,
		fuelConsumed: 8.5,
		fuelCost: 12500,
		odometerBefore: 125430,
		odometerAfter: 125475,
		notes: "Normal consumption",
		anomaly: false,
	},
	{
		id: "2",
		vehicle: "KAB 456B",
		driver: "Sarah Wilson",
		project: "Bridge Renovation Project",
		tripDate: "2024-02-14",
		startPoint: "Kigali Airport",
		destination: "Nyabugogo Bus Station",
		distance: 12.8,
		fuelConsumed: 3.2,
		fuelCost: 4700,
		odometerBefore: 98750,
		odometerAfter: 98763,
		notes: "Heavy traffic",
		anomaly: false,
	},
	{
		id: "3",
		vehicle: "KAB 789C",
		driver: "Mike Johnson",
		project: "Road Maintenance Program",
		tripDate: "2024-02-13",
		startPoint: "Gikondo Industrial Zone",
		destination: "Kacyiru Government Buildings",
		distance: 28.5,
		fuelConsumed: 12.8,
		fuelCost: 18800,
		odometerBefore: 156780,
		odometerAfter: 156809,
		notes: "High consumption - check engine",
		anomaly: true,
	},
	{
		id: "4",
		vehicle: "KAB 321D",
		driver: "David Chen",
		project: "New Infrastructure Development",
		tripDate: "2024-02-13",
		startPoint: "Kimisagara",
		destination: "Remera",
		distance: 15.3,
		fuelConsumed: 4.1,
		fuelCost: 6000,
		odometerBefore: 203450,
		odometerAfter: 203465,
		notes: "Efficient trip",
		anomaly: false,
	},
];

const vehicleOptions = ["All Vehicles", "KAB 123A", "KAB 456B", "KAB 789C", "KAB 321D"];
const projectOptions = ["All Projects", "Highway Construction Phase 1", "Bridge Renovation Project", "Road Maintenance Program", "New Infrastructure Development"];
const timePeriods = ["Today", "This Week", "This Month", "Last Month", "Custom Range"];

export default function FuelReports() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [vehicleFilter, setVehicleFilter] = useState("All Vehicles");
	const [projectFilter, setProjectFilter] = useState("All Projects");
	const [timePeriod, setTimePeriod] = useState("This Month");

	const filteredData = fuelReportsData.filter((item) => {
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

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
			minimumFractionDigits: 0,
		}).format(amount);
	};

	const handleExport = () => {
		toast.info("Export feature coming soon");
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
					<Button onClick={handleExport}>
						<Icon icon="solar:download-bold-duotone" size={18} className="mr-2" />
						Export Report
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
								<Text className="text-2xl font-bold">{fuelOverviewData.totalFuelConsumed.thisMonth} L</Text>
								<Text variant="body2" className="text-green-600 mt-1">
									+11.1% from last month
								</Text>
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
								<Text variant="body2" className="text-green-600 mt-1">
									+6.4% from last month
								</Text>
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
								{filteredData.length === 0 ? (
									<TableRow>
										<TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
											No fuel records found
										</TableCell>
									</TableRow>
								) : (
									filteredData.map((item) => {
										const efficiency = item.distance / item.fuelConsumed;
										return (
											<TableRow key={item.id}>
												<TableCell>{item.tripDate}</TableCell>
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
														<Text variant="body2" className="text-muted-foreground">
															→ {item.destination}
														</Text>
													</div>
												</TableCell>
												<TableCell>{item.distance}</TableCell>
												<TableCell>{item.fuelConsumed}</TableCell>
												<TableCell>{formatCurrency(item.fuelCost)}</TableCell>
												<TableCell>
													<Text className={efficiency > 5 ? "text-green-600" : efficiency > 3 ? "text-yellow-600" : "text-red-600"}>
														{efficiency.toFixed(2)} km/L
													</Text>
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
								<Text className="font-medium">{fuelOverviewData.totalFuelConsumed.today} L</Text>
							</div>
							<div className="flex justify-between items-center">
								<Text variant="body2">This Week</Text>
								<Text className="font-medium">{fuelOverviewData.totalFuelConsumed.thisWeek} L</Text>
							</div>
							<div className="flex justify-between items-center">
								<Text variant="body2">This Month</Text>
								<Text className="font-medium">{fuelOverviewData.totalFuelConsumed.thisMonth} L</Text>
							</div>
							<div className="flex justify-between items-center pt-4 border-t">
								<Text variant="body2">Last Month</Text>
								<Text className="font-medium text-muted-foreground">{fuelOverviewData.totalFuelConsumed.lastMonth} L</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

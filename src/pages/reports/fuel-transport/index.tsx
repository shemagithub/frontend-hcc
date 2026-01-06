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

// Mock data for fuel and transport reports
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
	{
		id: "5",
		vehicle: "KAB 654E",
		driver: "Lisa Brown",
		project: "Highway Construction Phase 1",
		tripDate: "2024-02-12",
		startPoint: "Kicukiro",
		destination: "Muhanga Construction Site",
		distance: 42.7,
		fuelConsumed: 9.2,
		fuelCost: 13500,
		odometerBefore: 178920,
		odometerAfter: 178963,
		notes: "Normal consumption",
		anomaly: false,
	},
];

const transportReportsData = [
	{
		id: "1",
		vehicle: "KAB 123A",
		driver: "John Smith",
		project: "Highway Construction Phase 1",
		tripDate: "2024-02-14",
		startTime: "08:30",
		endTime: "10:15",
		duration: "1h 45m",
		route: "Kigali → Muhanga",
		distance: 45.2,
		fuelUsed: 8.5,
		status: "Completed",
		alerts: [],
	},
	{
		id: "2",
		vehicle: "KAB 456B",
		driver: "Sarah Wilson",
		project: "Bridge Renovation Project",
		tripDate: "2024-02-14",
		startTime: "14:00",
		endTime: "14:45",
		duration: "45m",
		route: "Airport → Nyabugogo",
		distance: 12.8,
		fuelUsed: 3.2,
		status: "Completed",
		alerts: ["Late reporting"],
	},
	{
		id: "3",
		vehicle: "KAB 789C",
		driver: "Mike Johnson",
		project: "Road Maintenance Program",
		tripDate: "2024-02-13",
		startTime: "09:00",
		endTime: "11:30",
		duration: "2h 30m",
		route: "Gikondo → Kacyiru",
		distance: 28.5,
		fuelUsed: 12.8,
		status: "Completed",
		alerts: ["Overfueling", "Unusual mileage"],
	},
	{
		id: "4",
		vehicle: "KAB 321D",
		driver: "David Chen",
		project: "New Infrastructure Development",
		tripDate: "2024-02-13",
		startTime: "16:00",
		endTime: "16:30",
		duration: "30m",
		route: "Kimisagara → Remera",
		distance: 15.3,
		fuelUsed: 4.1,
		status: "Completed",
		alerts: [],
	},
];

const vehiclePerformanceData = [
	{
		id: "1",
		vehicle: "KAB 123A",
		model: "Toyota Hilux",
		year: 2022,
		fuelEfficiency: 5.3,
		totalTrips: 45,
		totalDistance: 1890.5,
		totalFuelUsed: 356.8,
		maintenanceStatus: "Good",
		performance: "Excellent",
		lastService: "2024-01-15",
		nextService: "2024-04-15",
	},
	{
		id: "2",
		vehicle: "KAB 456B",
		model: "Nissan Navara",
		year: 2021,
		fuelEfficiency: 4.8,
		totalTrips: 38,
		totalDistance: 1524.2,
		totalFuelUsed: 317.5,
		maintenanceStatus: "Good",
		performance: "Good",
		lastService: "2024-02-01",
		nextService: "2024-05-01",
	},
	{
		id: "3",
		vehicle: "KAB 789C",
		model: "Isuzu D-Max",
		year: 2020,
		fuelEfficiency: 2.2,
		totalTrips: 52,
		totalDistance: 2345.8,
		totalFuelUsed: 1066.3,
		maintenanceStatus: "Needs Attention",
		performance: "Poor",
		lastService: "2023-12-10",
		nextService: "2024-03-10",
	},
	{
		id: "4",
		vehicle: "KAB 321D",
		model: "Mitsubishi L200",
		year: 2023,
		fuelEfficiency: 3.7,
		totalTrips: 29,
		totalDistance: 1087.3,
		totalFuelUsed: 293.9,
		maintenanceStatus: "Excellent",
		performance: "Good",
		lastService: "2024-01-20",
		nextService: "2024-04-20",
	},
];

const projects = [
	"All Projects",
	"Highway Construction Phase 1",
	"Bridge Renovation Project",
	"Road Maintenance Program",
	"New Infrastructure Development",
];
const vehicles = ["All Vehicles", "KAB 123A", "KAB 456B", "KAB 789C", "KAB 321D", "KAB 654E"];
const drivers = ["All Drivers", "John Smith", "Sarah Wilson", "Mike Johnson", "David Chen", "Lisa Brown"];
const dateRanges = ["Today", "This Week", "This Month", "Last Month", "Custom Range"];

export default function FuelTransportReports() {
	const [activeTab, setActiveTab] = useState("overview");
	const [searchTerm, setSearchTerm] = useState("");
	const [projectFilter, setProjectFilter] = useState("All Projects");
	const [vehicleFilter, setVehicleFilter] = useState("All Vehicles");
	const [driverFilter, setDriverFilter] = useState("All Drivers");
	const [dateRange, setDateRange] = useState("This Month");
	const [showExportModal, setShowExportModal] = useState(false);

	// Filter fuel reports
	const filteredFuelReports = fuelReportsData.filter((report) => {
		const matchesSearch =
			report.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
			report.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
			report.project.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesProject = projectFilter === "All Projects" || report.project === projectFilter;
		const matchesVehicle = vehicleFilter === "All Vehicles" || report.vehicle === vehicleFilter;
		const matchesDriver = driverFilter === "All Drivers" || report.driver === driverFilter;

		return matchesSearch && matchesProject && matchesVehicle && matchesDriver;
	});

	// Filter transport reports
	const filteredTransportReports = transportReportsData.filter((report) => {
		const matchesSearch =
			report.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
			report.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
			report.project.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesProject = projectFilter === "All Projects" || report.project === projectFilter;
		const matchesVehicle = vehicleFilter === "All Vehicles" || report.vehicle === vehicleFilter;
		const matchesDriver = driverFilter === "All Drivers" || report.driver === driverFilter;

		return matchesSearch && matchesProject && matchesVehicle && matchesDriver;
	});

	const getPerformanceColor = (performance: string) => {
		switch (performance) {
			case "Excellent":
				return "bg-green-100 text-green-800";
			case "Good":
				return "bg-blue-100 text-blue-800";
			case "Average":
				return "bg-yellow-100 text-yellow-800";
			case "Poor":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getMaintenanceColor = (status: string) => {
		switch (status) {
			case "Excellent":
				return "bg-green-100 text-green-800";
			case "Good":
				return "bg-blue-100 text-blue-800";
			case "Needs Attention":
				return "bg-yellow-100 text-yellow-800";
			case "Critical":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getAlertColor = (alert: string) => {
		switch (alert) {
			case "Overfueling":
				return "bg-red-100 text-red-800";
			case "Unusual mileage":
				return "bg-orange-100 text-orange-800";
			case "Late reporting":
				return "bg-yellow-100 text-yellow-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						⛽ Fuel & Transport Reports
					</Title>
					<Text className="text-muted-foreground">
						Comprehensive analytics for fuel consumption, vehicle performance, and transport efficiency
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowExportModal(true)} className="flex items-center gap-2">
						<Icon icon="solar:download-bold-duotone" size={20} />
						Export Reports
					</Button>
					<Button className="flex items-center gap-2">
						<Icon icon="solar:settings-bold-duotone" size={20} />
						Report Settings
					</Button>
				</div>
			</div>

			{/* Tabs */}
			<div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
				<Button
					variant={activeTab === "overview" ? "default" : "ghost"}
					onClick={() => setActiveTab("overview")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:chart-2-bold-duotone" size={16} />
					Overview Dashboard
				</Button>
				<Button
					variant={activeTab === "fuel" ? "default" : "ghost"}
					onClick={() => setActiveTab("fuel")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:fuel-bold-duotone" size={16} />
					Fuel Reports ({filteredFuelReports.length})
				</Button>
				<Button
					variant={activeTab === "transport" ? "default" : "ghost"}
					onClick={() => setActiveTab("transport")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:truck-bold-duotone" size={16} />
					Transport Reports ({filteredTransportReports.length})
				</Button>
				<Button
					variant={activeTab === "performance" ? "default" : "ghost"}
					onClick={() => setActiveTab("performance")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:chart-square-bold-duotone" size={16} />
					Vehicle Performance
				</Button>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search vehicles, drivers, or projects..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={projectFilter} onValueChange={setProjectFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Project" />
							</SelectTrigger>
							<SelectContent>
								{projects.map((project) => (
									<SelectItem key={project} value={project}>
										{project}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={vehicleFilter} onValueChange={setVehicleFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Vehicle" />
							</SelectTrigger>
							<SelectContent>
								{vehicles.map((vehicle) => (
									<SelectItem key={vehicle} value={vehicle}>
										{vehicle}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={driverFilter} onValueChange={setDriverFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Driver" />
							</SelectTrigger>
							<SelectContent>
								{drivers.map((driver) => (
									<SelectItem key={driver} value={driver}>
										{driver}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={dateRange} onValueChange={setDateRange}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Date Range" />
							</SelectTrigger>
							<SelectContent>
								{dateRanges.map((range) => (
									<SelectItem key={range} value={range}>
										{range}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Overview Dashboard Tab */}
			{activeTab === "overview" && (
				<div className="space-y-6">
					{/* Key Metrics */}
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
						<Card>
							<CardContent className="p-4">
								<div className="flex items-center gap-3">
									<Icon icon="solar:fuel-bold-duotone" size={24} className="text-blue-600" />
									<div>
										<Text className="text-2xl font-bold">{fuelOverviewData.totalFuelConsumed.thisMonth}L</Text>
										<Text className="text-sm text-muted-foreground">Fuel This Month</Text>
										<Text className="text-xs text-green-600">
											+
											{(
												((fuelOverviewData.totalFuelConsumed.thisMonth - fuelOverviewData.totalFuelConsumed.lastMonth) /
													fuelOverviewData.totalFuelConsumed.lastMonth) *
												100
											).toFixed(1)}
											% vs last month
										</Text>
									</div>
								</div>
							</CardContent>
						</Card>
						<Card>
							<CardContent className="p-4">
								<div className="flex items-center gap-3">
									<Icon icon="solar:dollar-bold-duotone" size={24} className="text-green-600" />
									<div>
										<Text className="text-2xl font-bold">
											RWF {fuelOverviewData.fuelCostSummary.actual.toLocaleString()}
										</Text>
										<Text className="text-sm text-muted-foreground">Actual Cost</Text>
										<Text className="text-xs text-red-600">
											+{fuelOverviewData.fuelCostSummary.variancePercent}% over budget
										</Text>
									</div>
								</div>
							</CardContent>
						</Card>
						<Card>
							<CardContent className="p-4">
								<div className="flex items-center gap-3">
									<Icon icon="solar:truck-bold-duotone" size={24} className="text-purple-600" />
									<div>
										<Text className="text-2xl font-bold">{fuelOverviewData.totalTrips.thisMonth}</Text>
										<Text className="text-sm text-muted-foreground">Trips This Month</Text>
										<Text className="text-xs text-green-600">
											+
											{(
												((fuelOverviewData.totalTrips.thisMonth - fuelOverviewData.totalTrips.lastMonth) /
													fuelOverviewData.totalTrips.lastMonth) *
												100
											).toFixed(1)}
											% vs last month
										</Text>
									</div>
								</div>
							</CardContent>
						</Card>
						<Card>
							<CardContent className="p-4">
								<div className="flex items-center gap-3">
									<Icon icon="solar:car-bold-duotone" size={24} className="text-orange-600" />
									<div>
										<Text className="text-2xl font-bold">
											{fuelOverviewData.activeVehicles}/
											{fuelOverviewData.activeVehicles + fuelOverviewData.idleVehicles}
										</Text>
										<Text className="text-sm text-muted-foreground">Active Vehicles</Text>
										<Text className="text-xs text-muted-foreground">{fuelOverviewData.idleVehicles} idle</Text>
									</div>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Charts Row */}
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:chart-bold-duotone" size={20} />
									Fuel Consumption Trends
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
									<div className="text-center">
										<Icon icon="solar:chart-bold-duotone" size={48} className="text-gray-400 mx-auto mb-2" />
										<Text className="text-muted-foreground">Fuel consumption chart would be displayed here</Text>
										<Text className="text-sm text-muted-foreground">Integration with ApexCharts or similar</Text>
									</div>
								</div>
							</CardContent>
						</Card>
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:pie-chart-bold-duotone" size={20} />
									Cost Breakdown by Project
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
									<div className="text-center">
										<Icon icon="solar:pie-chart-bold-duotone" size={48} className="text-gray-400 mx-auto mb-2" />
										<Text className="text-muted-foreground">Cost breakdown pie chart would be displayed here</Text>
										<Text className="text-sm text-muted-foreground">Showing fuel costs by project</Text>
									</div>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Anomaly Alerts */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:danger-triangle-bold-duotone" size={20} />
								Fuel Anomaly Alerts
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								{filteredFuelReports
									.filter((report) => report.anomaly)
									.map((report) => (
										<div key={report.id} className="p-3 border border-red-200 bg-red-50 rounded-lg">
											<div className="flex items-center justify-between">
												<div className="flex items-center gap-3">
													<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
													<div>
														<Text className="font-semibold text-red-800">
															{report.vehicle} - {report.driver}
														</Text>
														<Text className="text-sm text-red-700">{report.notes}</Text>
													</div>
												</div>
												<Button variant="outline" size="sm" className="text-red-600 border-red-300">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
											</div>
										</div>
									))}
								{filteredFuelReports.filter((report) => report.anomaly).length === 0 && (
									<div className="text-center py-8">
										<Icon icon="solar:check-circle-bold-duotone" size={48} className="text-green-500 mx-auto mb-2" />
										<Text className="text-muted-foreground">No fuel anomalies detected</Text>
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Fuel Reports Tab */}
			{activeTab === "fuel" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:fuel-bold-duotone" size={20} />
							Detailed Fuel Reports ({filteredFuelReports.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Vehicle</TableHead>
										<TableHead>Driver</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Trip Date</TableHead>
										<TableHead>Route</TableHead>
										<TableHead>Distance (km)</TableHead>
										<TableHead>Fuel (L)</TableHead>
										<TableHead>Cost (RWF)</TableHead>
										<TableHead>Odometer</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredFuelReports.map((report) => (
										<TableRow key={report.id} className={report.anomaly ? "bg-red-50" : ""}>
											<TableCell>
												<Text className="font-semibold">{report.vehicle}</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{report.driver}</Text>
											</TableCell>
											<TableCell>
												<Text className="text-sm">{report.project}</Text>
											</TableCell>
											<TableCell>
												<Text className="text-sm">{report.tripDate}</Text>
											</TableCell>
											<TableCell>
												<Text className="text-sm">
													{report.startPoint} → {report.destination}
												</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{report.distance}</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{report.fuelConsumed}</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">RWF {report.fuelCost.toLocaleString()}</Text>
											</TableCell>
											<TableCell>
												<Text className="text-sm text-muted-foreground">
													{report.odometerBefore} → {report.odometerAfter}
												</Text>
											</TableCell>
											<TableCell>
												{report.anomaly ? (
													<Badge className="bg-red-100 text-red-800">
														<Icon icon="solar:danger-triangle-bold-duotone" size={12} className="mr-1" />
														Anomaly
													</Badge>
												) : (
													<Badge className="bg-green-100 text-green-800">
														<Icon icon="solar:check-circle-bold-duotone" size={12} className="mr-1" />
														Normal
													</Badge>
												)}
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button variant="ghost" size="sm" title="View Details">
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Edit">
														<Icon icon="solar:pen-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Export">
														<Icon icon="solar:download-bold-duotone" size={16} />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Transport Reports Tab */}
			{activeTab === "transport" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:truck-bold-duotone" size={20} />
							Transport/Trips Reports ({filteredTransportReports.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Vehicle</TableHead>
										<TableHead>Driver</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Trip Date</TableHead>
										<TableHead>Duration</TableHead>
										<TableHead>Route</TableHead>
										<TableHead>Distance (km)</TableHead>
										<TableHead>Fuel Used (L)</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Alerts</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredTransportReports.map((report) => (
										<TableRow key={report.id}>
											<TableCell>
												<Text className="font-semibold">{report.vehicle}</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{report.driver}</Text>
											</TableCell>
											<TableCell>
												<Text className="text-sm">{report.project}</Text>
											</TableCell>
											<TableCell>
												<Text className="text-sm">{report.tripDate}</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{report.duration}</Text>
											</TableCell>
											<TableCell>
												<Text className="text-sm">{report.route}</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{report.distance}</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{report.fuelUsed}</Text>
											</TableCell>
											<TableCell>
												<Badge className="bg-green-100 text-green-800">{report.status}</Badge>
											</TableCell>
											<TableCell>
												<div className="flex flex-wrap gap-1">
													{report.alerts.map((alert, index) => (
														<Badge key={index} className={getAlertColor(alert)}>
															{alert}
														</Badge>
													))}
												</div>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button variant="ghost" size="sm" title="View Route">
														<Icon icon="solar:map-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="View Details">
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Edit">
														<Icon icon="solar:pen-bold-duotone" size={16} />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Vehicle Performance Tab */}
			{activeTab === "performance" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:chart-square-bold-duotone" size={20} />
							Vehicle Performance Analysis
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Vehicle</TableHead>
										<TableHead>Model</TableHead>
										<TableHead>Year</TableHead>
										<TableHead>Fuel Efficiency (km/L)</TableHead>
										<TableHead>Total Trips</TableHead>
										<TableHead>Total Distance</TableHead>
										<TableHead>Total Fuel Used</TableHead>
										<TableHead>Performance</TableHead>
										<TableHead>Maintenance</TableHead>
										<TableHead>Next Service</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{vehiclePerformanceData.map((vehicle) => (
										<TableRow key={vehicle.id}>
											<TableCell>
												<Text className="font-semibold">{vehicle.vehicle}</Text>
											</TableCell>
											<TableCell>
												<Text className="text-sm">{vehicle.model}</Text>
											</TableCell>
											<TableCell>
												<Text className="text-sm">{vehicle.year}</Text>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Progress value={(vehicle.fuelEfficiency / 6) * 100} className="w-16" />
													<Text className="font-medium">{vehicle.fuelEfficiency}</Text>
												</div>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{vehicle.totalTrips}</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{vehicle.totalDistance} km</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{vehicle.totalFuelUsed} L</Text>
											</TableCell>
											<TableCell>
												<Badge className={getPerformanceColor(vehicle.performance)}>{vehicle.performance}</Badge>
											</TableCell>
											<TableCell>
												<Badge className={getMaintenanceColor(vehicle.maintenanceStatus)}>
													{vehicle.maintenanceStatus}
												</Badge>
											</TableCell>
											<TableCell>
												<Text className="text-sm text-muted-foreground">{vehicle.nextService}</Text>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button variant="ghost" size="sm" title="View Details">
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Maintenance">
														<Icon icon="solar:settings-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Performance">
														<Icon icon="solar:chart-bold-duotone" size={16} />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Export Modal */}
			{showExportModal && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Export Reports
								<Button variant="ghost" size="sm" onClick={() => setShowExportModal(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div>
									<Text className="font-medium mb-2">Report Type</Text>
									<Select>
										<SelectTrigger>
											<SelectValue placeholder="Select report type" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="fuel">Fuel Consumption Report</SelectItem>
											<SelectItem value="transport">Transport/Trips Report</SelectItem>
											<SelectItem value="performance">Vehicle Performance Report</SelectItem>
											<SelectItem value="summary">Executive Summary</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Date Range</Text>
									<Select>
										<SelectTrigger>
											<SelectValue placeholder="Select date range" />
										</SelectTrigger>
										<SelectContent>
											{dateRanges.map((range) => (
												<SelectItem key={range} value={range}>
													{range}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Export Format</Text>
									<div className="flex gap-2">
										<Button variant="outline" className="flex-1">
											<Icon icon="solar:file-text-bold-duotone" size={16} className="mr-2" />
											PDF
										</Button>
										<Button variant="outline" className="flex-1">
											<Icon icon="solar:table-bold-duotone" size={16} className="mr-2" />
											Excel
										</Button>
										<Button variant="outline" className="flex-1">
											<Icon icon="solar:document-bold-duotone" size={16} className="mr-2" />
											CSV
										</Button>
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Email to Stakeholders</Text>
									<Input placeholder="Enter email addresses (comma separated)" />
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowExportModal(false)}>
										Cancel
									</Button>
									<Button onClick={() => setShowExportModal(false)}>
										<Icon icon="solar:download-bold-duotone" size={16} className="mr-2" />
										Export Report
									</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

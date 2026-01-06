import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { useState } from "react";

// Mock data for fuel logs
const fuelLogsData = [
	{
		id: "1",
		date: "2024-02-14",
		vehicle: "Truck-001",
		driver: "Mike Johnson",
		station: "Shell Station - Downtown",
		location: "123 Main St, New York",
		fuelAmount: "45L",
		cost: "$67.50",
		pricePerLiter: "$1.50",
		odometer: "45,230 km",
		project: "Highway Construction Phase 1",
		receiptNumber: "RCP-001234",
		notes: "Regular refuel for site work",
	},
	{
		id: "2",
		date: "2024-02-13",
		vehicle: "Van-002",
		driver: "Alex Rodriguez",
		station: "BP Station - Highway",
		location: "456 Highway Rd, Los Angeles",
		fuelAmount: "32L",
		cost: "$48.00",
		pricePerLiter: "$1.50",
		odometer: "38,750 km",
		project: "Bridge Renovation Project",
		receiptNumber: "RCP-001235",
		notes: "Fuel for client meeting trip",
	},
	{
		id: "3",
		date: "2024-02-12",
		vehicle: "Truck-003",
		driver: "Tom Wilson",
		station: "Exxon Station - Industrial",
		location: "789 Industrial Blvd, Chicago",
		fuelAmount: "55L",
		cost: "$82.50",
		pricePerLiter: "$1.50",
		odometer: "52,100 km",
		project: "Road Maintenance Program",
		receiptNumber: "RCP-001236",
		notes: "Heavy equipment transport",
	},
	{
		id: "4",
		date: "2024-02-11",
		vehicle: "Van-004",
		driver: "Sarah Davis",
		station: "Chevron Station - Suburbs",
		location: "321 Suburb Ave, Houston",
		fuelAmount: "28L",
		cost: "$42.00",
		pricePerLiter: "$1.50",
		odometer: "12,450 km",
		project: "New Infrastructure Development",
		receiptNumber: "RCP-001237",
		notes: "Site inspection trip",
	},
	{
		id: "5",
		date: "2024-02-10",
		vehicle: "Truck-001",
		driver: "Mike Johnson",
		station: "Shell Station - Downtown",
		location: "123 Main St, New York",
		fuelAmount: "38L",
		cost: "$57.00",
		pricePerLiter: "$1.50",
		odometer: "45,192 km",
		project: "Highway Construction Phase 1",
		receiptNumber: "RCP-001238",
		notes: "End of day refuel",
	},
];

const vehicles = ["All Vehicles", "Truck-001", "Van-002", "Truck-003", "Van-004"];
const drivers = ["All Drivers", "Mike Johnson", "Alex Rodriguez", "Tom Wilson", "Sarah Davis"];
const projects = [
	"All Projects",
	"Highway Construction Phase 1",
	"Bridge Renovation Project",
	"Road Maintenance Program",
	"New Infrastructure Development",
];

const timeRanges = ["All Time", "Today", "This Week", "This Month", "Last 3 Months", "This Year"];

export default function FuelTracking() {
	const [searchTerm, setSearchTerm] = useState("");
	const [vehicleFilter, setVehicleFilter] = useState("All Vehicles");
	const [driverFilter, setDriverFilter] = useState("All Drivers");
	const [projectFilter, setProjectFilter] = useState("All Projects");
	const [timeFilter, setTimeFilter] = useState("All Time");
	const [showAddFuelLog, setShowAddFuelLog] = useState(false);
	const [showReports, setShowReports] = useState(false);

	// Filter fuel logs based on search and filters
	const filteredLogs = fuelLogsData.filter((log) => {
		const matchesSearch =
			log.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
			log.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
			log.station.toLowerCase().includes(searchTerm.toLowerCase()) ||
			log.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesVehicle = vehicleFilter === "All Vehicles" || log.vehicle === vehicleFilter;
		const matchesDriver = driverFilter === "All Drivers" || log.driver === driverFilter;
		const matchesProject = projectFilter === "All Projects" || log.project === projectFilter;

		return matchesSearch && matchesVehicle && matchesDriver && matchesProject;
	});

	// Calculate totals
	const totalFuelUsed = filteredLogs.reduce((sum, log) => sum + parseInt(log.fuelAmount), 0);
	const totalCost = filteredLogs.reduce((sum, log) => sum + parseFloat(log.cost.replace("$", "")), 0);
	const avgPricePerLiter = filteredLogs.length > 0 ? (totalCost / totalFuelUsed).toFixed(2) : 0;

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Fuel Tracking
					</Title>
					<Text className="text-muted-foreground">
						Monitor fuel consumption, costs, and efficiency across all vehicles
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowReports(true)} className="flex items-center gap-2">
						<Icon icon="solar:chart-bold-duotone" size={20} />
						View Reports
					</Button>
					<Button onClick={() => setShowAddFuelLog(true)} className="flex items-center gap-2">
						<Icon icon="solar:fuel-plus-bold-duotone" size={20} />
						Add Fuel Log
					</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:fuel-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{totalFuelUsed}L</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Fuel Used
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:dollar-bold-duotone" size={24} className="text-green-500" />
							<div>
								<Text className="text-2xl font-bold">${totalCost.toFixed(2)}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Cost
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:chart-square-bold-duotone" size={24} className="text-purple-500" />
							<div>
								<Text className="text-2xl font-bold">${avgPricePerLiter}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Avg Price/Liter
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:list-bold-duotone" size={24} className="text-orange-500" />
							<div>
								<Text className="text-2xl font-bold">{filteredLogs.length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Fuel Entries
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters and Search */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search by vehicle, driver, station, or receipt number..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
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
						<Select value={timeFilter} onValueChange={setTimeFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Time" />
							</SelectTrigger>
							<SelectContent>
								{timeRanges.map((time) => (
									<SelectItem key={time} value={time}>
										{time}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Fuel Logs Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:fuel-bold-duotone" size={20} />
						Fuel Logs ({filteredLogs.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Date</TableHead>
									<TableHead>Vehicle & Driver</TableHead>
									<TableHead>Station & Location</TableHead>
									<TableHead>Fuel Details</TableHead>
									<TableHead>Cost</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Receipt</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredLogs.map((log) => (
									<TableRow key={log.id}>
										<TableCell>
											<div>
												<Text className="font-semibold">{log.date}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{log.odometer}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{log.vehicle}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{log.driver}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{log.station}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{log.location}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{log.fuelAmount}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{log.pricePerLiter}/L
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Text className="font-semibold text-green-600">{log.cost}</Text>
										</TableCell>
										<TableCell>
											<Text variant="body2" className="text-muted-foreground">
												{log.project}
											</Text>
										</TableCell>
										<TableCell>
											<Text variant="body2" className="text-muted-foreground">
												{log.receiptNumber}
											</Text>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Button variant="ghost" size="sm" title="View Details">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Edit Log">
													<Icon icon="solar:pen-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="View Receipt">
													<Icon icon="solar:receipt-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Delete Log">
													<Icon icon="solar:trash-bin-trash-bold-duotone" size={16} />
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

			{/* Add Fuel Log Modal */}
			{showAddFuelLog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Add Fuel Log Entry
								<Button variant="ghost" size="sm" onClick={() => setShowAddFuelLog(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Date *</Text>
										<Input type="date" />
									</div>
									<div>
										<Text className="font-medium mb-2">Vehicle *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select vehicle" />
											</SelectTrigger>
											<SelectContent>
												{vehicles.slice(1).map((vehicle) => (
													<SelectItem key={vehicle} value={vehicle}>
														{vehicle}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Driver *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select driver" />
											</SelectTrigger>
											<SelectContent>
												{drivers.slice(1).map((driver) => (
													<SelectItem key={driver} value={driver}>
														{driver}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
									<div>
										<Text className="font-medium mb-2">Project</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select project" />
											</SelectTrigger>
											<SelectContent>
												{projects.slice(1).map((project) => (
													<SelectItem key={project} value={project}>
														{project}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Station Name *</Text>
										<Input placeholder="Enter station name" />
									</div>
									<div>
										<Text className="font-medium mb-2">Location *</Text>
										<Input placeholder="Enter station location" />
									</div>
								</div>
								<div className="grid grid-cols-3 gap-4">
									<div>
										<Text className="font-medium mb-2">Fuel Amount (L) *</Text>
										<Input placeholder="Enter amount" type="number" />
									</div>
									<div>
										<Text className="font-medium mb-2">Price per Liter *</Text>
										<Input placeholder="Enter price" type="number" step="0.01" />
									</div>
									<div>
										<Text className="font-medium mb-2">Total Cost *</Text>
										<Input placeholder="Enter total cost" type="number" step="0.01" />
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Odometer Reading</Text>
										<Input placeholder="Enter odometer reading" />
									</div>
									<div>
										<Text className="font-medium mb-2">Receipt Number</Text>
										<Input placeholder="Enter receipt number" />
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Notes</Text>
									<Input placeholder="Enter any additional notes" />
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowAddFuelLog(false)}>
										Cancel
									</Button>
									<Button onClick={() => setShowAddFuelLog(false)}>Add Fuel Log</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Reports Modal */}
			{showReports && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Fuel Consumption Reports
								<Button variant="ghost" size="sm" onClick={() => setShowReports(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-6">
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<Card>
										<CardHeader>
											<CardTitle className="text-lg">Consumption by Vehicle</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="space-y-2">
												<div className="flex justify-between">
													<Text>Truck-001</Text>
													<Text className="font-medium">83L</Text>
												</div>
												<div className="flex justify-between">
													<Text>Van-002</Text>
													<Text className="font-medium">32L</Text>
												</div>
												<div className="flex justify-between">
													<Text>Truck-003</Text>
													<Text className="font-medium">55L</Text>
												</div>
												<div className="flex justify-between">
													<Text>Van-004</Text>
													<Text className="font-medium">28L</Text>
												</div>
											</div>
										</CardContent>
									</Card>
									<Card>
										<CardHeader>
											<CardTitle className="text-lg">Cost by Project</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="space-y-2">
												<div className="flex justify-between">
													<Text>Highway Construction</Text>
													<Text className="font-medium">$124.50</Text>
												</div>
												<div className="flex justify-between">
													<Text>Bridge Renovation</Text>
													<Text className="font-medium">$48.00</Text>
												</div>
												<div className="flex justify-between">
													<Text>Road Maintenance</Text>
													<Text className="font-medium">$82.50</Text>
												</div>
												<div className="flex justify-between">
													<Text>Infrastructure Dev</Text>
													<Text className="font-medium">$42.00</Text>
												</div>
											</div>
										</CardContent>
									</Card>
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowReports(false)}>
										Close
									</Button>
									<Button onClick={() => setShowReports(false)}>Export Report</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

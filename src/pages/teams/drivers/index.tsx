import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { useState } from "react";

// Mock data for drivers
const driversData = [
	{
		id: "1",
		name: "Mike Johnson",
		licenseNumber: "DL-123456789",
		phone: "+1 (555) 345-6789",
		email: "mike.johnson@company.com",
		status: "Active",
		assignedVehicle: "Truck-001",
		assignedProject: "Highway Construction Phase 1",
		joinDate: "2023-06-10",
		totalTrips: 156,
		totalDistance: "2,450 km",
		fuelConsumption: "485L",
		performance: {
			reliability: 95,
			punctuality: 92,
			fuelEfficiency: 88,
		},
		lastTrip: "2024-02-14",
	},
	{
		id: "2",
		name: "Alex Rodriguez",
		licenseNumber: "DL-987654321",
		phone: "+1 (555) 456-7890",
		email: "alex.rodriguez@company.com",
		status: "Active",
		assignedVehicle: "Van-002",
		assignedProject: "Bridge Renovation Project",
		joinDate: "2023-08-15",
		totalTrips: 89,
		totalDistance: "1,680 km",
		fuelConsumption: "320L",
		performance: {
			reliability: 98,
			punctuality: 95,
			fuelEfficiency: 92,
		},
		lastTrip: "2024-02-13",
	},
	{
		id: "3",
		name: "Tom Wilson",
		licenseNumber: "DL-456789123",
		phone: "+1 (555) 567-8901",
		email: "tom.wilson@company.com",
		status: "On Leave",
		assignedVehicle: "Truck-003",
		assignedProject: "Road Maintenance Program",
		joinDate: "2023-04-12",
		totalTrips: 203,
		totalDistance: "3,120 km",
		fuelConsumption: "620L",
		performance: {
			reliability: 90,
			punctuality: 88,
			fuelEfficiency: 85,
		},
		lastTrip: "2024-02-05",
	},
	{
		id: "4",
		name: "Sarah Davis",
		licenseNumber: "DL-789123456",
		phone: "+1 (555) 678-9012",
		email: "sarah.davis@company.com",
		status: "Active",
		assignedVehicle: "Van-004",
		assignedProject: "New Infrastructure Development",
		joinDate: "2023-09-20",
		totalTrips: 67,
		totalDistance: "1,200 km",
		fuelConsumption: "240L",
		performance: {
			reliability: 97,
			punctuality: 96,
			fuelEfficiency: 94,
		},
		lastTrip: "2024-02-14",
	},
	{
		id: "5",
		name: "David Brown",
		licenseNumber: "DL-321654987",
		phone: "+1 (555) 789-0123",
		email: "david.brown@company.com",
		status: "Inactive",
		assignedVehicle: "None",
		assignedProject: "None",
		joinDate: "2022-11-05",
		totalTrips: 0,
		totalDistance: "0 km",
		fuelConsumption: "0L",
		performance: {
			reliability: 0,
			punctuality: 0,
			fuelEfficiency: 0,
		},
		lastTrip: "N/A",
	},
];

const statusOptions = ["All Status", "Active", "On Leave", "Inactive"];
const vehicleOptions = ["All Vehicles", "Truck-001", "Van-002", "Truck-003", "Van-004", "None"];
const projectOptions = [
	"All Projects",
	"Highway Construction Phase 1",
	"Bridge Renovation Project",
	"Road Maintenance Program",
	"New Infrastructure Development",
	"None",
];

export default function Drivers() {
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [vehicleFilter, setVehicleFilter] = useState("All Vehicles");
	const [projectFilter, setProjectFilter] = useState("All Projects");
	const [showAddDriver, setShowAddDriver] = useState(false);
	const [editingDriver, setEditingDriver] = useState(null);
	const [showPerformance, setShowPerformance] = useState<string | null>(null);

	// Filter drivers based on search and filters
	const filteredDrivers = driversData.filter((driver) => {
		const matchesSearch =
			driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			driver.licenseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
			driver.email.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesStatus = statusFilter === "All Status" || driver.status === statusFilter;
		const matchesVehicle = vehicleFilter === "All Vehicles" || driver.assignedVehicle === vehicleFilter;
		const matchesProject = projectFilter === "All Projects" || driver.assignedProject === projectFilter;

		return matchesSearch && matchesStatus && matchesVehicle && matchesProject;
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "Active":
				return "bg-green-100 text-green-800";
			case "On Leave":
				return "bg-yellow-100 text-yellow-800";
			case "Inactive":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getPerformanceColor = (score: number) => {
		if (score >= 90) return "text-green-600";
		if (score >= 80) return "text-yellow-600";
		if (score >= 70) return "text-orange-600";
		return "text-red-600";
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Drivers
					</Title>
					<Text className="text-muted-foreground">Manage drivers, vehicle assignments, and performance tracking</Text>
				</div>
				<Button onClick={() => setShowAddDriver(true)} className="flex items-center gap-2">
					<Icon icon="solar:user-plus-bold-duotone" size={20} />
					Add Driver
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:car-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{driversData.length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Drivers
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:check-circle-bold-duotone" size={24} className="text-green-500" />
							<div>
								<Text className="text-2xl font-bold">{driversData.filter((d) => d.status === "Active").length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Active
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:route-bold-duotone" size={24} className="text-purple-500" />
							<div>
								<Text className="text-2xl font-bold">{driversData.reduce((sum, d) => sum + d.totalTrips, 0)}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Trips
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:fuel-bold-duotone" size={24} className="text-orange-500" />
							<div>
								<Text className="text-2xl font-bold">
									{driversData.reduce((sum, d) => sum + parseInt(d.fuelConsumption), 0)}L
								</Text>
								<Text variant="body2" className="text-muted-foreground">
									Fuel Used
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
								placeholder="Search by name, license, or email..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								{statusOptions.map((status) => (
									<SelectItem key={status} value={status}>
										{status}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={vehicleFilter} onValueChange={setVehicleFilter}>
							<SelectTrigger className="w-full md:w-32">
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

			{/* Drivers Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:car-bold-duotone" size={20} />
						Driver List ({filteredDrivers.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Driver</TableHead>
									<TableHead>License & Contact</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Assignment</TableHead>
									<TableHead>Performance</TableHead>
									<TableHead>Statistics</TableHead>
									<TableHead>Last Trip</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredDrivers.map((driver) => (
									<TableRow key={driver.id}>
										<TableCell>
											<div>
												<Text className="font-semibold">{driver.name}</Text>
												<Text variant="body2" className="text-muted-foreground">
													Joined {driver.joinDate}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{driver.licenseNumber}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{driver.email}
												</Text>
												<Text variant="body2" className="text-muted-foreground">
													{driver.phone}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Badge className={getStatusColor(driver.status)}>{driver.status}</Badge>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{driver.assignedVehicle}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{driver.assignedProject}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div className="space-y-1">
												<div className="flex items-center justify-between text-sm">
													<Text>Reliability</Text>
													<Text className={`font-medium ${getPerformanceColor(driver.performance.reliability)}`}>
														{driver.performance.reliability}%
													</Text>
												</div>
												<div className="flex items-center justify-between text-sm">
													<Text>Punctuality</Text>
													<Text className={`font-medium ${getPerformanceColor(driver.performance.punctuality)}`}>
														{driver.performance.punctuality}%
													</Text>
												</div>
												<div className="flex items-center justify-between text-sm">
													<Text>Fuel Efficiency</Text>
													<Text className={`font-medium ${getPerformanceColor(driver.performance.fuelEfficiency)}`}>
														{driver.performance.fuelEfficiency}%
													</Text>
												</div>
											</div>
										</TableCell>
										<TableCell>
											<div className="space-y-1">
												<Text className="font-medium">{driver.totalTrips} trips</Text>
												<Text variant="body2" className="text-muted-foreground">
													{driver.totalDistance}
												</Text>
												<Text variant="body2" className="text-muted-foreground">
													{driver.fuelConsumption} fuel
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Text variant="body2" className="text-muted-foreground">
												{driver.lastTrip}
											</Text>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Button variant="ghost" size="sm" title="View Profile">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Edit Driver">
													<Icon icon="solar:pen-bold-duotone" size={16} />
												</Button>
												<Button
													variant="ghost"
													size="sm"
													title="Performance Details"
													onClick={() => setShowPerformance(driver.id)}
												>
													<Icon icon="solar:chart-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Assign Vehicle">
													<Icon icon="solar:car-plus-bold-duotone" size={16} />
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

			{/* Add/Edit Driver Modal */}
			{(showAddDriver || editingDriver) && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								{editingDriver ? "Edit Driver" : "Add New Driver"}
								<Button
									variant="ghost"
									size="sm"
									onClick={() => {
										setShowAddDriver(false);
										setEditingDriver(null);
									}}
								>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Full Name *</Text>
										<Input placeholder="Enter full name" />
									</div>
									<div>
										<Text className="font-medium mb-2">License Number *</Text>
										<Input placeholder="Enter license number" />
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Email *</Text>
										<Input placeholder="Enter email address" type="email" />
									</div>
									<div>
										<Text className="font-medium mb-2">Phone *</Text>
										<Input placeholder="Enter phone number" />
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Status *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select status" />
											</SelectTrigger>
											<SelectContent>
												{statusOptions.slice(1).map((status) => (
													<SelectItem key={status} value={status}>
														{status}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
									<div>
										<Text className="font-medium mb-2">Assign Vehicle</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select vehicle" />
											</SelectTrigger>
											<SelectContent>
												{vehicleOptions.slice(1).map((vehicle) => (
													<SelectItem key={vehicle} value={vehicle}>
														{vehicle}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Assign Project</Text>
									<Select>
										<SelectTrigger>
											<SelectValue placeholder="Select project" />
										</SelectTrigger>
										<SelectContent>
											{projectOptions.slice(1).map((project) => (
												<SelectItem key={project} value={project}>
													{project}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div className="flex justify-end gap-2">
									<Button
										variant="outline"
										onClick={() => {
											setShowAddDriver(false);
											setEditingDriver(null);
										}}
									>
										Cancel
									</Button>
									<Button>{editingDriver ? "Update Driver" : "Add Driver"}</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Performance Details Modal */}
			{showPerformance && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-md mx-4">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Performance Details
								<Button variant="ghost" size="sm" onClick={() => setShowPerformance(null)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<Text className="font-medium">Driver Performance Metrics</Text>
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<Text>Reliability Score</Text>
										<Text className="font-bold text-green-600">95%</Text>
									</div>
									<div className="flex items-center justify-between">
										<Text>Punctuality Score</Text>
										<Text className="font-bold text-green-600">92%</Text>
									</div>
									<div className="flex items-center justify-between">
										<Text>Fuel Efficiency</Text>
										<Text className="font-bold text-yellow-600">88%</Text>
									</div>
									<div className="flex items-center justify-between">
										<Text>Safety Record</Text>
										<Text className="font-bold text-green-600">100%</Text>
									</div>
								</div>
								<div className="pt-4 border-t">
									<Text className="font-medium mb-2">Recent Performance</Text>
									<div className="space-y-2 text-sm">
										<div className="flex justify-between">
											<Text>Last 30 days trips</Text>
											<Text>24</Text>
										</div>
										<div className="flex justify-between">
											<Text>On-time delivery rate</Text>
											<Text>96%</Text>
										</div>
										<div className="flex justify-between">
											<Text>Fuel consumption avg</Text>
											<Text>12.5L/100km</Text>
										</div>
									</div>
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowPerformance(null)}>
										Close
									</Button>
									<Button onClick={() => setShowPerformance(null)}>View Full Report</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

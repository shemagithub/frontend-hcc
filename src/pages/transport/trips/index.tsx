import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { useState } from "react";

// Mock data for trips
const tripsData = [
	{
		id: "1",
		tripDate: "2024-02-14",
		driver: "Mike Johnson",
		vehicle: "Truck-001",
		startLocation: "Construction Site A",
		endLocation: "Material Depot B",
		startTime: "08:30",
		endTime: "10:15",
		distance: "45 km",
		duration: "1h 45m",
		fuelUsed: "5.6L",
		project: "Highway Construction Phase 1",
		status: "Completed",
		purpose: "Material Transport",
		odometerStart: "45,230 km",
		odometerEnd: "45,275 km",
		approvalStatus: "Approved",
		approvedBy: "John Smith",
		notes: "Heavy load transport completed successfully",
	},
	{
		id: "2",
		tripDate: "2024-02-14",
		driver: "Alex Rodriguez",
		vehicle: "Van-002",
		startLocation: "Office HQ",
		endLocation: "Client Meeting - Downtown",
		startTime: "14:00",
		endTime: "16:30",
		distance: "25 km",
		duration: "2h 30m",
		fuelUsed: "3.2L",
		project: "Bridge Renovation Project",
		status: "Completed",
		purpose: "Client Meeting",
		odometerStart: "38,750 km",
		odometerEnd: "38,775 km",
		approvalStatus: "Approved",
		approvedBy: "Sarah Wilson",
		notes: "Client presentation and project discussion",
	},
	{
		id: "3",
		tripDate: "2024-02-13",
		driver: "Tom Wilson",
		vehicle: "Truck-003",
		startLocation: "Equipment Yard",
		endLocation: "Bridge Site C",
		startTime: "07:00",
		endTime: "09:30",
		distance: "38 km",
		duration: "2h 30m",
		fuelUsed: "4.7L",
		project: "Road Maintenance Program",
		status: "Pending Approval",
		purpose: "Equipment Delivery",
		odometerStart: "52,100 km",
		odometerEnd: "52,138 km",
		approvalStatus: "Pending",
		approvedBy: "Pending",
		notes: "Crane delivery for bridge work",
	},
	{
		id: "4",
		tripDate: "2024-02-13",
		driver: "Sarah Davis",
		vehicle: "Van-004",
		startLocation: "Site Office",
		endLocation: "City Hall",
		startTime: "10:00",
		endTime: "11:45",
		distance: "18 km",
		duration: "1h 45m",
		fuelUsed: "2.1L",
		project: "New Infrastructure Development",
		status: "Completed",
		purpose: "Permit Submission",
		odometerStart: "12,450 km",
		odometerEnd: "12,468 km",
		approvalStatus: "Approved",
		approvedBy: "David Chen",
		notes: "Permit documents delivered",
	},
	{
		id: "5",
		tripDate: "2024-02-12",
		driver: "Mike Johnson",
		vehicle: "Truck-001",
		startLocation: "Material Depot B",
		endLocation: "Construction Site A",
		startTime: "15:30",
		endTime: "17:00",
		distance: "45 km",
		duration: "1h 30m",
		fuelUsed: "5.6L",
		project: "Highway Construction Phase 1",
		status: "Completed",
		purpose: "Return Trip",
		odometerStart: "45,275 km",
		odometerEnd: "45,320 km",
		approvalStatus: "Approved",
		approvedBy: "John Smith",
		notes: "Empty return trip",
	},
];

const statusOptions = ["All Status", "Completed", "In Progress", "Pending Approval", "Cancelled"];
const approvalOptions = ["All Approval", "Approved", "Pending", "Rejected"];
const vehicles = ["All Vehicles", "Truck-001", "Van-002", "Truck-003", "Van-004"];
const drivers = ["All Drivers", "Mike Johnson", "Alex Rodriguez", "Tom Wilson", "Sarah Davis"];
const projects = [
	"All Projects",
	"Highway Construction Phase 1",
	"Bridge Renovation Project",
	"Road Maintenance Program",
	"New Infrastructure Development",
];

const tripPurposes = [
	"Material Transport",
	"Equipment Delivery",
	"Client Meeting",
	"Site Inspection",
	"Permit Submission",
	"Emergency Response",
	"Maintenance",
	"Other",
];

export default function TripsAndRoutes() {
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [approvalFilter, setApprovalFilter] = useState("All Approval");
	const [vehicleFilter, setVehicleFilter] = useState("All Vehicles");
	const [driverFilter, setDriverFilter] = useState("All Drivers");
	const [projectFilter, setProjectFilter] = useState("All Projects");
	const [showAddTrip, setShowAddTrip] = useState(false);
	const [showMapView, setShowMapView] = useState(false);
	const [editingTrip, setEditingTrip] = useState(null);

	// Filter trips based on search and filters
	const filteredTrips = tripsData.filter((trip) => {
		const matchesSearch =
			trip.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
			trip.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
			trip.startLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
			trip.endLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
			trip.purpose.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesStatus = statusFilter === "All Status" || trip.status === statusFilter;
		const matchesApproval = approvalFilter === "All Approval" || trip.approvalStatus === approvalFilter;
		const matchesVehicle = vehicleFilter === "All Vehicles" || trip.vehicle === vehicleFilter;
		const matchesDriver = driverFilter === "All Drivers" || trip.driver === driverFilter;
		const matchesProject = projectFilter === "All Projects" || trip.project === projectFilter;

		return matchesSearch && matchesStatus && matchesApproval && matchesVehicle && matchesDriver && matchesProject;
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "Completed":
				return "bg-green-100 text-green-800";
			case "In Progress":
				return "bg-blue-100 text-blue-800";
			case "Pending Approval":
				return "bg-yellow-100 text-yellow-800";
			case "Cancelled":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getApprovalColor = (approval: string) => {
		switch (approval) {
			case "Approved":
				return "bg-green-100 text-green-800";
			case "Pending":
				return "bg-yellow-100 text-yellow-800";
			case "Rejected":
				return "bg-red-100 text-red-800";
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
						Trips & Routes
					</Title>
					<Text className="text-muted-foreground">Track vehicle trips, routes, and GPS integration</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowMapView(true)} className="flex items-center gap-2">
						<Icon icon="solar:map-bold-duotone" size={20} />
						Map View
					</Button>
					<Button onClick={() => setShowAddTrip(true)} className="flex items-center gap-2">
						<Icon icon="solar:route-plus-bold-duotone" size={20} />
						Add Trip
					</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:route-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{tripsData.length}</Text>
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
							<Icon icon="solar:check-circle-bold-duotone" size={24} className="text-green-500" />
							<div>
								<Text className="text-2xl font-bold">{tripsData.filter((t) => t.status === "Completed").length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Completed
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:clock-circle-bold-duotone" size={24} className="text-yellow-500" />
							<div>
								<Text className="text-2xl font-bold">
									{tripsData.filter((t) => t.approvalStatus === "Pending").length}
								</Text>
								<Text variant="body2" className="text-muted-foreground">
									Pending Approval
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:route-square-bold-duotone" size={24} className="text-purple-500" />
							<div>
								<Text className="text-2xl font-bold">
									{tripsData.reduce((sum, t) => sum + parseInt(t.distance), 0)} km
								</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Distance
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
								placeholder="Search by driver, vehicle, location, or purpose..."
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
						<Select value={approvalFilter} onValueChange={setApprovalFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Approval" />
							</SelectTrigger>
							<SelectContent>
								{approvalOptions.map((approval) => (
									<SelectItem key={approval} value={approval}>
										{approval}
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
					</div>
				</CardContent>
			</Card>

			{/* Trips Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:route-bold-duotone" size={20} />
						Trip Records ({filteredTrips.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Date & Time</TableHead>
									<TableHead>Driver & Vehicle</TableHead>
									<TableHead>Route</TableHead>
									<TableHead>Distance & Duration</TableHead>
									<TableHead>Fuel Used</TableHead>
									<TableHead>Project & Purpose</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Approval</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredTrips.map((trip) => (
									<TableRow key={trip.id}>
										<TableCell>
											<div>
												<Text className="font-semibold">{trip.tripDate}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{trip.startTime} - {trip.endTime}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{trip.driver}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{trip.vehicle}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{trip.startLocation}</Text>
												<Text variant="body2" className="text-muted-foreground">
													→ {trip.endLocation}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{trip.distance}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{trip.duration}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Text className="font-medium">{trip.fuelUsed}</Text>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{trip.project}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{trip.purpose}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Badge className={getStatusColor(trip.status)}>{trip.status}</Badge>
										</TableCell>
										<TableCell>
											<div>
												<Badge className={getApprovalColor(trip.approvalStatus)}>{trip.approvalStatus}</Badge>
												{trip.approvalStatus === "Approved" && (
													<Text variant="body2" className="text-muted-foreground text-xs">
														by {trip.approvedBy}
													</Text>
												)}
											</div>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Button variant="ghost" size="sm" title="View Details">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Edit Trip">
													<Icon icon="solar:pen-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="View Route">
													<Icon icon="solar:map-bold-duotone" size={16} />
												</Button>
												{trip.approvalStatus === "Pending" && (
													<Button variant="ghost" size="sm" title="Approve Trip">
														<Icon icon="solar:check-circle-bold-duotone" size={16} />
													</Button>
												)}
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</CardContent>
			</Card>

			{/* Add Trip Modal */}
			{(showAddTrip || editingTrip) && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								{editingTrip ? "Edit Trip" : "Add New Trip"}
								<Button
									variant="ghost"
									size="sm"
									onClick={() => {
										setShowAddTrip(false);
										setEditingTrip(null);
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
										<Text className="font-medium mb-2">Trip Date *</Text>
										<Input type="date" />
									</div>
									<div>
										<Text className="font-medium mb-2">Purpose *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select purpose" />
											</SelectTrigger>
											<SelectContent>
												{tripPurposes.map((purpose) => (
													<SelectItem key={purpose} value={purpose}>
														{purpose}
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
										<Text className="font-medium mb-2">Start Location *</Text>
										<Input placeholder="Enter start location" />
									</div>
									<div>
										<Text className="font-medium mb-2">End Location *</Text>
										<Input placeholder="Enter end location" />
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Start Time *</Text>
										<Input type="time" />
									</div>
									<div>
										<Text className="font-medium mb-2">End Time *</Text>
										<Input type="time" />
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Distance (km) *</Text>
										<Input placeholder="Enter distance" type="number" />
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
										<Text className="font-medium mb-2">Odometer Start</Text>
										<Input placeholder="Enter odometer reading" />
									</div>
									<div>
										<Text className="font-medium mb-2">Odometer End</Text>
										<Input placeholder="Enter odometer reading" />
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Notes</Text>
									<Input placeholder="Enter any additional notes" />
								</div>
								<div className="flex justify-end gap-2">
									<Button
										variant="outline"
										onClick={() => {
											setShowAddTrip(false);
											setEditingTrip(null);
										}}
									>
										Cancel
									</Button>
									<Button
										onClick={() => {
											setShowAddTrip(false);
											setEditingTrip(null);
										}}
									>
										{editingTrip ? "Update Trip" : "Add Trip"}
									</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Map View Modal */}
			{showMapView && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-6xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Route Map View
								<Button variant="ghost" size="sm" onClick={() => setShowMapView(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
								<div className="text-center">
									<Icon icon="solar:map-bold-duotone" size={64} className="text-gray-400 mx-auto mb-4" />
									<Text className="text-lg font-medium text-gray-600">Interactive Map View</Text>
									<Text className="text-muted-foreground">
										GPS integration and route visualization would be displayed here
									</Text>
								</div>
							</div>
							<div className="mt-4 flex justify-end gap-2">
								<Button variant="outline" onClick={() => setShowMapView(false)}>
									Close
								</Button>
								<Button onClick={() => setShowMapView(false)}>Export Route</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

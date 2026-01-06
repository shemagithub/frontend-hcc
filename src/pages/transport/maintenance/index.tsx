import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { useState } from "react";

// Mock data for maintenance records
const maintenanceData = [
	{
		id: "1",
		date: "2024-02-10",
		vehicle: "Truck-001",
		serviceType: "Oil Change",
		cost: "$85.00",
		garage: "AutoCare Center",
		location: "123 Service St, New York",
		odometer: "45,230 km",
		nextService: "2024-05-10",
		status: "Completed",
		technician: "John Mechanic",
		description: "Regular oil change and filter replacement",
		partsUsed: ["Oil Filter", "5W-30 Oil (5L)"],
		receiptNumber: "MNT-001234",
		notes: "Vehicle running smoothly after service",
	},
	{
		id: "2",
		date: "2024-01-25",
		vehicle: "Van-002",
		serviceType: "Brake Service",
		cost: "$320.00",
		garage: "Brake Masters",
		location: "456 Brake Ave, Los Angeles",
		odometer: "38,750 km",
		nextService: "2024-07-25",
		status: "Completed",
		technician: "Mike Brake",
		description: "Brake pad replacement and rotor resurfacing",
		partsUsed: ["Brake Pads (Front)", "Brake Pads (Rear)", "Brake Fluid"],
		receiptNumber: "MNT-001235",
		notes: "Brakes performing excellently",
	},
	{
		id: "3",
		date: "2024-02-05",
		vehicle: "Truck-003",
		serviceType: "Tire Replacement",
		cost: "$450.00",
		garage: "Tire World",
		location: "789 Tire Blvd, Chicago",
		odometer: "52,100 km",
		nextService: "2024-08-05",
		status: "Completed",
		technician: "Sarah Tire",
		description: "All 4 tires replaced with new all-season tires",
		partsUsed: ["Tires (4x)", "Tire Mounting", "Wheel Balancing"],
		receiptNumber: "MNT-001236",
		notes: "Improved traction and handling",
	},
	{
		id: "4",
		date: "2024-01-15",
		vehicle: "Van-004",
		serviceType: "Engine Diagnostic",
		cost: "$150.00",
		garage: "Engine Experts",
		location: "321 Engine Rd, Houston",
		odometer: "12,450 km",
		nextService: "2024-04-15",
		status: "Completed",
		technician: "David Engine",
		description: "Full engine diagnostic and tune-up",
		partsUsed: ["Spark Plugs", "Air Filter", "Fuel Filter"],
		receiptNumber: "MNT-001237",
		notes: "Engine running at optimal performance",
	},
	{
		id: "5",
		date: "2024-02-12",
		vehicle: "Truck-001",
		serviceType: "Scheduled Maintenance",
		cost: "$280.00",
		garage: "Fleet Services",
		location: "654 Fleet St, New York",
		odometer: "45,275 km",
		nextService: "2024-05-12",
		status: "In Progress",
		technician: "Tom Fleet",
		description: "Comprehensive scheduled maintenance",
		partsUsed: ["Oil Filter", "Air Filter", "Cabin Filter", "Transmission Fluid"],
		receiptNumber: "MNT-001238",
		notes: "Service in progress, estimated completion today",
	},
	{
		id: "6",
		date: "2024-02-20",
		vehicle: "Van-002",
		serviceType: "Insurance Inspection",
		cost: "$75.00",
		garage: "Inspection Station",
		location: "987 Inspect Ave, Los Angeles",
		odometer: "38,800 km",
		nextService: "2025-02-20",
		status: "Scheduled",
		technician: "TBD",
		description: "Annual insurance inspection required",
		partsUsed: [],
		receiptNumber: "TBD",
		notes: "Scheduled for next week",
	},
];

const serviceTypes = [
	"All Types",
	"Oil Change",
	"Brake Service",
	"Tire Replacement",
	"Engine Diagnostic",
	"Scheduled Maintenance",
	"Insurance Inspection",
	"Emergency Repair",
	"Other",
];

const statusOptions = ["All Status", "Completed", "In Progress", "Scheduled", "Cancelled"];
const vehicles = ["All Vehicles", "Truck-001", "Van-002", "Truck-003", "Van-004"];

const upcomingServices = [
	{
		vehicle: "Truck-001",
		serviceType: "Oil Change",
		dueDate: "2024-05-10",
		daysRemaining: 85,
		priority: "Medium",
	},
	{
		vehicle: "Van-002",
		serviceType: "Insurance Inspection",
		dueDate: "2024-02-20",
		daysRemaining: 6,
		priority: "High",
	},
	{
		vehicle: "Truck-003",
		serviceType: "Brake Service",
		dueDate: "2024-06-15",
		daysRemaining: 120,
		priority: "Low",
	},
	{
		vehicle: "Van-004",
		serviceType: "Engine Diagnostic",
		dueDate: "2024-04-15",
		daysRemaining: 60,
		priority: "Medium",
	},
];

export default function MaintenanceRecords() {
	const [searchTerm, setSearchTerm] = useState("");
	const [serviceFilter, setServiceFilter] = useState("All Types");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [vehicleFilter, setVehicleFilter] = useState("All Vehicles");
	const [showAddMaintenance, setShowAddMaintenance] = useState(false);
	const [editingMaintenance, setEditingMaintenance] = useState(null);
	const [showUpcoming, setShowUpcoming] = useState(false);

	// Filter maintenance records based on search and filters
	const filteredMaintenance = maintenanceData.filter((record) => {
		const matchesSearch =
			record.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
			record.serviceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
			record.garage.toLowerCase().includes(searchTerm.toLowerCase()) ||
			record.technician.toLowerCase().includes(searchTerm.toLowerCase()) ||
			record.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesService = serviceFilter === "All Types" || record.serviceType === serviceFilter;
		const matchesStatus = statusFilter === "All Status" || record.status === statusFilter;
		const matchesVehicle = vehicleFilter === "All Vehicles" || record.vehicle === vehicleFilter;

		return matchesSearch && matchesService && matchesStatus && matchesVehicle;
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "Completed":
				return "bg-green-100 text-green-800";
			case "In Progress":
				return "bg-blue-100 text-blue-800";
			case "Scheduled":
				return "bg-yellow-100 text-yellow-800";
			case "Cancelled":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getPriorityColor = (priority: string) => {
		switch (priority) {
			case "High":
				return "bg-red-100 text-red-800";
			case "Medium":
				return "bg-yellow-100 text-yellow-800";
			case "Low":
				return "bg-green-100 text-green-800";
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
						Maintenance Records
					</Title>
					<Text className="text-muted-foreground">
						Track vehicle maintenance, service history, and upcoming reminders
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowUpcoming(true)} className="flex items-center gap-2">
						<Icon icon="solar:clock-circle-bold-duotone" size={20} />
						Upcoming Services
					</Button>
					<Button onClick={() => setShowAddMaintenance(true)} className="flex items-center gap-2">
						<Icon icon="solar:settings-plus-bold-duotone" size={20} />
						Add Maintenance
					</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:settings-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{maintenanceData.length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Services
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
								<Text className="text-2xl font-bold">
									{maintenanceData.filter((m) => m.status === "Completed").length}
								</Text>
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
									{upcomingServices.filter((s) => s.daysRemaining <= 30).length}
								</Text>
								<Text variant="body2" className="text-muted-foreground">
									Due Soon
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:dollar-bold-duotone" size={24} className="text-purple-500" />
							<div>
								<Text className="text-2xl font-bold">
									${maintenanceData.reduce((sum, m) => sum + parseFloat(m.cost.replace("$", "")), 0).toFixed(0)}
								</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Spent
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
								placeholder="Search by vehicle, service type, garage, or technician..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={serviceFilter} onValueChange={setServiceFilter}>
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Service Type" />
							</SelectTrigger>
							<SelectContent>
								{serviceTypes.map((type) => (
									<SelectItem key={type} value={type}>
										{type}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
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
								{vehicles.map((vehicle) => (
									<SelectItem key={vehicle} value={vehicle}>
										{vehicle}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Maintenance Records Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:settings-bold-duotone" size={20} />
						Maintenance History ({filteredMaintenance.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Date</TableHead>
									<TableHead>Vehicle</TableHead>
									<TableHead>Service Type</TableHead>
									<TableHead>Garage & Technician</TableHead>
									<TableHead>Cost</TableHead>
									<TableHead>Odometer</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Next Service</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredMaintenance.map((record) => (
									<TableRow key={record.id}>
										<TableCell>
											<Text className="font-semibold">{record.date}</Text>
										</TableCell>
										<TableCell>
											<Text className="font-medium">{record.vehicle}</Text>
										</TableCell>
										<TableCell>
											<Text className="font-medium">{record.serviceType}</Text>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{record.garage}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{record.technician}
												</Text>
												<Text variant="body2" className="text-muted-foreground text-xs">
													{record.location}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Text className="font-semibold text-green-600">{record.cost}</Text>
										</TableCell>
										<TableCell>
											<Text variant="body2" className="text-muted-foreground">
												{record.odometer}
											</Text>
										</TableCell>
										<TableCell>
											<Badge className={getStatusColor(record.status)}>{record.status}</Badge>
										</TableCell>
										<TableCell>
											<Text variant="body2" className="text-muted-foreground">
												{record.nextService}
											</Text>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Button variant="ghost" size="sm" title="View Details">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Edit Record">
													<Icon icon="solar:pen-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="View Receipt">
													<Icon icon="solar:receipt-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Schedule Next">
													<Icon icon="solar:calendar-plus-bold-duotone" size={16} />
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

			{/* Add Maintenance Modal */}
			{(showAddMaintenance || editingMaintenance) && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								{editingMaintenance ? "Edit Maintenance Record" : "Add Maintenance Record"}
								<Button
									variant="ghost"
									size="sm"
									onClick={() => {
										setShowAddMaintenance(false);
										setEditingMaintenance(null);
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
										<Text className="font-medium mb-2">Service Date *</Text>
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
										<Text className="font-medium mb-2">Service Type *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select service type" />
											</SelectTrigger>
											<SelectContent>
												{serviceTypes.slice(1).map((type) => (
													<SelectItem key={type} value={type}>
														{type}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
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
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Garage Name *</Text>
										<Input placeholder="Enter garage name" />
									</div>
									<div>
										<Text className="font-medium mb-2">Technician</Text>
										<Input placeholder="Enter technician name" />
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Cost *</Text>
										<Input placeholder="Enter cost" type="number" step="0.01" />
									</div>
									<div>
										<Text className="font-medium mb-2">Odometer Reading</Text>
										<Input placeholder="Enter odometer reading" />
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Next Service Date</Text>
										<Input type="date" />
									</div>
									<div>
										<Text className="font-medium mb-2">Receipt Number</Text>
										<Input placeholder="Enter receipt number" />
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Description</Text>
									<Input placeholder="Enter service description" />
								</div>
								<div>
									<Text className="font-medium mb-2">Parts Used</Text>
									<Input placeholder="Enter parts used (comma separated)" />
								</div>
								<div>
									<Text className="font-medium mb-2">Notes</Text>
									<Input placeholder="Enter any additional notes" />
								</div>
								<div className="flex justify-end gap-2">
									<Button
										variant="outline"
										onClick={() => {
											setShowAddMaintenance(false);
											setEditingMaintenance(null);
										}}
									>
										Cancel
									</Button>
									<Button
										onClick={() => {
											setShowAddMaintenance(false);
											setEditingMaintenance(null);
										}}
									>
										{editingMaintenance ? "Update Record" : "Add Record"}
									</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Upcoming Services Modal */}
			{showUpcoming && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Upcoming Services & Reminders
								<Button variant="ghost" size="sm" onClick={() => setShowUpcoming(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{upcomingServices.map((service, index) => (
									<Card key={index} className="p-4">
										<div className="flex items-center justify-between">
											<div>
												<Text className="font-semibold">{service.vehicle}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{service.serviceType}
												</Text>
												<Text variant="body2" className="text-muted-foreground">
													Due: {service.dueDate}
												</Text>
											</div>
											<div className="text-right">
												<Badge className={getPriorityColor(service.priority)}>{service.priority}</Badge>
												<Text className="text-sm font-medium">{service.daysRemaining} days</Text>
											</div>
										</div>
									</Card>
								))}
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowUpcoming(false)}>
										Close
									</Button>
									<Button onClick={() => setShowUpcoming(false)}>Schedule All</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

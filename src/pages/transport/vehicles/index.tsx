import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import vehicleService, { type Vehicle as VehicleType } from "@/api/services/vehicleService";

type Vehicle = VehicleType;

const statusMap: Record<string, string> = {
	in_use: "In Use",
	available: "Available",
	under_maintenance: "Under Maintenance",
	out_of_service: "Out of Service",
};

const fuelTypeMap: Record<string, string> = {
	gasoline: "Gasoline",
	diesel: "Diesel",
	electric: "Electric",
	hybrid: "Hybrid",
};

const statusOptions = ["All Status", "Available", "In Use", "Under Maintenance", "Out of Service"];
const fuelTypes = ["All Types", "Gasoline", "Diesel", "Electric", "Hybrid"];

export default function VehicleManagement() {
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [fuelFilter, setFuelFilter] = useState("All Types");
	const [showAddVehicle, setShowAddVehicle] = useState(false);
	const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
	const [showAssignment, setShowAssignment] = useState<string | null>(null);
	const [vehicles, setVehicles] = useState<Vehicle[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [stats, setStats] = useState({
		total: 0,
		inUse: 0,
		available: 0,
		underMaintenance: 0,
		outOfService: 0,
	});

	// Load vehicles from API
	useEffect(() => {
		loadVehicles();
	}, [statusFilter, fuelFilter, searchTerm]);

	const loadVehicles = async () => {
		try {
			setIsLoading(true);
			const params: any = {
				page: 1,
				limit: 100,
			};

			if (statusFilter !== "All Status") {
				const statusMapReverse: Record<string, string> = {
					"Available": "available",
					"In Use": "in_use",
					"Under Maintenance": "under_maintenance",
					"Out of Service": "out_of_service",
				};
				params.status = statusMapReverse[statusFilter] || statusFilter.toLowerCase().replace(" ", "_");
			}

			if (fuelFilter !== "All Types") {
				params.fuelType = fuelFilter.toLowerCase();
			}

			if (searchTerm) {
				params.search = searchTerm;
			}

			const response = await vehicleService.getVehicles(params);
			setVehicles(response?.data || []);
			
			if (response?.stats) {
				setStats(response.stats);
			}
		} catch (error: any) {
			console.error("Error loading vehicles:", error);
			toast.error(error.message || "Failed to load vehicles");
			setVehicles([]);
		} finally {
			setIsLoading(false);
		}
	};

	// Filter vehicles based on search (client-side filtering for display)
	const filteredVehicles = vehicles.filter((vehicle) => {
		const matchesSearch =
			!searchTerm ||
			vehicle.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
			vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
			vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
			(vehicle.assignedDriver && vehicle.assignedDriver.toLowerCase().includes(searchTerm.toLowerCase()));

		return matchesSearch;
	});

	const getStatusColor = (status: string) => {
		const displayStatus = statusMap[status] || status;
		switch (displayStatus) {
			case "Available":
				return "bg-green-100 text-green-800";
			case "In Use":
				return "bg-blue-100 text-blue-800";
			case "Under Maintenance":
				return "bg-yellow-100 text-yellow-800";
			case "Out of Service":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getFuelTypeColor = (fuelType: string) => {
		const displayFuelType = fuelTypeMap[fuelType] || fuelType;
		switch (displayFuelType) {
			case "Gasoline":
				return "bg-red-100 text-red-800";
			case "Diesel":
				return "bg-blue-100 text-blue-800";
			case "Electric":
				return "bg-green-100 text-green-800";
			case "Hybrid":
				return "bg-purple-100 text-purple-800";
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
						Vehicle Management
					</Title>
					<Text className="text-muted-foreground">Register, assign, and track all company vehicles</Text>
				</div>
				<Button onClick={() => setShowAddVehicle(true)} className="flex items-center gap-2">
					<Icon icon="solar:car-plus-bold-duotone" size={20} />
					Register Vehicle
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:car-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{stats.total}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Vehicles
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
								<Text className="text-2xl font-bold">{stats.available}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Available
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:play-circle-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{stats.inUse}</Text>
								<Text variant="body2" className="text-muted-foreground">
									In Use
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:settings-bold-duotone" size={24} className="text-yellow-500" />
							<div>
								<Text className="text-2xl font-bold">{stats.underMaintenance}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Maintenance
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
								placeholder="Search by plate number, brand, model, or driver..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-full md:w-40">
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
						<Select value={fuelFilter} onValueChange={setFuelFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Fuel Type" />
							</SelectTrigger>
							<SelectContent>
								{fuelTypes.map((fuel) => (
									<SelectItem key={fuel} value={fuel}>
										{fuel}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Vehicles Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:car-bold-duotone" size={20} />
						Vehicle Fleet ({filteredVehicles.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Vehicle</TableHead>
									<TableHead>Specifications</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Assignment</TableHead>
									<TableHead>Mileage & Service</TableHead>
									<TableHead>Fuel Info</TableHead>
									<TableHead>Expiry Dates</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell colSpan={8} className="text-center py-8">
											Loading vehicles...
										</TableCell>
									</TableRow>
								) : filteredVehicles.length === 0 ? (
									<TableRow>
										<TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
											No vehicles found
										</TableCell>
									</TableRow>
								) : (
									filteredVehicles.map((vehicle) => (
										<TableRow key={vehicle.id}>
											<TableCell>
												<div>
													<Text className="font-semibold">{vehicle.plateNumber}</Text>
													<Text variant="body2" className="text-muted-foreground">
														{vehicle.brand} {vehicle.model} ({vehicle.year})
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<div className="space-y-1">
													{vehicle.capacity && <Text className="font-medium">{vehicle.capacity}</Text>}
													{vehicle.fuelCapacity && (
														<Text variant="body2" className="text-muted-foreground">
															{vehicle.fuelCapacity} tank
														</Text>
													)}
												</div>
											</TableCell>
											<TableCell>
												<Badge className={getStatusColor(vehicle.status)}>
													{statusMap[vehicle.status] || vehicle.status}
												</Badge>
											</TableCell>
											<TableCell>
												<div>
													<Text className="font-medium">{vehicle.assignedDriver || "None"}</Text>
													<Text variant="body2" className="text-muted-foreground">
														{vehicle.assignedProject || "None"}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<div className="space-y-1">
													<Text className="font-medium">{vehicle.mileage.toLocaleString()} km</Text>
													{vehicle.lastService && (
														<Text variant="body2" className="text-muted-foreground">
															Last service: {vehicle.lastService}
														</Text>
													)}
													{vehicle.nextService && (
														<Text variant="body2" className="text-muted-foreground">
															Next: {vehicle.nextService}
														</Text>
													)}
												</div>
											</TableCell>
											<TableCell>
												<div className="space-y-1">
													<Badge className={getFuelTypeColor(vehicle.fuelType)}>
														{fuelTypeMap[vehicle.fuelType] || vehicle.fuelType}
													</Badge>
													{vehicle.avgFuelConsumption && (
														<Text variant="body2" className="text-muted-foreground">
															{vehicle.avgFuelConsumption}
														</Text>
													)}
												</div>
											</TableCell>
											<TableCell>
												<div className="space-y-1">
													{vehicle.insuranceExpiry && (
														<Text variant="body2" className="text-muted-foreground">
															Insurance: {vehicle.insuranceExpiry}
														</Text>
													)}
													{vehicle.registrationExpiry && (
														<Text variant="body2" className="text-muted-foreground">
															Registration: {vehicle.registrationExpiry}
														</Text>
													)}
												</div>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button variant="ghost" size="sm" title="View Details">
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Edit Vehicle" onClick={() => setEditingVehicle(vehicle)}>
														<Icon icon="solar:pen-bold-duotone" size={16} />
													</Button>
													<Button
														variant="ghost"
														size="sm"
														title="Assign Driver/Project"
														onClick={() => setShowAssignment(vehicle.id)}
													>
														<Icon icon="solar:user-plus-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Service History">
														<Icon icon="solar:settings-bold-duotone" size={16} />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</div>
				</CardContent>
			</Card>

			{/* Add/Edit Vehicle Modal - Placeholder for future implementation */}
			{(showAddVehicle || editingVehicle) && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								{editingVehicle ? "Edit Vehicle" : "Register New Vehicle"}
								<Button
									variant="ghost"
									size="sm"
									onClick={() => {
										setShowAddVehicle(false);
										setEditingVehicle(null);
									}}
								>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<Text className="text-muted-foreground">Vehicle form will be implemented here</Text>
								<div className="flex justify-end gap-2">
									<Button
										variant="outline"
										onClick={() => {
											setShowAddVehicle(false);
											setEditingVehicle(null);
										}}
									>
										Cancel
									</Button>
									<Button>{editingVehicle ? "Update Vehicle" : "Register Vehicle"}</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Assignment Modal - Placeholder for future implementation */}
			{showAssignment && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-md mx-4">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Assign Vehicle
								<Button variant="ghost" size="sm" onClick={() => setShowAssignment(null)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<Text className="text-muted-foreground">Assignment form will be implemented here</Text>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowAssignment(null)}>
										Cancel
									</Button>
									<Button onClick={() => setShowAssignment(null)}>Assign Vehicle</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

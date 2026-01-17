import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/dialog";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import driverService, { type Driver, type CreateDriverRequest, type UpdateDriverRequest } from "@/api/services/driverService";
import staffService, { type StaffUser } from "@/api/services/staffService";
import vehicleService, { type Vehicle } from "@/api/services/vehicleService";
import projectService, { type Project } from "@/api/services/projectService";

const statusOptions = ["all", "active", "on_leave", "inactive"];

export default function Drivers() {
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");
	const [vehicleFilter, setVehicleFilter] = useState("all");
	const [projectFilter, setProjectFilter] = useState("all");
	const [showAddDriver, setShowAddDriver] = useState(false);
	const [showEditDriver, setShowEditDriver] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [showPerformance, setShowPerformance] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [drivers, setDrivers] = useState<Driver[]>([]);
	const [staffMembers, setStaffMembers] = useState<StaffUser[]>([]);
	const [vehicles, setVehicles] = useState<Vehicle[]>([]);
	const [projects, setProjects] = useState<Project[]>([]);
	const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
	const [stats, setStats] = useState({ total: 0, active: 0, onLeave: 0, inactive: 0, totalTrips: 0, totalDistance: 0, totalFuelConsumption: 0 });

	const [formData, setFormData] = useState<CreateDriverRequest>({
		staffId: 0,
		licenseNumber: "",
		licenseExpiry: "",
		assignedVehicleId: undefined,
		assignedProjectId: undefined,
		joinDate: new Date().toISOString().split('T')[0],
		status: "active",
		notes: "",
	});

	// Load data on mount
	useEffect(() => {
		loadDrivers();
		loadStaffMembers();
		loadVehicles();
		loadProjects();
	}, []);

	const loadDrivers = async () => {
		try {
			setIsLoading(true);
			const response = await driverService.getDrivers({ limit: 1000 });
			if (response.success && response.data) {
				setDrivers(response.data);
				if (response.stats) {
					setStats({
						total: response.stats.total || 0,
						active: response.stats.active || 0,
						onLeave: response.stats.onLeave || 0,
						inactive: response.stats.inactive || 0,
						totalTrips: response.stats.totalTrips || 0,
						totalDistance: response.stats.totalDistance || 0,
						totalFuelConsumption: response.stats.totalFuelConsumption || 0,
					});
				}
			}
		} catch (error: any) {
			console.error("Error loading drivers:", error);
			toast.error(error.message || "Failed to load drivers");
		} finally {
			setIsLoading(false);
		}
	};

	const loadStaffMembers = async () => {
		try {
			const response = await staffService.getStaffList({ limit: 1000 });
			if (response.success && response.staff) {
				setStaffMembers(response.staff);
			}
		} catch (error: any) {
			console.error("Error loading staff members:", error);
		}
	};

	const loadVehicles = async () => {
		try {
			const response = await vehicleService.getVehicles({ limit: 1000 });
			if (response.success && response.data) {
				setVehicles(response.data);
			}
		} catch (error: any) {
			console.error("Error loading vehicles:", error);
		}
	};

	const loadProjects = async () => {
		try {
			const response = await projectService.getProjects({ limit: 1000 });
			if (response.success && response.data) {
				setProjects(response.data);
			}
		} catch (error: any) {
			console.error("Error loading projects:", error);
		}
	};

	const handleCreateDriver = async (e: React.FormEvent) => {
		e.preventDefault();
		
		if (!formData.staffId || !formData.licenseNumber || !formData.joinDate) {
			toast.error("Please fill in all required fields");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await driverService.createDriver(formData);
			if (response.success) {
				toast.success("Driver created successfully");
				setShowAddDriver(false);
				resetForm();
				loadDrivers();
			} else {
				toast.error(response.message || "Failed to create driver");
			}
		} catch (error: any) {
			console.error("Error creating driver:", error);
			toast.error(error.message || "Failed to create driver");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleUpdateDriver = async (e: React.FormEvent) => {
		e.preventDefault();
		
		if (!selectedDriver) return;

		if (!formData.licenseNumber || !formData.joinDate) {
			toast.error("Please fill in all required fields");
			return;
		}

		try {
			setIsSubmitting(true);
			const idToUse = selectedDriver.dbId || selectedDriver.id;
			const updateData: UpdateDriverRequest = {
				licenseNumber: formData.licenseNumber,
				licenseExpiry: formData.licenseExpiry || undefined,
				assignedVehicleId: formData.assignedVehicleId || null,
				assignedProjectId: formData.assignedProjectId || null,
				joinDate: formData.joinDate,
				status: formData.status,
				notes: formData.notes || undefined,
			};
			
			const response = await driverService.updateDriver(idToUse, updateData);
			if (response.success) {
				toast.success("Driver updated successfully");
				setShowEditDriver(false);
				setSelectedDriver(null);
				resetForm();
				loadDrivers();
			} else {
				toast.error(response.message || "Failed to update driver");
			}
		} catch (error: any) {
			console.error("Error updating driver:", error);
			toast.error(error.message || "Failed to update driver");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleDeleteDriver = async () => {
		if (!selectedDriver) return;

		try {
			setIsSubmitting(true);
			const idToUse = selectedDriver.dbId || selectedDriver.id;
			const response = await driverService.deleteDriver(idToUse);
			if (response.success) {
				toast.success("Driver deleted successfully");
				setShowDeleteDialog(false);
				setSelectedDriver(null);
				loadDrivers();
			} else {
				toast.error(response.message || "Failed to delete driver");
			}
		} catch (error: any) {
			console.error("Error deleting driver:", error);
			toast.error(error.message || "Failed to delete driver");
		} finally {
			setIsSubmitting(false);
		}
	};

	const resetForm = () => {
		setFormData({
			staffId: 0,
			licenseNumber: "",
			licenseExpiry: "",
			assignedVehicleId: undefined,
			assignedProjectId: undefined,
			joinDate: new Date().toISOString().split('T')[0],
			status: "active",
			notes: "",
		});
	};

	const handleEdit = (driver: Driver) => {
		setSelectedDriver(driver);
		setFormData({
			staffId: driver.staffId,
			licenseNumber: driver.licenseNumber,
			licenseExpiry: driver.licenseExpiry || "",
			assignedVehicleId: driver.assignedVehicleId || undefined,
			assignedProjectId: driver.assignedProjectId || undefined,
			joinDate: driver.joinDate,
			status: driver.status,
			notes: driver.notes || "",
		});
		setShowEditDriver(true);
	};

	const handleDeleteClick = (driver: Driver) => {
		setSelectedDriver(driver);
		setShowDeleteDialog(true);
	};

	// Filter drivers based on search and filters
	const filteredDrivers = drivers.filter((driver) => {
		const matchesSearch =
			driver.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			driver.licenseNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			driver.email?.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesStatus = statusFilter === "all" || driver.status === statusFilter;
		const matchesVehicle = vehicleFilter === "all" || 
			(vehicleFilter === "none" && !driver.assignedVehicleId) ||
			(driver.assignedVehicleId?.toString() === vehicleFilter);
		const matchesProject = projectFilter === "all" || 
			(projectFilter === "none" && !driver.assignedProjectId) ||
			(driver.assignedProjectId?.toString() === projectFilter);

		return matchesSearch && matchesStatus && matchesVehicle && matchesProject;
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "active":
				return "bg-green-100 text-green-800";
			case "on_leave":
				return "bg-yellow-100 text-yellow-800";
			case "inactive":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusLabel = (status: string) => {
		switch (status) {
			case "active":
				return "Active";
			case "on_leave":
				return "On Leave";
			case "inactive":
				return "Inactive";
			default:
				return status;
		}
	};

	const getPerformanceColor = (score: number | null | undefined) => {
		if (score === null || score === undefined || isNaN(score)) {
			return "text-gray-600";
		}
		if (score >= 90) return "text-green-600";
		if (score >= 80) return "text-yellow-600";
		if (score >= 70) return "text-orange-600";
		return "text-red-600";
	};

	const formatDistance = (km: number | null | undefined) => {
		if (km === null || km === undefined || isNaN(km)) {
			return "0 km";
		}
		return `${km.toLocaleString()} km`;
	};

	const formatFuel = (liters: number | null | undefined) => {
		if (liters === null || liters === undefined || isNaN(liters)) {
			return "0L";
		}
		return `${liters.toFixed(1)}L`;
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
								<Text className="text-2xl font-bold">{stats.total}</Text>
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
								<Text className="text-2xl font-bold">{stats.active}</Text>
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
								<Text className="text-2xl font-bold">{stats.totalTrips}</Text>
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
								<Text className="text-2xl font-bold">{formatFuel(stats.totalFuelConsumption)}</Text>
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
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								{statusOptions.map((status) => (
									<SelectItem key={status} value={status}>
										{status === "all" ? "All Status" : status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={vehicleFilter} onValueChange={setVehicleFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Vehicle" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Vehicles</SelectItem>
								<SelectItem value="none">No Vehicle</SelectItem>
								{vehicles.map((vehicle) => (
									<SelectItem key={vehicle.dbId || vehicle.id} value={(vehicle.dbId || vehicle.id).toString()}>
										{vehicle.plateNumber} - {vehicle.brand} {vehicle.model}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={projectFilter} onValueChange={setProjectFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Project" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Projects</SelectItem>
								<SelectItem value="none">No Project</SelectItem>
								{projects.map((project) => (
									<SelectItem key={project.dbId || project.id} value={(project.dbId || project.id).toString()}>
										{project.name}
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
								{isLoading ? (
									<TableRow>
										<TableCell colSpan={8} className="text-center py-8">
											<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin mx-auto" />
										</TableCell>
									</TableRow>
								) : filteredDrivers.length === 0 ? (
									<TableRow>
										<TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
											No drivers found
										</TableCell>
									</TableRow>
								) : (
									filteredDrivers.map((driver) => (
										<TableRow key={driver.dbId || driver.id}>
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
													{driver.phone && (
														<Text variant="body2" className="text-muted-foreground">
															{driver.phone}
														</Text>
													)}
												</div>
											</TableCell>
											<TableCell>
												<Badge className={getStatusColor(driver.status)}>
													{getStatusLabel(driver.status)}
												</Badge>
											</TableCell>
											<TableCell>
												<div>
													<Text className="font-medium">
														{driver.assignedVehicle || "None"}
													</Text>
													<Text variant="body2" className="text-muted-foreground">
														{driver.assignedProject || "No Project"}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<div className="space-y-1">
													<div className="flex items-center justify-between text-sm">
														<Text>Reliability</Text>
														<Text className={`font-medium ${getPerformanceColor(driver.reliabilityScore)}`}>
															{driver.reliabilityScore ?? 0}%
														</Text>
													</div>
													<div className="flex items-center justify-between text-sm">
														<Text>Punctuality</Text>
														<Text className={`font-medium ${getPerformanceColor(driver.punctualityScore)}`}>
															{driver.punctualityScore ?? 0}%
														</Text>
													</div>
													<div className="flex items-center justify-between text-sm">
														<Text>Fuel Efficiency</Text>
														<Text className={`font-medium ${getPerformanceColor(driver.fuelEfficiencyScore)}`}>
															{driver.fuelEfficiencyScore ?? 0}%
														</Text>
													</div>
												</div>
											</TableCell>
											<TableCell>
												<div className="space-y-1">
													<Text className="font-medium">{driver.totalTrips ?? 0} trips</Text>
													<Text variant="body2" className="text-muted-foreground">
														{formatDistance(driver.totalDistance)}
													</Text>
													<Text variant="body2" className="text-muted-foreground">
														{formatFuel(driver.totalFuelConsumption)} fuel
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<Text variant="body2" className="text-muted-foreground">
													{driver.lastTripDate || "N/A"}
												</Text>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button 
														variant="ghost" 
														size="sm" 
														title="Edit Driver"
														onClick={() => handleEdit(driver)}
													>
														<Icon icon="solar:pen-bold-duotone" size={16} />
													</Button>
													<Button
														variant="ghost"
														size="sm"
														title="Performance Details"
														onClick={() => setShowPerformance(driver.dbId?.toString() || driver.id)}
													>
														<Icon icon="solar:chart-bold-duotone" size={16} />
													</Button>
													<Button 
														variant="ghost" 
														size="sm" 
														title="Delete Driver"
														onClick={() => handleDeleteClick(driver)}
													>
														<Icon icon="solar:trash-bin-trash-bold-duotone" size={16} className="text-destructive" />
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

			{/* Add Driver Dialog */}
			<Dialog open={showAddDriver} onOpenChange={setShowAddDriver}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Add New Driver</DialogTitle>
						<DialogDescription>
							Create a new driver record. The driver must be an existing staff member.
						</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleCreateDriver} className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="staffId">Staff Member *</Label>
								<Select
									value={formData.staffId?.toString() || ""}
									onValueChange={(value) => setFormData({ ...formData, staffId: parseInt(value) })}
									required
								>
									<SelectTrigger id="staffId">
										<SelectValue placeholder="Select staff member" />
									</SelectTrigger>
									<SelectContent>
										{staffMembers.map((staff) => (
											<SelectItem key={staff.id} value={staff.id.toString()}>
												{staff.firstName} {staff.lastName} ({staff.email})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="licenseNumber">License Number *</Label>
								<Input
									id="licenseNumber"
									value={formData.licenseNumber}
									onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
									placeholder="Enter license number"
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="licenseExpiry">License Expiry</Label>
								<Input
									id="licenseExpiry"
									type="date"
									value={formData.licenseExpiry}
									onChange={(e) => setFormData({ ...formData, licenseExpiry: e.target.value })}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="joinDate">Join Date *</Label>
								<Input
									id="joinDate"
									type="date"
									value={formData.joinDate}
									onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="status">Status</Label>
								<Select
									value={formData.status}
									onValueChange={(value: any) => setFormData({ ...formData, status: value })}
								>
									<SelectTrigger id="status">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="active">Active</SelectItem>
										<SelectItem value="on_leave">On Leave</SelectItem>
										<SelectItem value="inactive">Inactive</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="assignedVehicle">Assign Vehicle</Label>
								<Select
									value={formData.assignedVehicleId?.toString() || "none"}
									onValueChange={(value) => setFormData({ ...formData, assignedVehicleId: value !== "none" ? parseInt(value) : undefined })}
								>
									<SelectTrigger id="assignedVehicle">
										<SelectValue placeholder="Select vehicle" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="none">No Vehicle</SelectItem>
										{vehicles.map((vehicle) => (
											<SelectItem key={vehicle.dbId || vehicle.id} value={(vehicle.dbId || vehicle.id).toString()}>
												{vehicle.plateNumber} - {vehicle.brand} {vehicle.model}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2 col-span-2">
								<Label htmlFor="assignedProject">Assign Project</Label>
								<Select
									value={formData.assignedProjectId?.toString() || "none"}
									onValueChange={(value) => setFormData({ ...formData, assignedProjectId: value !== "none" ? parseInt(value) : undefined })}
								>
									<SelectTrigger id="assignedProject">
										<SelectValue placeholder="Select project" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="none">No Project</SelectItem>
										{projects.map((project) => (
											<SelectItem key={project.dbId || project.id} value={(project.dbId || project.id).toString()}>
												{project.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2 col-span-2">
								<Label htmlFor="notes">Notes</Label>
								<Input
									id="notes"
									value={formData.notes || ""}
									onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
									placeholder="Additional notes..."
								/>
							</div>
						</div>
						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setShowAddDriver(false);
									resetForm();
								}}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? (
									<>
										<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
										Creating...
									</>
								) : (
									<>
										<Icon icon="solar:user-plus-bold-duotone" className="mr-2 h-4 w-4" />
										Add Driver
									</>
								)}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>

			{/* Edit Driver Dialog */}
			<Dialog open={showEditDriver} onOpenChange={setShowEditDriver}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Edit Driver</DialogTitle>
						<DialogDescription>
							Update driver information
						</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleUpdateDriver} className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="edit-licenseNumber">License Number *</Label>
								<Input
									id="edit-licenseNumber"
									value={formData.licenseNumber}
									onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
									placeholder="Enter license number"
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="edit-licenseExpiry">License Expiry</Label>
								<Input
									id="edit-licenseExpiry"
									type="date"
									value={formData.licenseExpiry}
									onChange={(e) => setFormData({ ...formData, licenseExpiry: e.target.value })}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="edit-joinDate">Join Date *</Label>
								<Input
									id="edit-joinDate"
									type="date"
									value={formData.joinDate}
									onChange={(e) => setFormData({ ...formData, joinDate: e.target.value })}
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="edit-status">Status</Label>
								<Select
									value={formData.status}
									onValueChange={(value: any) => setFormData({ ...formData, status: value })}
								>
									<SelectTrigger id="edit-status">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="active">Active</SelectItem>
										<SelectItem value="on_leave">On Leave</SelectItem>
										<SelectItem value="inactive">Inactive</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="edit-assignedVehicle">Assign Vehicle</Label>
								<Select
									value={formData.assignedVehicleId?.toString() || "none"}
									onValueChange={(value) => setFormData({ ...formData, assignedVehicleId: value !== "none" ? parseInt(value) : undefined })}
								>
									<SelectTrigger id="edit-assignedVehicle">
										<SelectValue placeholder="Select vehicle" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="none">No Vehicle</SelectItem>
										{vehicles.map((vehicle) => (
											<SelectItem key={vehicle.dbId || vehicle.id} value={(vehicle.dbId || vehicle.id).toString()}>
												{vehicle.plateNumber} - {vehicle.brand} {vehicle.model}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2 col-span-2">
								<Label htmlFor="edit-assignedProject">Assign Project</Label>
								<Select
									value={formData.assignedProjectId?.toString() || "none"}
									onValueChange={(value) => setFormData({ ...formData, assignedProjectId: value !== "none" ? parseInt(value) : undefined })}
								>
									<SelectTrigger id="edit-assignedProject">
										<SelectValue placeholder="Select project" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="none">No Project</SelectItem>
										{projects.map((project) => (
											<SelectItem key={project.dbId || project.id} value={(project.dbId || project.id).toString()}>
												{project.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2 col-span-2">
								<Label htmlFor="edit-notes">Notes</Label>
								<Input
									id="edit-notes"
									value={formData.notes || ""}
									onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
									placeholder="Additional notes..."
								/>
							</div>
						</div>
						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setShowEditDriver(false);
									setSelectedDriver(null);
									resetForm();
								}}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? (
									<>
										<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
										Updating...
									</>
								) : (
									<>
										<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
										Update Driver
									</>
								)}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>

			{/* Delete Confirmation Dialog */}
			<Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Are you sure?</DialogTitle>
						<DialogDescription>
							This will permanently delete the driver record for "{selectedDriver?.name}". This action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => {
								setShowDeleteDialog(false);
								setSelectedDriver(null);
							}}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={handleDeleteDriver}
							disabled={isSubmitting}
						>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Deleting...
								</>
							) : (
								<>
									<Icon icon="solar:trash-bin-trash-bold-duotone" className="mr-2 h-4 w-4" />
									Delete
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Performance Details Modal */}
			{showPerformance && (() => {
				const driver = drivers.find(d => (d.dbId?.toString() || d.id) === showPerformance);
				if (!driver) return null;
				return (
					<Dialog open={!!showPerformance} onOpenChange={() => setShowPerformance(null)}>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Performance Details - {driver.name}</DialogTitle>
								<DialogDescription>
									Driver performance metrics and statistics
								</DialogDescription>
							</DialogHeader>
							<div className="space-y-4">
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<Text>Reliability Score</Text>
										<Text className={`font-bold ${getPerformanceColor(driver.reliabilityScore)}`}>
											{driver.reliabilityScore ?? 0}%
										</Text>
									</div>
									<div className="flex items-center justify-between">
										<Text>Punctuality Score</Text>
										<Text className={`font-bold ${getPerformanceColor(driver.punctualityScore)}`}>
											{driver.punctualityScore ?? 0}%
										</Text>
									</div>
									<div className="flex items-center justify-between">
										<Text>Fuel Efficiency</Text>
										<Text className={`font-bold ${getPerformanceColor(driver.fuelEfficiencyScore)}`}>
											{driver.fuelEfficiencyScore ?? 0}%
										</Text>
									</div>
								</div>
								<div className="pt-4 border-t">
									<Text className="font-medium mb-2">Statistics</Text>
									<div className="space-y-2 text-sm">
										<div className="flex justify-between">
											<Text>Total Trips</Text>
											<Text>{driver.totalTrips ?? 0}</Text>
										</div>
										<div className="flex justify-between">
											<Text>Total Distance</Text>
											<Text>{formatDistance(driver.totalDistance)}</Text>
										</div>
										<div className="flex justify-between">
											<Text>Total Fuel Consumption</Text>
											<Text>{formatFuel(driver.totalFuelConsumption)}</Text>
										</div>
										<div className="flex justify-between">
											<Text>Last Trip Date</Text>
											<Text>{driver.lastTripDate || "N/A"}</Text>
										</div>
									</div>
								</div>
								<DialogFooter>
									<Button variant="outline" onClick={() => setShowPerformance(null)}>
										Close
									</Button>
								</DialogFooter>
							</div>
						</DialogContent>
					</Dialog>
				);
			})()}
		</div>
	);
}

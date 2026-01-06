import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import vehicleService, { type Vehicle } from "@/api/services/vehicleService";
import projectService from "@/api/services/projectService";
import staffService from "@/api/services/staffService";

const statusMap: Record<string, string> = {
	in_use: "In Use",
	available: "Available",
	under_maintenance: "Under Maintenance",
	out_of_service: "Out of Service",
};

export default function VehicleAssignments() {
	const navigate = useNavigate();
	const [vehicles, setVehicles] = useState<Vehicle[]>([]);
	const [projects, setProjects] = useState<any[]>([]);
	const [drivers, setDrivers] = useState<any[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
	const [showAssignmentModal, setShowAssignmentModal] = useState(false);
	const [assignmentDriver, setAssignmentDriver] = useState<string>("");
	const [assignmentProject, setAssignmentProject] = useState<string>("");

	useEffect(() => {
		loadData();
	}, []);

	const loadData = async () => {
		try {
			setIsLoading(true);
			const [vehiclesRes, projectsRes, staffRes] = await Promise.all([
				vehicleService.getVehicles({ limit: 1000 }),
				projectService.getProjects({ limit: 1000 }),
				staffService.getStaffList({ limit: 1000 }),
			]);

			setVehicles(vehiclesRes?.data || []);
			setProjects(projectsRes?.data || []);
			
			// Filter staff to get drivers (you might need to adjust this based on your role system)
			const driversList = (staffRes?.data || []).filter((staff: any) => 
				staff.role?.toLowerCase().includes('driver') || 
				staff.position?.toLowerCase().includes('driver')
			);
			setDrivers(driversList);
		} catch (error: any) {
			console.error("Error loading data:", error);
			toast.error(error.message || "Failed to load data");
		} finally {
			setIsLoading(false);
		}
	};

	const handleAssignVehicle = async () => {
		if (!selectedVehicle) return;

		try {
			const driver = assignmentDriver === "placeholder" || assignmentDriver === "" ? undefined : assignmentDriver;
			const project = assignmentProject === "placeholder" || assignmentProject === "" ? undefined : assignmentProject;
			
			await vehicleService.updateVehicle(selectedVehicle.id, {
				assignedDriver: driver,
				assignedProject: project,
				status: driver || project ? "in_use" : "available",
			});

			toast.success("Vehicle assignment updated successfully");
			setShowAssignmentModal(false);
			setSelectedVehicle(null);
			setAssignmentDriver("");
			setAssignmentProject("");
			loadData();
		} catch (error: any) {
			console.error("Error assigning vehicle:", error);
			toast.error(error.message || "Failed to assign vehicle");
		}
	};

	const handleUnassignVehicle = async (vehicleId: string) => {
		try {
			await vehicleService.updateVehicle(vehicleId, {
				assignedDriver: undefined,
				assignedProject: undefined,
				status: "available",
			});

			toast.success("Vehicle unassigned successfully");
			loadData();
		} catch (error: any) {
			console.error("Error unassigning vehicle:", error);
			toast.error(error.message || "Failed to unassign vehicle");
		}
	};

	const openAssignmentModal = (vehicle: Vehicle) => {
		setSelectedVehicle(vehicle);
		setAssignmentDriver(vehicle.assignedDriver || "placeholder");
		setAssignmentProject(vehicle.assignedProject || "placeholder");
		setShowAssignmentModal(true);
	};

	const filteredVehicles = vehicles.filter((vehicle) => {
		const matchesSearch =
			!searchTerm ||
			vehicle.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
			vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
			vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
			(vehicle.assignedDriver && vehicle.assignedDriver.toLowerCase().includes(searchTerm.toLowerCase())) ||
			(vehicle.assignedProject && vehicle.assignedProject.toLowerCase().includes(searchTerm.toLowerCase()));

		return matchesSearch;
	});

	const assignedVehicles = filteredVehicles.filter((v) => v.assignedDriver || v.assignedProject);
	const unassignedVehicles = filteredVehicles.filter((v) => !v.assignedDriver && !v.assignedProject);

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Vehicle Assignments
					</Title>
					<Text className="text-muted-foreground">Manage vehicle assignments to drivers and projects</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/logistic/vehicles")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Vehicles
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:user-id-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{assignedVehicles.length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Assigned Vehicles
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:car-bold-duotone" size={24} className="text-gray-500" />
							<div>
								<Text className="text-2xl font-bold">{unassignedVehicles.length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Unassigned Vehicles
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:users-group-rounded-bold-duotone" size={24} className="text-green-500" />
							<div>
								<Text className="text-2xl font-bold">{drivers.length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Available Drivers
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Search */}
			<Card>
				<CardContent className="p-4">
					<Input
						placeholder="Search by plate number, brand, model, driver, or project..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className="w-full"
					/>
				</CardContent>
			</Card>

			{/* Assigned Vehicles Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:user-id-bold-duotone" size={20} />
						Assigned Vehicles ({assignedVehicles.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Vehicle</TableHead>
									<TableHead>Assigned Driver</TableHead>
									<TableHead>Assigned Project</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell colSpan={5} className="text-center py-8">
											Loading assignments...
										</TableCell>
									</TableRow>
								) : assignedVehicles.length === 0 ? (
									<TableRow>
										<TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
											No assigned vehicles found
										</TableCell>
									</TableRow>
								) : (
									assignedVehicles.map((vehicle) => (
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
												<Text className="font-medium">{vehicle.assignedDriver || "—"}</Text>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{vehicle.assignedProject || "—"}</Text>
											</TableCell>
											<TableCell>
												<Badge className={
													vehicle.status === "in_use" ? "bg-blue-100 text-blue-800" :
													vehicle.status === "available" ? "bg-green-100 text-green-800" :
													vehicle.status === "under_maintenance" ? "bg-yellow-100 text-yellow-800" :
													"bg-red-100 text-red-800"
												}>
													{statusMap[vehicle.status] || vehicle.status}
												</Badge>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button
														variant="ghost"
														size="sm"
														title="Edit Assignment"
														onClick={() => openAssignmentModal(vehicle)}
													>
														<Icon icon="solar:pen-bold-duotone" size={16} />
													</Button>
													<Button
														variant="ghost"
														size="sm"
														title="Unassign"
														onClick={() => handleUnassignVehicle(vehicle.id)}
														className="text-red-600 hover:text-red-700"
													>
														<Icon icon="solar:user-minus-bold-duotone" size={16} />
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

			{/* Unassigned Vehicles Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:car-bold-duotone" size={20} />
						Unassigned Vehicles ({unassignedVehicles.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Vehicle</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{unassignedVehicles.length === 0 ? (
									<TableRow>
										<TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
											No unassigned vehicles found
										</TableCell>
									</TableRow>
								) : (
									unassignedVehicles.map((vehicle) => (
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
												<Badge className={
													vehicle.status === "available" ? "bg-green-100 text-green-800" :
													vehicle.status === "under_maintenance" ? "bg-yellow-100 text-yellow-800" :
													"bg-red-100 text-red-800"
												}>
													{statusMap[vehicle.status] || vehicle.status}
												</Badge>
											</TableCell>
											<TableCell>
												<Button
													variant="outline"
													size="sm"
													onClick={() => openAssignmentModal(vehicle)}
												>
													<Icon icon="solar:user-plus-bold-duotone" size={16} className="mr-2" />
													Assign
												</Button>
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</div>
				</CardContent>
			</Card>

			{/* Assignment Modal */}
			{showAssignmentModal && selectedVehicle && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-md mx-4">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Assign Vehicle: {selectedVehicle.plateNumber}
								<Button variant="ghost" size="sm" onClick={() => setShowAssignmentModal(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="driver">Assign Driver (Optional)</Label>
								<Select value={assignmentDriver} onValueChange={setAssignmentDriver}>
									<SelectTrigger id="driver">
										<SelectValue placeholder="Select a driver" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="placeholder">None</SelectItem>
										{drivers.map((driver) => (
											<SelectItem key={driver.id} value={`${driver.firstName} ${driver.lastName}`}>
												{driver.firstName} {driver.lastName} ({driver.email})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="project">Assign Project (Optional)</Label>
								<Select value={assignmentProject} onValueChange={setAssignmentProject}>
									<SelectTrigger id="project">
										<SelectValue placeholder="Select a project" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="placeholder">None</SelectItem>
										{projects.map((project) => (
											<SelectItem key={project.id} value={project.name}>
												{project.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="flex justify-end gap-2 pt-4">
								<Button variant="outline" onClick={() => setShowAssignmentModal(false)}>
									Cancel
								</Button>
								<Button onClick={handleAssignVehicle}>Save Assignment</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

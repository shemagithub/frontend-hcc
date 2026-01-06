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

const statusMap: Record<string, string> = {
	in_use: "In Use",
	available: "Available",
	under_maintenance: "Under Maintenance",
	out_of_service: "Out of Service",
};

const statusOptions = [
	{ value: "available", label: "Available", color: "bg-green-100 text-green-800" },
	{ value: "in_use", label: "In Use", color: "bg-blue-100 text-blue-800" },
	{ value: "under_maintenance", label: "Under Maintenance", color: "bg-yellow-100 text-yellow-800" },
	{ value: "out_of_service", label: "Out of Service", color: "bg-red-100 text-red-800" },
];

export default function VehicleStatus() {
	const navigate = useNavigate();
	const [vehicles, setVehicles] = useState<Vehicle[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
	const [showStatusModal, setShowStatusModal] = useState(false);
	const [newStatus, setNewStatus] = useState<string>("");

	useEffect(() => {
		loadVehicles();
	}, [statusFilter]);

	const loadVehicles = async () => {
		try {
			setIsLoading(true);
			const params: any = { limit: 1000 };
			
			if (statusFilter !== "all") {
				params.status = statusFilter;
			}

			const response = await vehicleService.getVehicles(params);
			setVehicles(response?.data || []);
		} catch (error: any) {
			console.error("Error loading vehicles:", error);
			toast.error(error.message || "Failed to load vehicles");
			setVehicles([]);
		} finally {
			setIsLoading(false);
		}
	};

	const handleUpdateStatus = async () => {
		if (!selectedVehicle || !newStatus) return;

		try {
			await vehicleService.updateVehicle(selectedVehicle.id, {
				status: newStatus as Vehicle["status"],
			});

			toast.success("Vehicle status updated successfully");
			setShowStatusModal(false);
			setSelectedVehicle(null);
			setNewStatus("");
			loadVehicles();
		} catch (error: any) {
			console.error("Error updating status:", error);
			toast.error(error.message || "Failed to update vehicle status");
		}
	};

	const openStatusModal = (vehicle: Vehicle) => {
		setSelectedVehicle(vehicle);
		setNewStatus(vehicle.status);
		setShowStatusModal(true);
	};

	const filteredVehicles = vehicles.filter((vehicle) => {
		const matchesSearch =
			!searchTerm ||
			vehicle.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
			vehicle.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
			vehicle.model.toLowerCase().includes(searchTerm.toLowerCase());

		return matchesSearch;
	});

	const statusCounts = {
		available: vehicles.filter((v) => v.status === "available").length,
		in_use: vehicles.filter((v) => v.status === "in_use").length,
		under_maintenance: vehicles.filter((v) => v.status === "under_maintenance").length,
		out_of_service: vehicles.filter((v) => v.status === "out_of_service").length,
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Vehicle Status
					</Title>
					<Text className="text-muted-foreground">Monitor and manage vehicle status across the fleet</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/logistic/vehicles")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Vehicles
				</Button>
			</div>

			{/* Status Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				{statusOptions.map((status) => (
					<Card key={status.value}>
						<CardContent className="p-4">
							<div className="flex items-center gap-2">
								<Badge className={status.color}>{status.label}</Badge>
								<div className="ml-auto">
									<Text className="text-2xl font-bold">
										{statusCounts[status.value as keyof typeof statusCounts]}
									</Text>
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{/* Filters and Search */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search by plate number, brand, or model..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Filter by status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Status</SelectItem>
								{statusOptions.map((status) => (
									<SelectItem key={status.value} value={status.value}>
										{status.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Vehicles Status Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:check-circle-bold-duotone" size={20} />
						Vehicle Status ({filteredVehicles.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Vehicle</TableHead>
									<TableHead>Current Status</TableHead>
									<TableHead>Assigned Driver</TableHead>
									<TableHead>Assigned Project</TableHead>
									<TableHead>Mileage</TableHead>
									<TableHead>Last Service</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell colSpan={7} className="text-center py-8">
											Loading vehicles...
										</TableCell>
									</TableRow>
								) : filteredVehicles.length === 0 ? (
									<TableRow>
										<TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
											No vehicles found
										</TableCell>
									</TableRow>
								) : (
									filteredVehicles.map((vehicle) => {
										const statusOption = statusOptions.find((opt) => opt.value === vehicle.status);
										return (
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
													<Badge className={statusOption?.color || "bg-gray-100 text-gray-800"}>
														{statusMap[vehicle.status] || vehicle.status}
													</Badge>
												</TableCell>
												<TableCell>
													<Text className="font-medium">{vehicle.assignedDriver || "—"}</Text>
												</TableCell>
												<TableCell>
													<Text className="font-medium">{vehicle.assignedProject || "—"}</Text>
												</TableCell>
												<TableCell>
													<Text>{vehicle.mileage.toLocaleString()} km</Text>
												</TableCell>
												<TableCell>
													<Text variant="body2" className="text-muted-foreground">
														{vehicle.lastService || "—"}
													</Text>
												</TableCell>
												<TableCell>
													<Button
														variant="outline"
														size="sm"
														onClick={() => openStatusModal(vehicle)}
													>
														<Icon icon="solar:pen-bold-duotone" size={16} className="mr-2" />
														Update Status
													</Button>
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

			{/* Update Status Modal */}
			{showStatusModal && selectedVehicle && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-md mx-4">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Update Status: {selectedVehicle.plateNumber}
								<Button variant="ghost" size="sm" onClick={() => setShowStatusModal(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="status">Vehicle Status</Label>
								<Select value={newStatus} onValueChange={setNewStatus}>
									<SelectTrigger id="status">
										<SelectValue placeholder="Select status" />
									</SelectTrigger>
									<SelectContent>
										{statusOptions.map((status) => (
											<SelectItem key={status.value} value={status.value}>
												{status.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="bg-gray-50 p-3 rounded-md">
								<Text variant="body2" className="text-muted-foreground">
									Current Status: <Badge className={statusOptions.find((opt) => opt.value === selectedVehicle.status)?.color}>
										{statusMap[selectedVehicle.status]}
									</Badge>
								</Text>
							</div>
							<div className="flex justify-end gap-2 pt-4">
								<Button variant="outline" onClick={() => setShowStatusModal(false)}>
									Cancel
								</Button>
								<Button onClick={handleUpdateStatus}>Update Status</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

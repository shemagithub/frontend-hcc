import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Badge } from "@/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/ui/dialog";
import { toast } from "sonner";
import { departmentService, Department } from "@/api/services/departmentService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function DepartmentsPage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [departments, setDepartments] = useState<Department[]>([]);
	const [loading, setLoading] = useState(true);
	const [stats, setStats] = useState({
		total: 0,
		active: 0,
		inactive: 0,
		totalBudget: 0,
	});
	const [viewDialogOpen, setViewDialogOpen] = useState(false);
	const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);

	// Load departments on component mount
	useEffect(() => {
		loadDepartments();
	}, []);

	// Load departments when filters change
	useEffect(() => {
		const timeoutId = setTimeout(() => {
			loadDepartments();
		}, 300); // Debounce search

		return () => clearTimeout(timeoutId);
	}, [searchTerm, statusFilter]);

	const loadDepartments = async () => {
		try {
			setLoading(true);
			const response = await departmentService.getDepartments({
				search: searchTerm || undefined,
				status: statusFilter !== "all" ? statusFilter : undefined,
				limit: 100, // Get all departments for now
			});

			// Department service uses fetch, so response structure is: { success: true, data: Department[], stats: {...} }
			if (response.success) {
				setDepartments(response.data || []);
				if (response.stats) {
					setStats({
						total: response.stats.total || 0,
						active: response.stats.active || 0,
						inactive: response.stats.inactive || 0,
						totalBudget: response.stats.totalBudget || 0,
					});
				}
			} else {
				toast.error("Failed to load departments");
				setDepartments([]);
			}
		} catch (error: any) {
			console.error("Error loading departments:", error);
			toast.error(error.message || "Error loading departments. Please try again.");
			setDepartments([]);
		} finally {
			setLoading(false);
		}
	};

	const filteredDepartments = departments.filter((dept) => {
		const matchesSearch =
			(dept.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
			(dept.description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
			(dept.departmentCode || "").toLowerCase().includes(searchTerm.toLowerCase());
		const matchesStatus = statusFilter === "all" || dept.status === statusFilter;
		return matchesSearch && matchesStatus;
	});

	const handleEditDepartment = (department: Department) => {
		navigate(`/teams/departments/edit/${department.id}`);
	};

	const handleViewDepartment = (department: Department) => {
		setSelectedDepartment(department);
		setViewDialogOpen(true);
	};

	const handleDeleteDepartment = (department: Department) => {
		setDepartmentToDelete(department);
		setDeleteDialogOpen(true);
	};

	const confirmDeleteDepartment = async () => {
		if (!departmentToDelete) return;

		setIsDeleting(true);
		try {
			const response = await departmentService.deleteDepartment(departmentToDelete.id);
			if (response.success) {
				toast.success(`${departmentToDelete.name} has been deleted successfully`);
				// Reload departments
				loadDepartments();
				setDeleteDialogOpen(false);
				setDepartmentToDelete(null);
			} else {
				toast.error(response.message || "Failed to delete department");
			}
		} catch (error) {
			console.error("Error deleting department:", error);
			toast.error("Error deleting department. Please try again.");
		} finally {
			setIsDeleting(false);
		}
	};

	const handleToggleStatus = async (department: Department) => {
		const newStatus = department.status === "active" ? "inactive" : "active";
		try {
			const response = await departmentService.updateDepartment(department.id, {
				status: newStatus,
			});
			if (response.success) {
				toast.success(`${department.name} status changed to ${newStatus}`);
				// Reload departments
				loadDepartments();
			} else {
				toast.error(response.message || "Failed to update department status");
			}
		} catch (error) {
			console.error("Error updating department status:", error);
			toast.error("Error updating department status. Please try again.");
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Departments Management</h1>
					<p className="text-muted-foreground">View, edit, update, and manage all organizational departments</p>
				</div>
				<div className="flex space-x-2">
					<Button onClick={() => navigate("/teams/departments/create")}>
						<Icon icon="solar:add-circle-bold-duotone" className="mr-2 h-4 w-4" />
						Create New Department
					</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Departments</CardTitle>
						<Icon icon="solar:buildings-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.total}</div>
						<p className="text-xs text-muted-foreground">
							{stats.active} active departments
						</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Departments</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.active}</div>
						<p className="text-xs text-muted-foreground">
							Currently operational
						</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Inactive Departments</CardTitle>
						<Icon icon="solar:pause-circle-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.inactive}</div>
						<p className="text-xs text-muted-foreground">
							Temporarily disabled
						</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Budget</CardTitle>
						<Icon icon="solar:dollar-minimalistic-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{formatCurrency(stats.totalBudget || 0)}
						</div>
						<p className="text-xs text-muted-foreground">
							Across all departments
						</p>
					</CardContent>
				</Card>
			</div>

			{/* Filters */}
			<Card>
				<CardHeader>
					<CardTitle>Department Management</CardTitle>
					<CardDescription>
						Search and filter departments. Use the action buttons to view, edit, update status, or delete departments directly from the table.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="flex flex-col sm:flex-row gap-4">
						<div className="flex-1">
							<Label htmlFor="search">Search Departments</Label>
							<Input
								id="search"
								placeholder="Search by name, description, or code..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
							/>
						</div>
						<div className="sm:w-48">
							<Label htmlFor="status">Filter by Status</Label>
							<Select value={statusFilter} onValueChange={setStatusFilter}>
								<SelectTrigger>
									<SelectValue placeholder="All statuses" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Statuses</SelectItem>
									<SelectItem value="active">Active Only</SelectItem>
									<SelectItem value="inactive">Inactive Only</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Departments Table */}
			<Card>
				<CardHeader>
					<CardTitle>All Departments</CardTitle>
					<CardDescription>
						{filteredDepartments.length} department{filteredDepartments.length !== 1 ? "s" : ""} found. Click the action buttons to manage each department.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{loading ? (
						<div className="flex items-center justify-center py-8">
							<div className="flex items-center space-x-2">
								<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin" />
								<span>Loading departments...</span>
							</div>
						</div>
					) : (
						<div className="rounded-md border">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Department</TableHead>
										<TableHead>Code</TableHead>
										<TableHead>Location</TableHead>
										<TableHead>Budget</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Created</TableHead>
										<TableHead className="text-right">Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredDepartments.map((department) => (
										<TableRow key={department.id}>
											<TableCell>
												<div className="font-medium">{department.name}</div>
											</TableCell>
											<TableCell>
												<Badge variant="outline">{department.departmentCode}</Badge>
											</TableCell>
											<TableCell>{department.location}</TableCell>
											<TableCell>
												{department.budget !== null && department.budget !== undefined && typeof department.budget === 'number'
													? formatCurrency(department.budget)
													: "N/A"}
											</TableCell>
											<TableCell>
												<Badge
													variant={department.status === "active" ? "default" : "secondary"}
													className={
														department.status === "active"
															? "bg-green-100 text-green-800 hover:bg-green-100"
															: "bg-gray-100 text-gray-800 hover:bg-gray-100"
													}
												>
													{department.status}
												</Badge>
											</TableCell>
											<TableCell>
												{department.createdAt ? new Date(department.createdAt).toLocaleDateString() : "N/A"}
											</TableCell>
											<TableCell className="text-right">
												<div className="flex justify-end space-x-1">
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleViewDepartment(department)}
														title="View Details"
													>
														<Icon icon="solar:eye-bold-duotone" className="h-4 w-4" />
													</Button>
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleEditDepartment(department)}
														title="Edit Department"
													>
														<Icon icon="solar:pen-bold-duotone" className="h-4 w-4" />
													</Button>
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleToggleStatus(department)}
														title={`${department.status === "active" ? "Deactivate" : "Activate"} Department`}
													>
														<Icon 
															icon={department.status === "active" ? "solar:pause-circle-bold-duotone" : "solar:play-circle-bold-duotone"} 
															className="h-4 w-4" 
														/>
													</Button>
													<Button
														variant="outline"
														size="sm"
														onClick={() => handleDeleteDepartment(department)}
														title="Delete Department"
														className="text-destructive hover:text-destructive"
													>
														<Icon icon="solar:trash-bin-trash-bold-duotone" className="h-4 w-4" />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					)}
				</CardContent>
			</Card>

			{/* View Department Dialog */}
			<Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
				<DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Department Details</DialogTitle>
						<DialogDescription>
							Complete information about {selectedDepartment?.name}
						</DialogDescription>
					</DialogHeader>
					{selectedDepartment && (
						<div className="space-y-6 mt-4">
							{/* Basic Information */}
							<div className="space-y-4">
								<h3 className="text-lg font-semibold border-b pb-2">Basic Information</h3>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Department Name</Label>
										<p className="text-base font-medium mt-1">{selectedDepartment.name}</p>
									</div>
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Department Code</Label>
										<p className="text-base font-medium mt-1">
											<Badge variant="outline">{selectedDepartment.departmentCode}</Badge>
										</p>
									</div>
									<div className="md:col-span-2">
										<Label className="text-sm font-medium text-muted-foreground">Description</Label>
										<p className="text-base mt-1">{selectedDepartment.description || "N/A"}</p>
									</div>
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Location</Label>
										<p className="text-base mt-1">{selectedDepartment.location || "N/A"}</p>
									</div>
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Status</Label>
										<p className="text-base mt-1">
											<Badge
												variant={selectedDepartment.status === "active" ? "default" : "secondary"}
												className={
													selectedDepartment.status === "active"
														? "bg-green-100 text-green-800 hover:bg-green-100"
														: "bg-gray-100 text-gray-800 hover:bg-gray-100"
												}
											>
												{selectedDepartment.status}
											</Badge>
										</p>
									</div>
								</div>
							</div>

							{/* Financial Information */}
							<div className="space-y-4">
								<h3 className="text-lg font-semibold border-b pb-2">Financial Information</h3>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Annual Budget</Label>
									<p className="text-base font-medium mt-1">
										{selectedDepartment.budget !== null && selectedDepartment.budget !== undefined && typeof selectedDepartment.budget === 'number'
											? formatCurrency(selectedDepartment.budget)
											: "N/A"}
									</p>
								</div>
							</div>

							{/* Contact Information */}
							<div className="space-y-4">
								<h3 className="text-lg font-semibold border-b pb-2">Contact Information</h3>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Phone Number</Label>
										<p className="text-base mt-1">{selectedDepartment.phone || "N/A"}</p>
									</div>
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Email Address</Label>
										<p className="text-base mt-1">
											{selectedDepartment.email ? (
												<a href={`mailto:${selectedDepartment.email}`} className="text-primary hover:underline">
													{selectedDepartment.email}
												</a>
											) : (
												"N/A"
											)}
										</p>
									</div>
									<div className="md:col-span-2">
										<Label className="text-sm font-medium text-muted-foreground">Website</Label>
										<p className="text-base mt-1">
											{selectedDepartment.website ? (
												<a 
													href={selectedDepartment.website} 
													target="_blank" 
													rel="noopener noreferrer"
													className="text-primary hover:underline"
												>
													{selectedDepartment.website}
												</a>
											) : (
												"N/A"
											)}
										</p>
									</div>
								</div>
							</div>

							{/* Additional Information */}
							{selectedDepartment.notes && (
								<div className="space-y-4">
									<h3 className="text-lg font-semibold border-b pb-2">Additional Notes</h3>
									<p className="text-base whitespace-pre-wrap">{selectedDepartment.notes}</p>
								</div>
							)}

							{/* Timestamps */}
							<div className="space-y-4">
								<h3 className="text-lg font-semibold border-b pb-2">Timestamps</h3>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Created At</Label>
										<p className="text-base mt-1">
											{selectedDepartment.createdAt
												? new Date(selectedDepartment.createdAt).toLocaleString()
												: "N/A"}
										</p>
									</div>
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Last Updated</Label>
										<p className="text-base mt-1">
											{selectedDepartment.updatedAt
												? new Date(selectedDepartment.updatedAt).toLocaleString()
												: "N/A"}
										</p>
									</div>
								</div>
							</div>

							{/* Dialog Actions */}
							<div className="flex justify-end space-x-2 pt-4 border-t">
								<Button variant="outline" onClick={() => setViewDialogOpen(false)}>
									Close
								</Button>
								<Button onClick={() => {
									setViewDialogOpen(false);
									handleEditDepartment(selectedDepartment);
								}}>
									<Icon icon="solar:pen-bold-duotone" className="mr-2 h-4 w-4" />
									Edit Department
								</Button>
							</div>
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Delete Confirmation Dialog */}
			<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							<Icon icon="solar:danger-triangle-bold-duotone" className="h-5 w-5 text-destructive" />
							Confirm Deletion
						</DialogTitle>
						<DialogDescription>
							Are you sure you want to delete this department? This action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					{departmentToDelete && (
						<div className="space-y-4 py-4">
							<div className="rounded-lg border p-4 bg-muted/50">
								<div className="space-y-2">
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Department Name</Label>
										<p className="text-base font-semibold">{departmentToDelete.name}</p>
									</div>
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Department Code</Label>
										<p className="text-base">
											<Badge variant="outline">{departmentToDelete.departmentCode}</Badge>
										</p>
									</div>
									{departmentToDelete.description && (
										<div>
											<Label className="text-sm font-medium text-muted-foreground">Description</Label>
											<p className="text-base text-muted-foreground line-clamp-2">
												{departmentToDelete.description}
											</p>
										</div>
									)}
								</div>
							</div>
							<div className="rounded-lg border border-destructive/50 bg-destructive/5 p-3">
								<p className="text-sm text-destructive font-medium">
									⚠️ Warning: This will permanently delete the department and all associated data.
								</p>
							</div>
						</div>
					)}
					<div className="flex justify-end space-x-2 pt-4 border-t">
						<Button
							variant="outline"
							onClick={() => {
								setDeleteDialogOpen(false);
								setDepartmentToDelete(null);
							}}
							disabled={isDeleting}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={confirmDeleteDepartment}
							disabled={isDeleting}
						>
							{isDeleting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Deleting...
								</>
							) : (
								<>
									<Icon icon="solar:trash-bin-trash-bold-duotone" className="mr-2 h-4 w-4" />
									Yes, Delete
								</>
							)}
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}
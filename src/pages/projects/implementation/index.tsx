import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import { Progress } from "@/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/dialog";
import { toast } from "sonner";
import implementationService, { type Implementation, type CreateImplementationRequest } from "@/api/services/implementationService";
import projectService from "@/api/services/projectService";
import staffService, { type StaffUser } from "@/api/services/staffService";
import { departmentService, type Department } from "@/api/services/departmentService";
import { useStaffInfo } from "@/store/staffStore";

interface ImplementationWithDetails extends Implementation {
	projectName?: string;
	projectDepartment?: string;
	description?: string;
	dbId?: number;
}

// Mock data removed - now fetching from database

const statusColors = {
	planning: "secondary",
	in_progress: "default",
	testing: "warning",
	deployment: "warning",
	completed: "success",
	on_hold: "destructive",
} as const;

const priorityColors = {
	low: "secondary",
	medium: "default",
	high: "warning",
	critical: "destructive",
} as const;

export default function ImplementationPage() {
	const navigate = useNavigate();
	const staff = useStaffInfo();
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [departmentFilter, setDepartmentFilter] = useState<string>("all");
	const [selectedTab, setSelectedTab] = useState("all");
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [implementations, setImplementations] = useState<ImplementationWithDetails[]>([]);
	const [projects, setProjects] = useState<any[]>([]);
	const [departments, setDepartments] = useState<Department[]>([]);
	const [staffMembers, setStaffMembers] = useState<StaffUser[]>([]);
	const [isLoadingStaff, setIsLoadingStaff] = useState(false);
	const [selectedImplementation, setSelectedImplementation] = useState<ImplementationWithDetails | null>(null);
	const [implementationToDelete, setImplementationToDelete] = useState<ImplementationWithDetails | null>(null);
	
	// Form state
	const [formData, setFormData] = useState<CreateImplementationRequest>({
		title: "",
		client: "",
		description: "",
		startDate: "",
		endDate: "",
		status: "planning",
		progress: 0,
		budget: 0,
		spent: 0,
		assignedTo: "",
		teamSize: 0,
		priority: "medium",
		projectId: undefined,
	});

	// Load implementations, projects, departments, and staff
	useEffect(() => {
		console.log("useEffect triggered - loading data");
		console.log("Staff info:", staff);
		loadImplementations();
		loadProjects();
		loadDepartments();
		loadStaffMembers();
	}, []);

	const loadImplementations = async () => {
		try {
			setIsLoading(true);
			// For superadmin control panel, fetch all implementations from database
			const params: any = { 
				limit: 1000,
				includeAll: true // Always include all implementations for superadmin
			};
			
			const response = await implementationService.getImplementations(params);
			
			// Handle different response structures
			let implementationsData: Implementation[] = [];
			
			if (response && typeof response === 'object') {
				if (response.success && response.data) {
					implementationsData = Array.isArray(response.data) ? response.data : [];
				} else if (Array.isArray(response)) {
					implementationsData = response;
				} else if (response.data && Array.isArray(response.data)) {
					implementationsData = response.data;
				}
			}
			
			setImplementations(implementationsData);
		} catch (error: any) {
			console.error("Error loading implementations:", error);
			toast.error(error.message || "Failed to load implementations");
			setImplementations([]);
		} finally {
			setIsLoading(false);
		}
	};

	const loadProjects = async () => {
		try {
			const response = await projectService.getProjects({ limit: 100 });
			if (response.success && response.data) {
				setProjects(response.data);
			}
		} catch (error: any) {
			console.error("Error loading projects:", error);
		}
	};

	const loadDepartments = async () => {
		try {
			const response = await departmentService.getDepartments({ limit: 1000 });
			if (response.success && response.data) {
				setDepartments(response.data || []);
			}
		} catch (error: any) {
			console.error("Error loading departments:", error);
		}
	};

	const loadStaffMembers = async () => {
		try {
			setIsLoadingStaff(true);
			const response = await staffService.getStaffList();
			if (response.success && response.data) {
				setStaffMembers(Array.isArray(response.data) ? response.data : []);
			}
		} catch (error: any) {
			console.error("Error loading staff members:", error);
		} finally {
			setIsLoadingStaff(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		
		if (!formData.title || !formData.client || !formData.startDate || !formData.endDate) {
			toast.error("Please fill in all required fields");
			return;
		}

		if (new Date(formData.startDate) > new Date(formData.endDate)) {
			toast.error("End date must be after start date");
			return;
		}

		try {
			setIsLoading(true);
			const response = await implementationService.createImplementation(formData);
			
			if (response.success) {
				toast.success("Implementation created successfully");
				setIsDialogOpen(false);
				resetForm();
				loadImplementations();
			} else {
				toast.error(response.message || "Failed to create implementation");
			}
		} catch (error: any) {
			console.error("Error creating implementation:", error);
			toast.error(error.message || "Failed to create implementation");
		} finally {
			setIsLoading(false);
		}
	};

	const resetForm = () => {
		setFormData({
			title: "",
			client: "",
			description: "",
			startDate: "",
			endDate: "",
			status: "planning",
			progress: 0,
			budget: 0,
			spent: 0,
			assignedTo: "",
			teamSize: 0,
			priority: "medium",
			projectId: undefined,
		});
	};

	const filteredImplementations = implementations.filter((impl) => {
		const matchesSearch =
			impl.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			impl.client?.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesStatus = statusFilter === "all" || impl.status === statusFilter;
		const matchesDepartment = departmentFilter === "all" || impl.projectDepartment === departmentFilter;
		return matchesSearch && matchesStatus && matchesDepartment;
	});

	// Debug logging
	useEffect(() => {
		console.log("🔍 Implementations state:", implementations);
		console.log("🔍 Implementations length:", implementations.length);
		console.log("🔍 Filtered implementations:", filteredImplementations);
		console.log("🔍 Filtered implementations length:", filteredImplementations.length);
		console.log("🔍 Search term:", searchTerm);
		console.log("🔍 Status filter:", statusFilter);
		console.log("🔍 Department filter:", departmentFilter);
		console.log("🔍 Is loading:", isLoading);
	}, [implementations, filteredImplementations, searchTerm, statusFilter, departmentFilter, isLoading]);

	const totalBudget = filteredImplementations.reduce((sum, impl) => sum + (impl.budget || 0), 0);
	const totalSpent = filteredImplementations.reduce((sum, impl) => sum + (impl.spent || 0), 0);
	const activeImplementations = filteredImplementations.filter(
		(impl) => !["completed", "on_hold"].includes(impl.status),
	).length;
	const completedImplementations = filteredImplementations.filter((impl) => impl.status === "completed").length;
	const averageProgress =
		filteredImplementations.length > 0
			? Math.round(
					filteredImplementations.reduce((sum, impl) => sum + (impl.progress || 0), 0) / filteredImplementations.length,
				)
			: 0;

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
			minimumFractionDigits: 0,
		}).format(amount);
	};

	const getStatusLabel = (status: string) => {
		return status
			.split("_")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const getPriorityLabel = (priority: string) => {
		return priority.charAt(0).toUpperCase() + priority.slice(1);
	};

	const getBudgetUtilization = (spent: number, budget: number) => {
		return Math.round((spent / budget) * 100);
	};

	const handleView = (implementation: ImplementationWithDetails) => {
		navigate(`/projects/implementation/${implementation.dbId || implementation.id}`);
	};

	const handleEdit = (implementation: ImplementationWithDetails) => {
		setSelectedImplementation(implementation);
		setFormData({
			title: implementation.title,
			client: implementation.client,
			description: implementation.description || "",
			startDate: implementation.startDate,
			endDate: implementation.endDate,
			status: implementation.status,
			progress: implementation.progress,
			budget: implementation.budget,
			spent: implementation.spent,
			assignedTo: implementation.assignedTo || "",
			teamSize: implementation.teamSize,
			priority: implementation.priority,
			projectId: implementation.projectId,
		});
		setIsEditDialogOpen(true);
	};

	const handleUpdate = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!selectedImplementation) return;

		if (!formData.title || !formData.client || !formData.startDate || !formData.endDate) {
			toast.error("Please fill in all required fields");
			return;
		}

		if (new Date(formData.startDate) > new Date(formData.endDate)) {
			toast.error("End date must be after start date");
			return;
		}

		try {
			setIsLoading(true);
			const idToUse = selectedImplementation.dbId || selectedImplementation.id;
			const response = await implementationService.updateImplementation(idToUse, formData);
			
			if (response.success) {
				toast.success("Implementation updated successfully");
				setIsEditDialogOpen(false);
				setSelectedImplementation(null);
				resetForm();
				loadImplementations();
			} else {
				toast.error(response.message || "Failed to update implementation");
			}
		} catch (error: any) {
			console.error("Error updating implementation:", error);
			toast.error(error.message || "Failed to update implementation");
		} finally {
			setIsLoading(false);
		}
	};

	const handleDeleteClick = (implementation: ImplementationWithDetails) => {
		setImplementationToDelete(implementation);
		setIsDeleteDialogOpen(true);
	};

	const handleConfirmDelete = async () => {
		if (!implementationToDelete) return;

		try {
			setIsLoading(true);
			const idToUse = implementationToDelete.dbId || implementationToDelete.id;
			await implementationService.deleteImplementation(idToUse);
			toast.success("Implementation deleted successfully");
			setIsDeleteDialogOpen(false);
			setImplementationToDelete(null);
			loadImplementations();
		} catch (error: any) {
			console.error("Error deleting implementation:", error);
			toast.error(error.message || "Failed to delete implementation");
		} finally {
			setIsLoading(false);
		}
	};

	const getAssignedStaffNames = (assignedTo?: string): string[] => {
		if (!assignedTo) return [];
		// assignedTo is a comma-separated string of emails
		const emails = assignedTo.split(',').map(e => e.trim()).filter(Boolean);
		return emails.map(email => {
			const staff = staffMembers.find(s => s.email === email);
			return staff ? `${staff.firstName} ${staff.lastName}` : email;
		});
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Implementation Projects</h1>
					<p className="text-muted-foreground">View all implementation projects across all departments</p>
				</div>
				<Button onClick={() => setIsDialogOpen(true)}>
					<Icon icon="solar:add-circle-bold-duotone" className="mr-2 h-4 w-4" />
					New Implementation
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Projects</CardTitle>
						<Icon icon="solar:settings-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{implementations.length}</div>
						<p className="text-xs text-muted-foreground">{filteredImplementations.length} shown</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Projects</CardTitle>
						<Icon icon="solar:settings-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{activeImplementations}</div>
						<p className="text-xs text-muted-foreground">{completedImplementations} completed</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Budget</CardTitle>
						<Icon icon="solar:dollar-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{formatCurrency(totalBudget)}</div>
						<p className="text-xs text-muted-foreground">{formatCurrency(totalSpent)} spent</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Progress</CardTitle>
						<Icon icon="solar:chart-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{averageProgress}%</div>
						<p className="text-xs text-muted-foreground">Across all projects</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Budget Utilization</CardTitle>
						<Icon icon="solar:pie-chart-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}%
						</div>
						<p className="text-xs text-muted-foreground">Of total budget</p>
					</CardContent>
				</Card>
			</div>

			{/* Tabs for different views */}
			<Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
				<TabsList>
					<TabsTrigger value="all">All Projects</TabsTrigger>
					<TabsTrigger value="active">Active</TabsTrigger>
					<TabsTrigger value="completed">Completed</TabsTrigger>
					<TabsTrigger value="critical">Critical</TabsTrigger>
				</TabsList>

				<TabsContent value={selectedTab} className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Implementation Projects</CardTitle>
							<CardDescription>Track progress and manage active implementations</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="flex items-center space-x-2 mb-4">
								<Input
									placeholder="Search implementations..."
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
									className="max-w-sm"
								/>
								<Select value={statusFilter} onValueChange={setStatusFilter}>
									<SelectTrigger className="w-[180px]">
										<SelectValue placeholder="Filter by status" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Status</SelectItem>
										<SelectItem value="planning">Planning</SelectItem>
										<SelectItem value="in_progress">In Progress</SelectItem>
										<SelectItem value="testing">Testing</SelectItem>
										<SelectItem value="deployment">Deployment</SelectItem>
										<SelectItem value="completed">Completed</SelectItem>
										<SelectItem value="on_hold">On Hold</SelectItem>
									</SelectContent>
								</Select>
								<Select value={departmentFilter} onValueChange={setDepartmentFilter}>
									<SelectTrigger className="w-[200px]">
										<SelectValue placeholder="Filter by department" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Departments</SelectItem>
										{departments.map((dept) => (
											<SelectItem key={dept.id} value={dept.name || ""}>
												{dept.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="overflow-x-auto">
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Implementation</TableHead>
											<TableHead>Project</TableHead>
											<TableHead>Department</TableHead>
											<TableHead>Client</TableHead>
											<TableHead>Assigned To</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Progress</TableHead>
											<TableHead>Budget</TableHead>
											<TableHead>Priority</TableHead>
											<TableHead>Team Size</TableHead>
											<TableHead>Timeline</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
								<TableBody>
									{isLoading ? (
										<TableRow>
											<TableCell colSpan={12} className="text-center py-8">
												<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin mx-auto" />
											</TableCell>
										</TableRow>
									) : filteredImplementations.length === 0 ? (
										<TableRow>
											<TableCell colSpan={12} className="text-center py-8 text-muted-foreground">
												<div className="space-y-2">
													<p>No implementations found</p>
													{implementations.length > 0 && (
														<p className="text-xs">
															Total implementations: {implementations.length} (filtered out by search/filters)
														</p>
													)}
												</div>
											</TableCell>
										</TableRow>
									) : (
										filteredImplementations.map((implementation, index) => {
											const assignedStaff = getAssignedStaffNames(implementation.assignedTo);
											const uniqueKey = implementation.dbId || implementation.id || `impl-${index}`;
											return (
												<TableRow key={uniqueKey}>
													<TableCell>
														<div>
															<div className="font-medium">{implementation.title}</div>
															<div className="text-sm text-muted-foreground">{implementation.id}</div>
															{implementation.description && (
																<div className="text-xs text-muted-foreground mt-1 line-clamp-1">
																	{implementation.description}
																</div>
															)}
														</div>
													</TableCell>
													<TableCell>
														{implementation.projectName ? (
															<div className="text-sm font-medium">{implementation.projectName}</div>
														) : (
															<span className="text-sm text-muted-foreground">No project</span>
														)}
													</TableCell>
													<TableCell>
														{implementation.projectDepartment ? (
															<Badge variant="outline" className="text-xs">
																{implementation.projectDepartment}
															</Badge>
														) : (
															<span className="text-sm text-muted-foreground">No department</span>
														)}
													</TableCell>
													<TableCell>{implementation.client}</TableCell>
													<TableCell>
														{assignedStaff.length > 0 ? (
															<div className="flex flex-wrap gap-1 max-w-[200px]">
																{assignedStaff.slice(0, 2).map((name, idx) => (
																	<Badge key={idx} variant="outline" className="text-xs">
																		{name}
																	</Badge>
																))}
																{assignedStaff.length > 2 && (
																	<Badge variant="outline" className="text-xs">
																		+{assignedStaff.length - 2}
																	</Badge>
																)}
															</div>
														) : (
															<span className="text-sm text-muted-foreground">Unassigned</span>
														)}
													</TableCell>
													<TableCell>
														<Badge variant={statusColors[implementation.status]}>
															{getStatusLabel(implementation.status)}
														</Badge>
													</TableCell>
													<TableCell>
														<div className="space-y-1">
															<Progress value={implementation.progress} className="w-20" />
															<span className="text-sm text-muted-foreground">{implementation.progress}%</span>
														</div>
													</TableCell>
													<TableCell>
														<div className="space-y-1">
															<div className="font-medium text-sm">
																{formatCurrency(implementation.spent)} / {formatCurrency(implementation.budget)}
															</div>
															<div className="text-xs text-muted-foreground">
																{getBudgetUtilization(implementation.spent, implementation.budget)}% utilized
															</div>
														</div>
													</TableCell>
													<TableCell>
														<Badge variant={priorityColors[implementation.priority]}>
															{getPriorityLabel(implementation.priority)}
														</Badge>
													</TableCell>
													<TableCell>
														<div className="flex items-center space-x-1">
															<Icon icon="solar:users-group-rounded-bold-duotone" className="h-4 w-4" />
															<span>{implementation.teamSize}</span>
														</div>
													</TableCell>
													<TableCell>
														<div className="text-sm">
															<div>Start: {implementation.startDate}</div>
															<div>End: {implementation.endDate}</div>
														</div>
													</TableCell>
													<TableCell>
														<div className="flex items-center space-x-1">
															<Button 
																variant="ghost" 
																size="sm"
																onClick={() => handleView(implementation)}
																title="View Details"
															>
																<Icon icon="solar:eye-bold-duotone" className="h-4 w-4" />
															</Button>
															<Button 
																variant="ghost" 
																size="sm"
																onClick={() => handleEdit(implementation)}
																title="Edit"
															>
																<Icon icon="solar:edit-bold-duotone" className="h-4 w-4" />
															</Button>
															<Button 
																variant="ghost" 
																size="sm"
																onClick={() => handleDeleteClick(implementation)}
																title="Delete"
															>
																<Icon icon="solar:trash-bin-trash-bold-duotone" className="h-4 w-4 text-destructive" />
															</Button>
														</div>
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
				</TabsContent>
			</Tabs>

			{/* Create Implementation Dialog */}
			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Create New Implementation Process</DialogTitle>
						<DialogDescription>
							Add a new implementation process to track project execution
						</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleSubmit} className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							{/* Title */}
							<div className="space-y-2">
								<Label htmlFor="title">Title <span className="text-destructive">*</span></Label>
								<Input
									id="title"
									value={formData.title}
									onChange={(e) => setFormData({ ...formData, title: e.target.value })}
									placeholder="Implementation title"
									required
								/>
							</div>

							{/* Client */}
							<div className="space-y-2">
								<Label htmlFor="client">Client <span className="text-destructive">*</span></Label>
								<Input
									id="client"
									value={formData.client}
									onChange={(e) => setFormData({ ...formData, client: e.target.value })}
									placeholder="Client name"
									required
								/>
							</div>

							{/* Project */}
							<div className="space-y-2">
								<Label htmlFor="projectId">Project (Optional)</Label>
								<Select
									value={formData.projectId?.toString() || "__none__"}
									onValueChange={(value) => setFormData({ ...formData, projectId: value && value !== "__none__" ? parseInt(value) : undefined })}
								>
									<SelectTrigger>
										<SelectValue placeholder="Select a project" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="__none__">None</SelectItem>
										{projects.map((project) => (
											<SelectItem key={project.dbId || project.id} value={(project.dbId || project.id).toString()}>
												{project.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Assigned To */}
							<div className="space-y-2">
								<Label htmlFor="assignedTo">Assigned To</Label>
								<Input
									id="assignedTo"
									value={formData.assignedTo || ""}
									onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
									placeholder="Person name"
								/>
							</div>

							{/* Start Date */}
							<div className="space-y-2">
								<Label htmlFor="startDate">Start Date <span className="text-destructive">*</span></Label>
								<Input
									id="startDate"
									type="date"
									value={formData.startDate}
									onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
									required
								/>
							</div>

							{/* End Date */}
							<div className="space-y-2">
								<Label htmlFor="endDate">End Date <span className="text-destructive">*</span></Label>
								<Input
									id="endDate"
									type="date"
									value={formData.endDate}
									onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
									required
								/>
							</div>

							{/* Status */}
							<div className="space-y-2">
								<Label htmlFor="status">Status</Label>
								<Select
									value={formData.status}
									onValueChange={(value: any) => setFormData({ ...formData, status: value })}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="planning">Planning</SelectItem>
										<SelectItem value="in_progress">In Progress</SelectItem>
										<SelectItem value="testing">Testing</SelectItem>
										<SelectItem value="deployment">Deployment</SelectItem>
										<SelectItem value="completed">Completed</SelectItem>
										<SelectItem value="on_hold">On Hold</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Priority */}
							<div className="space-y-2">
								<Label htmlFor="priority">Priority</Label>
								<Select
									value={formData.priority}
									onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="critical">Critical</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Progress */}
							<div className="space-y-2">
								<Label htmlFor="progress">Progress (%)</Label>
								<Input
									id="progress"
									type="number"
									min="0"
									max="100"
									value={formData.progress || 0}
									onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
								/>
							</div>

							{/* Team Size */}
							<div className="space-y-2">
								<Label htmlFor="teamSize">Team Size</Label>
								<Input
									id="teamSize"
									type="number"
									min="0"
									value={formData.teamSize || 0}
									onChange={(e) => setFormData({ ...formData, teamSize: parseInt(e.target.value) || 0 })}
								/>
							</div>

							{/* Budget */}
							<div className="space-y-2">
								<Label htmlFor="budget">Budget</Label>
								<Input
									id="budget"
									type="number"
									min="0"
									step="0.01"
									value={formData.budget || 0}
									onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })}
								/>
							</div>

							{/* Spent */}
							<div className="space-y-2">
								<Label htmlFor="spent">Spent</Label>
								<Input
									id="spent"
									type="number"
									min="0"
									step="0.01"
									value={formData.spent || 0}
									onChange={(e) => setFormData({ ...formData, spent: parseFloat(e.target.value) || 0 })}
								/>
							</div>
						</div>

						{/* Description */}
						<div className="space-y-2">
							<Label htmlFor="description">Description</Label>
							<Textarea
								id="description"
								value={formData.description || ""}
								onChange={(e) => setFormData({ ...formData, description: e.target.value })}
								placeholder="Implementation description..."
								rows={4}
							/>
						</div>

						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsDialogOpen(false);
									resetForm();
								}}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isLoading}>
								{isLoading ? (
									<>
										<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
										Creating...
									</>
								) : (
									<>
										<Icon icon="solar:add-circle-bold-duotone" className="mr-2 h-4 w-4" />
										Create Implementation
									</>
								)}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>

			{/* Edit Implementation Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Edit Implementation</DialogTitle>
						<DialogDescription>
							Update implementation details
						</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleUpdate} className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							{/* Title */}
							<div className="space-y-2">
								<Label htmlFor="edit-title">Title <span className="text-destructive">*</span></Label>
								<Input
									id="edit-title"
									value={formData.title}
									onChange={(e) => setFormData({ ...formData, title: e.target.value })}
									placeholder="Implementation title"
									required
								/>
							</div>

							{/* Client */}
							<div className="space-y-2">
								<Label htmlFor="edit-client">Client <span className="text-destructive">*</span></Label>
								<Input
									id="edit-client"
									value={formData.client}
									onChange={(e) => setFormData({ ...formData, client: e.target.value })}
									placeholder="Client name"
									required
								/>
							</div>

							{/* Project */}
							<div className="space-y-2">
								<Label htmlFor="edit-projectId">Project (Optional)</Label>
								<Select
									value={formData.projectId?.toString() || "__none__"}
									onValueChange={(value) => setFormData({ ...formData, projectId: value && value !== "__none__" ? parseInt(value) : undefined })}
								>
									<SelectTrigger>
										<SelectValue placeholder="Select a project" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="__none__">None</SelectItem>
										{projects.map((project) => (
											<SelectItem key={project.dbId || project.id} value={(project.dbId || project.id).toString()}>
												{project.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Assigned To */}
							<div className="space-y-2">
								<Label htmlFor="edit-assignedTo">Assigned To (comma-separated emails)</Label>
								<Input
									id="edit-assignedTo"
									value={formData.assignedTo || ""}
									onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
									placeholder="email1@example.com, email2@example.com"
								/>
							</div>

							{/* Start Date */}
							<div className="space-y-2">
								<Label htmlFor="edit-startDate">Start Date <span className="text-destructive">*</span></Label>
								<Input
									id="edit-startDate"
									type="date"
									value={formData.startDate}
									onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
									required
								/>
							</div>

							{/* End Date */}
							<div className="space-y-2">
								<Label htmlFor="edit-endDate">End Date <span className="text-destructive">*</span></Label>
								<Input
									id="edit-endDate"
									type="date"
									value={formData.endDate}
									onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
									required
								/>
							</div>

							{/* Status */}
							<div className="space-y-2">
								<Label htmlFor="edit-status">Status</Label>
								<Select
									value={formData.status}
									onValueChange={(value: any) => setFormData({ ...formData, status: value })}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="planning">Planning</SelectItem>
										<SelectItem value="in_progress">In Progress</SelectItem>
										<SelectItem value="testing">Testing</SelectItem>
										<SelectItem value="deployment">Deployment</SelectItem>
										<SelectItem value="completed">Completed</SelectItem>
										<SelectItem value="on_hold">On Hold</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Priority */}
							<div className="space-y-2">
								<Label htmlFor="edit-priority">Priority</Label>
								<Select
									value={formData.priority}
									onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="critical">Critical</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Progress */}
							<div className="space-y-2">
								<Label htmlFor="edit-progress">Progress (%)</Label>
								<Input
									id="edit-progress"
									type="number"
									min="0"
									max="100"
									value={formData.progress || 0}
									onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) || 0 })}
								/>
							</div>

							{/* Team Size */}
							<div className="space-y-2">
								<Label htmlFor="edit-teamSize">Team Size</Label>
								<Input
									id="edit-teamSize"
									type="number"
									min="0"
									value={formData.teamSize || 0}
									onChange={(e) => setFormData({ ...formData, teamSize: parseInt(e.target.value) || 0 })}
								/>
							</div>

							{/* Budget */}
							<div className="space-y-2">
								<Label htmlFor="edit-budget">Budget</Label>
								<Input
									id="edit-budget"
									type="number"
									min="0"
									step="0.01"
									value={formData.budget || 0}
									onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })}
								/>
							</div>

							{/* Spent */}
							<div className="space-y-2">
								<Label htmlFor="edit-spent">Spent</Label>
								<Input
									id="edit-spent"
									type="number"
									min="0"
									step="0.01"
									value={formData.spent || 0}
									onChange={(e) => setFormData({ ...formData, spent: parseFloat(e.target.value) || 0 })}
								/>
							</div>
						</div>

						{/* Description */}
						<div className="space-y-2">
							<Label htmlFor="edit-description">Description</Label>
							<Textarea
								id="edit-description"
								value={formData.description || ""}
								onChange={(e) => setFormData({ ...formData, description: e.target.value })}
								placeholder="Implementation description..."
								rows={4}
							/>
						</div>

						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsEditDialogOpen(false);
									setSelectedImplementation(null);
									resetForm();
								}}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isLoading}>
								{isLoading ? (
									<>
										<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
										Updating...
									</>
								) : (
									<>
										<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
										Update Implementation
									</>
								)}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>

			{/* Delete Confirmation Dialog */}
			<Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Are you sure?</DialogTitle>
						<DialogDescription>
							This will permanently delete the implementation "{implementationToDelete?.title}". This action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => {
								setIsDeleteDialogOpen(false);
								setImplementationToDelete(null);
							}}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={handleConfirmDelete}
							disabled={isLoading}
						>
							{isLoading ? (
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
		</div>
	);
}

import { useState, useEffect } from "react";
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

interface Implementation {
	id: string;
	title: string;
	client: string;
	startDate: string;
	endDate: string;
	status: "planning" | "in_progress" | "testing" | "deployment" | "completed" | "on_hold";
	progress: number;
	budget: number;
	spent: number;
	assignedTo: string;
	teamSize: number;
	priority: "low" | "medium" | "high" | "critical";
}

const mockImplementations: Implementation[] = [
	{
		id: "IMP-001",
		title: "Smart City Infrastructure Development",
		client: "Ministry of Urban Development",
		startDate: "2024-01-15",
		endDate: "2024-12-15",
		status: "in_progress",
		progress: 45,
		budget: 5000000,
		spent: 2250000,
		assignedTo: "John Smith",
		teamSize: 12,
		priority: "high",
	},
	{
		id: "IMP-002",
		title: "Renewable Energy Grid Integration",
		client: "National Energy Authority",
		startDate: "2024-02-01",
		endDate: "2024-10-01",
		status: "testing",
		progress: 75,
		budget: 3200000,
		spent: 2400000,
		assignedTo: "Sarah Johnson",
		teamSize: 8,
		priority: "critical",
	},
	{
		id: "IMP-003",
		title: "Digital Healthcare Platform",
		client: "Health Ministry",
		startDate: "2024-03-01",
		endDate: "2024-09-01",
		status: "planning",
		progress: 15,
		budget: 1800000,
		spent: 270000,
		assignedTo: "Mike Chen",
		teamSize: 6,
		priority: "medium",
	},
	{
		id: "IMP-004",
		title: "Transportation Management System",
		client: "Transport Department",
		startDate: "2023-11-01",
		endDate: "2024-05-01",
		status: "deployment",
		progress: 90,
		budget: 2500000,
		spent: 2250000,
		assignedTo: "Lisa Wang",
		teamSize: 10,
		priority: "high",
	},
	{
		id: "IMP-005",
		title: "Environmental Monitoring System",
		client: "Green Energy Corp",
		startDate: "2023-09-01",
		endDate: "2024-02-01",
		status: "completed",
		progress: 100,
		budget: 950000,
		spent: 950000,
		assignedTo: "David Lee",
		teamSize: 4,
		priority: "low",
	},
	{
		id: "IMP-006",
		title: "E-Learning Platform",
		client: "Education Ministry",
		startDate: "2024-01-01",
		endDate: "2024-08-01",
		status: "on_hold",
		progress: 30,
		budget: 1200000,
		spent: 360000,
		assignedTo: "Alex Brown",
		teamSize: 5,
		priority: "medium",
	},
];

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
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [selectedTab, setSelectedTab] = useState("all");
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [implementations, setImplementations] = useState<Implementation[]>([]);
	const [projects, setProjects] = useState<any[]>([]);
	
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

	// Load implementations and projects
	useEffect(() => {
		loadImplementations();
		loadProjects();
	}, []);

	const loadImplementations = async () => {
		try {
			setIsLoading(true);
			const response = await implementationService.getImplementations();
			if (response.success && response.data) {
				setImplementations(response.data);
			}
		} catch (error: any) {
			console.error("Error loading implementations:", error);
			toast.error(error.message || "Failed to load implementations");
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
			impl.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			impl.client.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesStatus = statusFilter === "all" || impl.status === statusFilter;
		return matchesSearch && matchesStatus;
	});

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

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Implementation</h1>
					<p className="text-muted-foreground">Track and manage project implementation progress</p>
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
							</div>

							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Client</TableHead>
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
											<TableCell colSpan={9} className="text-center py-8">
												<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin mx-auto" />
											</TableCell>
										</TableRow>
									) : filteredImplementations.length === 0 ? (
										<TableRow>
											<TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
												No implementations found
											</TableCell>
										</TableRow>
									) : (
										filteredImplementations.map((implementation) => (
											<TableRow key={implementation.id}>
												<TableCell>
													<div>
														<div className="font-medium">{implementation.title}</div>
														<div className="text-sm text-muted-foreground">{implementation.id}</div>
													</div>
												</TableCell>
												<TableCell>{implementation.client}</TableCell>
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
														<div className="font-medium">
															{formatCurrency(implementation.spent)} / {formatCurrency(implementation.budget)}
														</div>
														<div className="text-sm text-muted-foreground">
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
													<div className="flex items-center space-x-2">
														<Button variant="ghost" size="sm">
															<Icon icon="solar:eye-bold-duotone" className="h-4 w-4" />
														</Button>
														<Button variant="ghost" size="sm">
															<Icon icon="solar:edit-bold-duotone" className="h-4 w-4" />
														</Button>
														<Button variant="ghost" size="sm">
															<Icon icon="solar:chart-bold-duotone" className="h-4 w-4" />
														</Button>
													</div>
												</TableCell>
											</TableRow>
										))
									)}
								</TableBody>
							</Table>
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
		</div>
	);
}

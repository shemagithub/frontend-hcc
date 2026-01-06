import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState, useEffect } from "react";
import { Progress } from "@/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";
import { useStaffInfo } from "@/store/staffStore";
import projectService, { type Project } from "@/api/services/projectService";
import { toast } from "sonner";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function DepartmentProjectsPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const { formatCurrency } = useCurrencyFormat();
	const { departmentId, departmentName, hasDepartment } = useCurrentUserDepartment();
	const staff = useStaffInfo();
	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedClient, setSelectedClient] = useState("All Clients");
	const [selectedStatus, setSelectedStatus] = useState("All Statuses");
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/active')) return 'active';
		if (location.pathname.includes('/completed')) return 'completed';
		if (location.pathname.includes('/at-risk')) return 'at-risk';
		return 'all';
	});

	useEffect(() => {
		loadProjects();
	}, [departmentId, departmentName, location.key]);

	const loadProjects = async () => {
		try {
			setIsLoading(true);
			
			// Build query params with department filtering
			const params: any = { limit: 1000 };
			
			// Add department filtering if user has a department assigned
			if (hasDepartment && departmentId) {
				params.departmentId = departmentId;
			} else if (hasDepartment && departmentName) {
				params.department = departmentName;
			}
			
			const response = await projectService.getProjects(params);
			if (response.success && response.data) {
				const projectsData = Array.isArray(response.data) ? response.data : [];
				setProjects(projectsData);
			} else {
				setProjects([]);
			}
		} catch (error: any) {
			console.error("Error loading projects:", error);
			toast.error("Failed to load projects");
			setProjects([]);
		} finally {
			setIsLoading(false);
		}
	};

	// Get unique clients and statuses from projects
	const clients = ["All Clients", ...Array.from(new Set(projects.map(p => p.client).filter(Boolean)))];
	const statuses = ["All Statuses", ...Array.from(new Set(projects.map(p => p.status).filter(Boolean)))];

	const filteredProjects = projects.filter(p => {
		const matchesSearch = !searchTerm || 
			p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			p.client?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			p.id?.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesClient = selectedClient === "All Clients" || p.client === selectedClient;
		const matchesStatus = selectedStatus === "All Statuses" || p.status === selectedStatus;
		
		if (activeTab === 'active') {
			return matchesSearch && matchesClient && matchesStatus && 
				(p.status === 'ongoing' || p.status === 'planning' || p.status === 'near_completion');
		}
		if (activeTab === 'completed') {
			return matchesSearch && matchesClient && matchesStatus && p.status === 'completed';
		}
		if (activeTab === 'at-risk') {
			return matchesSearch && matchesClient && matchesStatus && 
				(p.status === 'overdue' || p.priority === 'critical' || p.priority === 'high');
		}
		return matchesSearch && matchesClient && matchesStatus;
	});

	const getStatusBadgeVariant = (status?: string) => {
		if (!status) return "secondary";
		const statusMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
			planning: "secondary",
			ongoing: "default",
			near_completion: "default",
			completed: "default",
			overdue: "destructive",
			on_hold: "outline",
			cancelled: "secondary",
		};
		return statusMap[status] || "secondary";
	};

	const getPriorityBadgeVariant = (priority?: string) => {
		if (!priority) return "secondary";
		const priorityMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
			low: "secondary",
			medium: "default",
			high: "outline",
			critical: "destructive",
		};
		return priorityMap[priority] || "secondary";
	};

	const formatDate = (dateString?: string) => {
		if (!dateString) return "N/A";
		try {
			return new Date(dateString).toLocaleDateString("en-US", {
				year: "numeric",
				month: "short",
				day: "numeric",
			});
		} catch {
			return dateString;
		}
	};

	// Calculate statistics
	const totalProjects = projects.length;
	const activeProjects = projects.filter(p => 
		p.status === 'ongoing' || p.status === 'planning' || p.status === 'near_completion'
	).length;
	const completedProjects = projects.filter(p => p.status === 'completed').length;
	const atRiskProjects = projects.filter(p => 
		p.status === 'overdue' || p.priority === 'critical' || p.priority === 'high'
	).length;
	const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
	const totalSpent = projects.reduce((sum, p) => sum + (p.spent || 0), 0);

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Department Projects</h1>
					<Text className="text-gray-600 mt-1">
						Manage and monitor all projects under {departmentName || 'your department'}
					</Text>
				</div>
				<Button onClick={() => navigate("/department-director/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Statistics Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Projects</CardTitle>
						<Icon icon="solar:folder-open-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{totalProjects}</div>
						<Text variant="body2" className="text-muted-foreground">
							All projects
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Projects</CardTitle>
						<Icon icon="solar:play-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">{activeProjects}</div>
						<Text variant="body2" className="text-muted-foreground">
							In progress
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Completed</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{completedProjects}</div>
						<Text variant="body2" className="text-muted-foreground">
							Finished
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">At Risk</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{atRiskProjects}</div>
						<Text variant="body2" className="text-muted-foreground">
							Requires attention
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Budget</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">{formatCurrency(totalBudget)}</div>
						<Text variant="body2" className="text-muted-foreground">
							{formatCurrency(totalSpent)} spent
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="pt-6">
					<div className="flex flex-col md:flex-row gap-4">
						<Input
							placeholder="Search projects..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="flex-1"
						/>
						<Select value={selectedClient} onValueChange={setSelectedClient}>
							<SelectTrigger className="w-[180px]">
								<SelectValue placeholder="Filter by Client" />
							</SelectTrigger>
							<SelectContent>
								{clients.map((client) => (
									<SelectItem key={client} value={client}>{client}</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={selectedStatus} onValueChange={setSelectedStatus}>
							<SelectTrigger className="w-[180px]">
								<SelectValue placeholder="Filter by Status" />
							</SelectTrigger>
							<SelectContent>
								{statuses.map((status) => (
									<SelectItem key={status} value={status}>
										{status === 'All Statuses' ? status : status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Projects</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="flex items-center justify-center py-12">
							<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
							<Text className="ml-3">Loading projects...</Text>
						</div>
					) : (
						<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
							<TabsList className="grid w-full grid-cols-4">
								<TabsTrigger value="all">All Projects ({totalProjects})</TabsTrigger>
								<TabsTrigger value="active">Active ({activeProjects})</TabsTrigger>
								<TabsTrigger value="completed">Completed ({completedProjects})</TabsTrigger>
								<TabsTrigger value="at-risk">At Risk ({atRiskProjects})</TabsTrigger>
							</TabsList>

							<TabsContent value={activeTab} className="mt-4">
								{filteredProjects.length === 0 ? (
									<div className="text-center py-12 text-muted-foreground">
										<Icon icon="solar:folder-open-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
										<Text>No projects found matching your criteria.</Text>
										{!hasDepartment && (
											<Text variant="body2" className="mt-2">
												You need to be assigned to a department to view projects.
											</Text>
										)}
									</div>
								) : (
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>Project ID</TableHead>
												<TableHead>Project Name</TableHead>
												<TableHead>Client</TableHead>
												<TableHead>Department</TableHead>
												<TableHead>Progress</TableHead>
												<TableHead>Status</TableHead>
												<TableHead>Priority</TableHead>
												<TableHead>Budget</TableHead>
												<TableHead>Start Date</TableHead>
												<TableHead>End Date</TableHead>
												<TableHead>Actions</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{filteredProjects.map((project) => (
												<TableRow key={project.id || project.dbId}>
													<TableCell className="font-medium">{project.id || `PRJ-${project.dbId}`}</TableCell>
													<TableCell className="font-medium">{project.name}</TableCell>
													<TableCell>{project.client}</TableCell>
													<TableCell>
														<Badge variant="outline">{project.department || "N/A"}</Badge>
													</TableCell>
													<TableCell>
														<div className="flex items-center gap-2">
															<Progress value={project.progress || 0} className="w-20 h-2" />
															<span className="text-sm">{project.progress || 0}%</span>
														</div>
													</TableCell>
													<TableCell>
														<Badge variant={getStatusBadgeVariant(project.status)}>
															{project.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || "N/A"}
														</Badge>
													</TableCell>
													<TableCell>
														<Badge variant={getPriorityBadgeVariant(project.priority)}>
															{project.priority?.replace(/\b\w/g, l => l.toUpperCase()) || "N/A"}
														</Badge>
													</TableCell>
													<TableCell>
														<div className="flex flex-col">
															<span className="font-medium">{formatCurrency(project.budget || 0)}</span>
															<span className="text-xs text-muted-foreground">
																Spent: {formatCurrency(project.spent || 0)}
															</span>
														</div>
													</TableCell>
													<TableCell>{formatDate(project.startDate)}</TableCell>
													<TableCell>{formatDate(project.endDate)}</TableCell>
													<TableCell>
														<div className="flex items-center gap-2">
															<Button 
																variant="ghost" 
																size="sm"
																onClick={() => navigate(`/department-director/projects/${project.id || project.dbId}`)}
																title="View Project"
															>
																<Icon icon="solar:eye-bold-duotone" size={16} />
															</Button>
															<Button 
																variant="ghost" 
																size="sm"
																onClick={() => navigate(`/department-director/projects/${project.id || project.dbId}?tab=edit`)}
																title="Edit Project"
															>
																<Icon icon="solar:pen-bold-duotone" size={16} />
															</Button>
														</div>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								)}
							</TabsContent>
						</Tabs>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

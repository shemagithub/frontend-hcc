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
import { useStaffInfo } from "@/store/staffStore";
import projectService, { type Project } from "@/api/services/projectService";
import { toast } from "sonner";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function TeamSkillsProjectsPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const { formatCurrency } = useCurrencyFormat();
	const staff = useStaffInfo();
	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedClient, setSelectedClient] = useState("All Clients");
	const [selectedStatus, setSelectedStatus] = useState("All Statuses");
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/active')) return 'active';
		if (location.pathname.includes('/design')) return 'design';
		if (location.pathname.includes('/in-progress')) return 'in-progress';
		return 'all';
	});

	useEffect(() => {
		loadProjects();
	}, [staff, location.key]);

	const loadProjects = async () => {
		try {
			setIsLoading(true);
			
			// Load projects assigned to this user
			// Backend will automatically filter by user email from authenticated user
			const params: any = { limit: 1000 };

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
		if (activeTab === 'design') {
			// Filter for design-related projects (you can customize this logic)
			return matchesSearch && matchesClient && matchesStatus && 
				(p.name?.toLowerCase().includes('design') || 
				 p.description?.toLowerCase().includes('design') ||
				 p.phase?.toLowerCase().includes('design'));
		}
		if (activeTab === 'in-progress') {
			return matchesSearch && matchesClient && matchesStatus && 
				(p.status === 'ongoing' || p.status === 'planning');
		}
		return matchesSearch && matchesClient && matchesStatus;
	});

	const getStatusBadgeVariant = (status?: string) => {
		if (!status) return "secondary";
		const statusMap: Record<string, "default" | "secondary" | "destructive" | "outline" | "success"> = {
			planning: "secondary",
			ongoing: "default",
			near_completion: "default",
			completed: "success",
			overdue: "destructive",
			on_hold: "outline",
			cancelled: "outline",
		};
		return statusMap[status] || "secondary";
	};

	const handleViewProject = (projectId: string) => {
		navigate(`/team-skills/projects/${projectId}`);
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">My Assigned Projects</h1>
					<Text className="text-gray-600 mt-1">
						Projects assigned to you for design and development work
					</Text>
				</div>
				<Button onClick={() => navigate("/team-skills/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="pt-6">
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<Input
							placeholder="Search projects..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
						<Select value={selectedClient} onValueChange={setSelectedClient}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by client" />
							</SelectTrigger>
							<SelectContent>
								{clients.map((client) => (
									<SelectItem key={client} value={client}>
										{client}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={selectedStatus} onValueChange={setSelectedStatus}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by status" />
							</SelectTrigger>
							<SelectContent>
								{statuses.map((status) => (
									<SelectItem key={status} value={status}>
										{status}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Projects Table */}
			<Card>
				<CardHeader>
					<Tabs value={activeTab} onValueChange={setActiveTab}>
						<TabsList>
							<TabsTrigger value="all">All Projects</TabsTrigger>
							<TabsTrigger value="active">Active</TabsTrigger>
							<TabsTrigger value="design">Design</TabsTrigger>
							<TabsTrigger value="in-progress">In Progress</TabsTrigger>
						</TabsList>
					</Tabs>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="text-center py-8 text-muted-foreground">Loading projects...</div>
					) : filteredProjects.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							<Icon icon="solar:folder-open-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
							<p>No projects found matching your filters.</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Project Name</TableHead>
									<TableHead>Client</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Progress</TableHead>
									<TableHead>Budget</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredProjects.map((project) => (
									<TableRow key={project.id}>
										<TableCell className="font-medium">{project.name || 'Unnamed Project'}</TableCell>
										<TableCell>{project.client || 'N/A'}</TableCell>
										<TableCell>
											<Badge variant={getStatusBadgeVariant(project.status)}>
												{project.status || 'Unknown'}
											</Badge>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={project.progress || 0} className="w-24" />
												<span className="text-sm text-muted-foreground">{project.progress || 0}%</span>
											</div>
										</TableCell>
										<TableCell>
											{project.budget ? formatCurrency(project.budget) : 'N/A'}
										</TableCell>
										<TableCell>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => handleViewProject(project.id || '')}
											>
												View Details
											</Button>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Progress } from "@/ui/progress";
import projectService, { type Project } from "@/api/services/projectService";
import { toast } from "sonner";

export default function EmployeeProjectsPage() {
	const navigate = useNavigate();
	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");

	useEffect(() => {
		loadProjects();
	}, []);

	const loadProjects = async () => {
		try {
			setIsLoading(true);
			const params: any = { limit: 100 };
			const response = await projectService.getProjects(params);
			if (response.success && response.data) {
				const projectsData = Array.isArray(response.data) ? response.data : [];
				setProjects(projectsData);
			}
		} catch (error: any) {
			console.error("Error loading projects:", error);
			toast.error("Failed to load projects");
			setProjects([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredProjects = projects.filter(project => {
		const matchesSearch = !searchTerm ||
			(project.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
			(project.client || '').toLowerCase().includes(searchTerm.toLowerCase());
		const matchesStatus = statusFilter === "all" || project.status === statusFilter;
		return matchesSearch && matchesStatus;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">My Projects</h1>
					<Text className="text-gray-600 mt-1">
						View all projects assigned to you
					</Text>
				</div>
				<Button onClick={() => navigate("/employee/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="pt-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Input
							placeholder="Search projects..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Statuses</SelectItem>
								<SelectItem value="ongoing">Ongoing</SelectItem>
								<SelectItem value="planning">Planning</SelectItem>
								<SelectItem value="completed">Completed</SelectItem>
								<SelectItem value="on_hold">On Hold</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Projects Table */}
			<Card>
				<CardHeader>
					<CardTitle>Assigned Projects ({filteredProjects.length})</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="text-center py-8 text-muted-foreground">Loading projects...</div>
					) : filteredProjects.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							<Icon icon="solar:folder-open-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
							<p>No projects assigned to you.</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Project Name</TableHead>
									<TableHead>Client</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Progress</TableHead>
									<TableHead>My Role</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredProjects.map((project) => (
									<TableRow key={project.id}>
										<TableCell className="font-medium">{project.name || 'Unnamed Project'}</TableCell>
										<TableCell>{project.client || 'N/A'}</TableCell>
										<TableCell>
											<Badge variant={
												project.status === 'completed' ? 'success' :
												project.status === 'ongoing' ? 'default' :
												project.status === 'on_hold' ? 'secondary' : 'warning'
											}>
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
											<Badge variant="secondary">Team Member</Badge>
										</TableCell>
										<TableCell>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => navigate(`/employee/projects/${project.id || project.dbId}`)}
											>
												<Icon icon="solar:eye-bold-duotone" className="h-4 w-4 mr-1" />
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

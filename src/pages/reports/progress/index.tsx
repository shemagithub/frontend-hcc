import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Progress } from "@/ui/progress";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import projectService, { type Project } from "@/api/services/projectService";
import reportService from "@/api/services/reportService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { format } from "date-fns";

// Map backend statuses to UI statuses
const statusMap: Record<string, string> = {
	ongoing: "On Track",
	planning: "Planning",
	near_completion: "Near Completion",
	completed: "Completed",
	overdue: "Delayed",
	on_hold: "On Hold",
	cancelled: "Cancelled",
};

const getStatusColor = (status: string) => {
	const displayStatus = statusMap[status] || status;
	switch (displayStatus) {
		case "On Track":
		case "Near Completion":
			return "bg-green-100 text-green-800";
		case "Delayed":
		case "Overdue":
			return "bg-yellow-100 text-yellow-800";
		case "Completed":
			return "bg-blue-100 text-blue-800";
		case "On Hold":
		case "Planning":
			return "bg-gray-100 text-gray-800";
		case "Cancelled":
			return "bg-red-100 text-red-800";
		default:
			return "bg-gray-100 text-gray-800";
	}
};

export default function ProjectProgressReports() {
	const { formatCurrency } = useCurrencyFormat();
	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");
	const [managerFilter, setManagerFilter] = useState("all");
	const [clientFilter, setClientFilter] = useState("all");
	const [showDetailedReport, setShowDetailedReport] = useState<string | null>(null);
	const [showGanttChart, setShowGanttChart] = useState(false);

	useEffect(() => {
		loadProjects();
	}, []);

	const loadProjects = async () => {
		try {
			setIsLoading(true);
			const response = await projectService.getProjects({ limit: 1000 });
			if (response.success && Array.isArray(response.data)) {
				setProjects(response.data);
			} else {
				setProjects([]);
				toast.error("Failed to load projects");
			}
		} catch (error: any) {
			console.error("Error loading projects:", error);
			toast.error(error.message || "Failed to load projects");
			setProjects([]);
		} finally {
			setIsLoading(false);
		}
	};

	// Get unique managers and clients for filters
	const uniqueManagers = useMemo(() => {
		const managers = new Set(projects.map((p) => p.manager).filter(Boolean));
		return Array.from(managers).sort();
	}, [projects]);

	const uniqueClients = useMemo(() => {
		const clients = new Set(projects.map((p) => p.client).filter(Boolean));
		return Array.from(clients).sort();
	}, [projects]);

	// Filter projects
	const filteredProjects = useMemo(() => {
		return projects.filter((project) => {
			const matchesSearch =
				!searchTerm ||
				project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				project.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
				project.manager.toLowerCase().includes(searchTerm.toLowerCase());

			const matchesStatus = statusFilter === "all" || project.status === statusFilter;
			const matchesManager = managerFilter === "all" || project.manager === managerFilter;
			const matchesClient = clientFilter === "all" || project.client === clientFilter;

			return matchesSearch && matchesStatus && matchesManager && matchesClient;
		});
	}, [projects, searchTerm, statusFilter, managerFilter, clientFilter]);

	// Calculate statistics
	const stats = useMemo(() => {
		const total = filteredProjects.length;
		const onTrack = filteredProjects.filter((p) => p.status === "ongoing" || p.status === "near_completion").length;
		const delayed = filteredProjects.filter((p) => p.status === "overdue").length;
		const atRisk = filteredProjects.filter((p) => p.status === "on_hold").length;
		const avgCompletion =
			total > 0 ? Math.round(filteredProjects.reduce((sum, p) => sum + (p.progress || 0), 0) / total) : 0;

		return { total, onTrack, delayed, atRisk, avgCompletion };
	}, [filteredProjects]);

	const selectedProject = showDetailedReport ? projects.find((p) => p.id === showDetailedReport) : null;

	const handleExport = async (format: 'pdf' | 'excel' = 'excel') => {
		try {
			toast.info(`Generating ${format.toUpperCase()} report...`);
			const blob = await reportService.exportProjectProgressReport(format);
			
			// Create download link
			const url = window.URL.createObjectURL(blob);
			const link = window.document.createElement('a');
			link.href = url;
			link.download = `project-progress-report-${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
			window.document.body.appendChild(link);
			link.click();
			window.document.body.removeChild(link);
			window.URL.revokeObjectURL(url);
			
			toast.success(`Report exported successfully as ${format.toUpperCase()}`);
		} catch (error: any) {
			console.error("Error exporting report:", error);
			toast.error(error.message || "Failed to export report");
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Project Progress Reports
					</Title>
					<Text className="text-muted-foreground">Monitor project performance, milestones, and team productivity</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowGanttChart(true)} className="flex items-center gap-2">
						<Icon icon="solar:chart-square-bold-duotone" size={20} />
						Gantt Chart
					</Button>
					<Button onClick={() => handleExport('excel')} variant="outline" className="flex items-center gap-2">
						<Icon icon="solar:file-excel-bold-duotone" size={20} />
						Export Excel
					</Button>
					<Button onClick={() => handleExport('pdf')} className="flex items-center gap-2">
						<Icon icon="solar:file-text-bold-duotone" size={20} />
						Export PDF
					</Button>
				</div>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:folder-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{stats.total}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Projects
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
								<Text className="text-2xl font-bold">{stats.onTrack}</Text>
								<Text variant="body2" className="text-muted-foreground">
									On Track
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:clock-circle-bold-duotone" size={24} className="text-yellow-500" />
							<div>
								<Text className="text-2xl font-bold">{stats.delayed}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Delayed
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:chart-bold-duotone" size={24} className="text-purple-500" />
							<div>
								<Text className="text-2xl font-bold">{stats.avgCompletion}%</Text>
								<Text variant="body2" className="text-muted-foreground">
									Avg Completion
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
								placeholder="Search by project name, client, or manager..."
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
								<SelectItem value="all">All Status</SelectItem>
								<SelectItem value="ongoing">On Track</SelectItem>
								<SelectItem value="planning">Planning</SelectItem>
								<SelectItem value="near_completion">Near Completion</SelectItem>
								<SelectItem value="completed">Completed</SelectItem>
								<SelectItem value="overdue">Delayed</SelectItem>
								<SelectItem value="on_hold">On Hold</SelectItem>
							</SelectContent>
						</Select>
						<Select value={managerFilter} onValueChange={setManagerFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Manager" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Managers</SelectItem>
								{uniqueManagers.map((manager) => (
									<SelectItem key={manager} value={manager}>
										{manager}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={clientFilter} onValueChange={setClientFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Client" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Clients</SelectItem>
								{uniqueClients.map((client) => (
									<SelectItem key={client} value={client}>
										{client}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Progress Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-bold-duotone" size={20} />
						Project Performance ({filteredProjects.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Project</TableHead>
									<TableHead>Client & Manager</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Progress</TableHead>
									<TableHead>Budget</TableHead>
									<TableHead>Team Size</TableHead>
									<TableHead>Priority</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell colSpan={8} className="text-center py-8">
											Loading projects...
										</TableCell>
									</TableRow>
								) : filteredProjects.length === 0 ? (
									<TableRow>
										<TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
											No projects found
										</TableCell>
									</TableRow>
								) : (
									filteredProjects.map((project) => {
										const progress = project.progress || 0;
										const budgetUsed = project.budget > 0 ? (project.spent / project.budget) * 100 : 0;
										return (
											<TableRow key={project.id}>
												<TableCell>
													<div>
														<Text className="font-semibold">{project.name}</Text>
														<Text variant="body2" className="text-muted-foreground">
															{project.startDate && format(new Date(project.startDate), "MMM d, yyyy")} -{" "}
															{project.endDate && format(new Date(project.endDate), "MMM d, yyyy")}
														</Text>
													</div>
												</TableCell>
												<TableCell>
													<div>
														<Text className="font-medium">{project.client}</Text>
														<Text variant="body2" className="text-muted-foreground">
															{project.manager}
														</Text>
													</div>
												</TableCell>
												<TableCell>
													<Badge className={getStatusColor(project.status)}>
														{statusMap[project.status] || project.status}
													</Badge>
												</TableCell>
												<TableCell>
													<div className="space-y-1">
														<Text className="text-sm font-medium">{progress}%</Text>
														<Progress value={progress} className="w-20" />
													</div>
												</TableCell>
												<TableCell>
													<div className="space-y-1">
														<Text className="text-sm font-medium">{formatCurrency(project.spent || 0)}</Text>
														<Text variant="body2" className="text-muted-foreground text-xs">
															of {formatCurrency(project.budget || 0)}
														</Text>
														<Progress value={budgetUsed} className="w-20 h-1" />
													</div>
												</TableCell>
												<TableCell>
													<div className="text-center">
														<Text className="font-medium">{project.teamSize || 0}</Text>
														<Text variant="body2" className="text-muted-foreground text-xs">
															members
														</Text>
													</div>
												</TableCell>
												<TableCell>
													<Badge
														className={
															project.priority === "critical"
																? "bg-red-100 text-red-800"
																: project.priority === "high"
																? "bg-orange-100 text-orange-800"
																: project.priority === "medium"
																? "bg-yellow-100 text-yellow-800"
																: "bg-gray-100 text-gray-800"
														}
													>
														{project.priority || "low"}
													</Badge>
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														<Button
															variant="ghost"
															size="sm"
															title="View Details"
															onClick={() => setShowDetailedReport(project.id)}
														>
															<Icon icon="solar:eye-bold-duotone" size={16} />
														</Button>
														<Button variant="ghost" size="sm" title="View Gantt" onClick={() => setShowGanttChart(true)}>
															<Icon icon="solar:chart-square-bold-duotone" size={16} />
														</Button>
														<Button variant="ghost" size="sm" title="Export Report" onClick={handleExport}>
															<Icon icon="solar:download-bold-duotone" size={16} />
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

			{/* Detailed Report Modal */}
			{showDetailedReport && selectedProject && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Project Progress Details: {selectedProject.name}
								<Button variant="ghost" size="sm" onClick={() => setShowDetailedReport(null)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-6">
								{/* Project Overview */}
								<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Overall Progress</Text>
											<Text className="text-2xl font-bold">{selectedProject.progress || 0}%</Text>
											<Progress value={selectedProject.progress || 0} className="mt-2" />
										</CardContent>
									</Card>
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Budget Used</Text>
											<Text className="text-2xl font-bold">{formatCurrency(selectedProject.spent || 0)}</Text>
											<Text className="text-sm text-muted-foreground">
												of {formatCurrency(selectedProject.budget || 0)}
											</Text>
											<Progress
												value={selectedProject.budget > 0 ? ((selectedProject.spent || 0) / selectedProject.budget) * 100 : 0}
												className="mt-2"
											/>
										</CardContent>
									</Card>
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Team Members</Text>
											<Text className="text-2xl font-bold">{selectedProject.teamSize || 0}</Text>
											<Text className="text-sm text-muted-foreground">Active team</Text>
										</CardContent>
									</Card>
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Status</Text>
											<Badge className={getStatusColor(selectedProject.status)}>
												{statusMap[selectedProject.status] || selectedProject.status}
											</Badge>
											<Text className="text-sm text-muted-foreground mt-2">
												Priority: {selectedProject.priority || "low"}
											</Text>
										</CardContent>
									</Card>
								</div>

								{/* Project Details */}
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<Card>
										<CardHeader>
											<CardTitle className="text-lg">Project Information</CardTitle>
										</CardHeader>
										<CardContent className="space-y-2">
											<div>
												<Text variant="body2" className="text-muted-foreground">
													Client
												</Text>
												<Text className="font-medium">{selectedProject.client}</Text>
											</div>
											<div>
												<Text variant="body2" className="text-muted-foreground">
													Manager
												</Text>
												<Text className="font-medium">{selectedProject.manager}</Text>
											</div>
											<div>
												<Text variant="body2" className="text-muted-foreground">
													Start Date
												</Text>
												<Text className="font-medium">
													{selectedProject.startDate && format(new Date(selectedProject.startDate), "PPP")}
												</Text>
											</div>
											<div>
												<Text variant="body2" className="text-muted-foreground">
													End Date
												</Text>
												<Text className="font-medium">
													{selectedProject.endDate && format(new Date(selectedProject.endDate), "PPP")}
												</Text>
											</div>
											{selectedProject.location && (
												<div>
													<Text variant="body2" className="text-muted-foreground">
														Location
													</Text>
													<Text className="font-medium">{selectedProject.location}</Text>
												</div>
											)}
										</CardContent>
									</Card>
									<Card>
										<CardHeader>
											<CardTitle className="text-lg">Financial Summary</CardTitle>
										</CardHeader>
										<CardContent className="space-y-2">
											<div>
												<Text variant="body2" className="text-muted-foreground">
													Budget
												</Text>
												<Text className="font-medium">{formatCurrency(selectedProject.budget || 0)}</Text>
											</div>
											<div>
												<Text variant="body2" className="text-muted-foreground">
													Spent
												</Text>
												<Text className="font-medium">{formatCurrency(selectedProject.spent || 0)}</Text>
											</div>
											<div>
												<Text variant="body2" className="text-muted-foreground">
													Remaining
												</Text>
												<Text className="font-medium">
													{formatCurrency((selectedProject.budget || 0) - (selectedProject.spent || 0))}
												</Text>
											</div>
											<div>
												<Text variant="body2" className="text-muted-foreground">
													Budget Utilization
												</Text>
												<Progress
													value={selectedProject.budget > 0 ? ((selectedProject.spent || 0) / selectedProject.budget) * 100 : 0}
													className="mt-1"
												/>
											</div>
										</CardContent>
									</Card>
								</div>

								{selectedProject.description && (
									<Card>
										<CardHeader>
											<CardTitle className="text-lg">Description</CardTitle>
										</CardHeader>
										<CardContent>
											<Text>{selectedProject.description}</Text>
										</CardContent>
									</Card>
								)}

								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowDetailedReport(null)}>
										Close
									</Button>
									<Button onClick={() => handleExport('excel')} variant="outline">Export Excel</Button>
									<Button onClick={() => handleExport('pdf')}>Export PDF</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Gantt Chart Modal */}
			{showGanttChart && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-6xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Project Gantt Chart
								<Button variant="ghost" size="sm" onClick={() => setShowGanttChart(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
								<div className="text-center">
									<Icon icon="solar:chart-square-bold-duotone" size={64} className="text-gray-400 mx-auto mb-4" />
									<Text className="text-lg font-medium text-gray-600">Interactive Gantt Chart</Text>
									<Text className="text-muted-foreground">
										Timeline visualization with task dependencies would be displayed here
									</Text>
								</div>
							</div>
							<div className="mt-4 flex justify-end gap-2">
								<Button variant="outline" onClick={() => setShowGanttChart(false)}>
									Close
								</Button>
								<Button onClick={handleExport}>Export Chart</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

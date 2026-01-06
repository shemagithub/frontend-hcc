import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState, useEffect, useMemo } from "react";
import { Progress } from "@/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";
import projectService, { type Project } from "@/api/services/projectService";
import deliverableService, { type Deliverable } from "@/api/services/deliverableService";
import { toast } from "sonner";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

interface QualityMetric {
	projectId: string | number;
	projectName: string;
	deliverables: number;
	approved: number;
	pending: number;
	rejected: number;
	qualityScore: number;
}

export default function ProjectPerformancePage() {
	const navigate = useNavigate();
	const location = useLocation();
	const { formatCurrency } = useCurrencyFormat();
	const { departmentId, departmentName, hasDepartment } = useCurrentUserDepartment();
	const [projects, setProjects] = useState<Project[]>([]);
	const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/timelines')) return 'timelines';
		if (location.pathname.includes('/quality')) return 'quality';
		return 'overview';
	});

	useEffect(() => {
		loadPerformanceData();
	}, [departmentId, departmentName]);

	const loadPerformanceData = async () => {
		try {
			setIsLoading(true);
			
			// Load projects filtered by department
			const projectParams: any = { limit: 1000 };
			if (hasDepartment && departmentId) {
				projectParams.departmentId = departmentId;
			} else if (hasDepartment && departmentName) {
				projectParams.department = departmentName;
			}

			const projectsResponse = await projectService.getProjects(projectParams);
			if (projectsResponse.success && projectsResponse.data) {
				const projectsData = Array.isArray(projectsResponse.data) ? projectsResponse.data : [];
				setProjects(projectsData);
			}

			// Load deliverables filtered by department
			const deliverableParams: any = { limit: 1000 };
			if (hasDepartment && departmentId) {
				deliverableParams.departmentId = departmentId;
			} else if (hasDepartment && departmentName) {
				deliverableParams.departmentName = departmentName;
			}

			const deliverablesResponse = await deliverableService.getDeliverables(deliverableParams);
			if (deliverablesResponse.success && deliverablesResponse.data) {
				const deliverablesData = Array.isArray(deliverablesResponse.data) ? deliverablesResponse.data : [];
				setDeliverables(deliverablesData);
			}
		} catch (error: any) {
			console.error("Error loading performance data:", error);
			toast.error("Failed to load performance data");
		} finally {
			setIsLoading(false);
		}
	};

	// Calculate performance metrics
	const performanceMetrics = useMemo(() => {
		const totalProjects = projects.length;
		const onTrackProjects = projects.filter(p => 
			p.status === 'ongoing' || p.status === 'near_completion' || p.status === 'planning'
		).length;
		const averageCompletion = totalProjects > 0
			? Math.round(projects.reduce((sum, p) => sum + (p.progress || 0), 0) / totalProjects)
			: 0;
		const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
		const totalSpent = projects.reduce((sum, p) => sum + (p.spent || 0), 0);
		const budgetUtilization = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
		const atRiskProjects = projects.filter(p => 
			p.status === 'overdue' || p.priority === 'critical' || p.priority === 'high'
		).length;

		return {
			totalProjects,
			onTrackProjects,
			averageCompletion,
			budgetUtilization,
			totalSpent,
			atRiskProjects,
		};
	}, [projects]);

	// Calculate quality metrics per project
	const qualityMetrics = useMemo(() => {
		const metricsMap = new Map<string | number, QualityMetric>();

		// Initialize metrics for each project
		projects.forEach(project => {
			const projectId = project.id || project.dbId;
			if (projectId) {
				metricsMap.set(projectId, {
					projectId,
					projectName: project.name || "Unknown Project",
					deliverables: 0,
					approved: 0,
					pending: 0,
					rejected: 0,
					qualityScore: 0,
				});
			}
		});

		// Calculate metrics from deliverables
		deliverables.forEach(deliverable => {
			const projectId = deliverable.projectId;
			if (projectId && metricsMap.has(projectId)) {
				const metric = metricsMap.get(projectId)!;
				metric.deliverables += 1;
				
				if (deliverable.status === 'approved') {
					metric.approved += 1;
				} else if (deliverable.status === 'pending_review' || deliverable.status === 'under_review') {
					metric.pending += 1;
				} else if (deliverable.status === 'rejected') {
					metric.rejected += 1;
				}
			}
		});

		// Calculate quality scores
		metricsMap.forEach(metric => {
			if (metric.deliverables > 0) {
				// Quality score = (approved / total) * 100, with penalty for rejected
				const approvedRatio = metric.approved / metric.deliverables;
				const rejectedPenalty = (metric.rejected / metric.deliverables) * 0.5; // 50% penalty for rejected
				metric.qualityScore = Math.round((approvedRatio * 100) - (rejectedPenalty * 100));
				metric.qualityScore = Math.max(0, Math.min(100, metric.qualityScore)); // Clamp between 0-100
			} else {
				metric.qualityScore = 0; // No deliverables = 0 score
			}
		});

		return Array.from(metricsMap.values());
	}, [projects, deliverables]);

	// Calculate timeline status for each project
	const getTimelineStatus = (project: Project): { status: string; variant: "default" | "destructive" | "secondary" } => {
		if (!project.startDate || !project.endDate) {
			return { status: "No dates set", variant: "secondary" };
		}

		const today = new Date();
		const startDate = new Date(project.startDate);
		const endDate = new Date(project.endDate);
		const progress = project.progress || 0;

		// Calculate expected progress based on time elapsed
		const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
		const daysElapsed = Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
		const expectedProgress = totalDays > 0 ? Math.round((daysElapsed / totalDays) * 100) : 0;

		// Check if project is overdue
		if (today > endDate && progress < 100) {
			const daysOverdue = Math.ceil((today.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24));
			return { 
				status: `${daysOverdue} day${daysOverdue !== 1 ? 's' : ''} overdue`, 
				variant: "destructive" 
			};
		}

		// Check if behind schedule
		if (progress < expectedProgress - 10) {
			const daysBehind = Math.ceil(((expectedProgress - progress) / 100) * totalDays);
			if (daysBehind >= 30) {
				return { status: `${Math.round(daysBehind / 30)} month${Math.round(daysBehind / 30) !== 1 ? 's' : ''} behind`, variant: "destructive" };
			} else if (daysBehind >= 7) {
				return { status: `${Math.round(daysBehind / 7)} week${Math.round(daysBehind / 7) !== 1 ? 's' : ''} behind`, variant: "destructive" };
			} else {
				return { status: `${daysBehind} day${daysBehind !== 1 ? 's' : ''} behind`, variant: "destructive" };
			}
		}

		// On schedule or ahead
		if (progress >= expectedProgress) {
			return { status: "On Schedule", variant: "default" };
		}

		return { status: "On Schedule", variant: "default" };
	};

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
		if (!priority) return "default";
		const priorityMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
			low: "default",
			medium: "default",
			high: "secondary",
			critical: "destructive",
		};
		return priorityMap[priority] || "default";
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

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Performance</h1>
					<Text className="text-gray-600 mt-1">
						Monitor project timelines, quality metrics, and performance indicators
					</Text>
				</div>
				<Button onClick={() => navigate("/department-director/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
				<TabsList className="grid w-full grid-cols-3">
					<TabsTrigger value="overview">Performance Overview</TabsTrigger>
					<TabsTrigger value="timelines">Timeline Status</TabsTrigger>
					<TabsTrigger value="quality">Quality Metrics</TabsTrigger>
				</TabsList>

				<TabsContent value="overview" className="space-y-6">
					{isLoading ? (
						<div className="flex items-center justify-center py-12">
							<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
							<Text className="ml-3">Loading performance data...</Text>
						</div>
					) : (
						<>
							{/* Performance Summary Cards */}
							<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
								<Card>
									<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
										<CardTitle className="text-sm font-medium">On Track Projects</CardTitle>
										<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold text-green-600">
											{performanceMetrics.onTrackProjects}
										</div>
										<Text variant="body2" className="text-muted-foreground">
											of {performanceMetrics.totalProjects} total
										</Text>
									</CardContent>
								</Card>

								<Card>
									<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
										<CardTitle className="text-sm font-medium">Average Completion</CardTitle>
										<Icon icon="solar:chart-2-bold-duotone" size={20} className="text-blue-600" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold text-blue-600">
											{performanceMetrics.averageCompletion}%
										</div>
										<Text variant="body2" className="text-muted-foreground">
											Across all projects
										</Text>
									</CardContent>
								</Card>

								<Card>
									<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
										<CardTitle className="text-sm font-medium">Budget Utilization</CardTitle>
										<Icon icon="solar:dollar-bold-duotone" size={20} className="text-purple-600" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold text-purple-600">
											{performanceMetrics.budgetUtilization}%
										</div>
										<Text variant="body2" className="text-muted-foreground">
											{formatCurrency(performanceMetrics.totalSpent)} used
										</Text>
									</CardContent>
								</Card>

								<Card>
									<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
										<CardTitle className="text-sm font-medium">At Risk Projects</CardTitle>
										<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
									</CardHeader>
									<CardContent>
										<div className="text-2xl font-bold text-red-600">
											{performanceMetrics.atRiskProjects}
										</div>
										<Text variant="body2" className="text-muted-foreground">
											Requires attention
										</Text>
									</CardContent>
								</Card>
							</div>

							{/* Project Performance Table */}
							<Card>
								<CardHeader>
									<CardTitle>Project Performance Summary</CardTitle>
								</CardHeader>
								<CardContent>
									{projects.length === 0 ? (
										<div className="text-center py-12 text-muted-foreground">
											<Icon icon="solar:chart-square-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
											<Text>No projects found for performance analysis.</Text>
											{!hasDepartment && (
												<Text variant="body2" className="mt-2">
													You need to be assigned to a department to view project performance.
												</Text>
											)}
										</div>
									) : (
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>Project</TableHead>
													<TableHead>Client</TableHead>
													<TableHead>Department</TableHead>
													<TableHead>Completion</TableHead>
													<TableHead>Status</TableHead>
													<TableHead>Priority</TableHead>
													<TableHead>Budget</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{projects.map((project) => (
													<TableRow key={project.id || project.dbId}>
														<TableCell className="font-medium">{project.name}</TableCell>
														<TableCell>{project.client}</TableCell>
														<TableCell>
															<Badge variant="outline">{project.department || "N/A"}</Badge>
														</TableCell>
														<TableCell>
															<div className="flex items-center gap-2">
																<Progress value={project.progress || 0} className="w-20 h-2" />
																<span>{project.progress || 0}%</span>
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
															{formatCurrency(project.spent || 0)} / {formatCurrency(project.budget || 0)}
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									)}
								</CardContent>
							</Card>
						</>
					)}
				</TabsContent>

				<TabsContent value="timelines" className="space-y-6">
					{isLoading ? (
						<div className="flex items-center justify-center py-12">
							<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
							<Text className="ml-3">Loading timeline data...</Text>
						</div>
					) : projects.length === 0 ? (
						<Card>
							<CardContent className="pt-6">
								<div className="text-center py-12 text-muted-foreground">
									<Icon icon="solar:calendar-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
									<Text>No projects found for timeline analysis.</Text>
								</div>
							</CardContent>
						</Card>
					) : (
						<Card>
							<CardHeader>
								<CardTitle>Project Timeline Status</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									{projects.map((project) => {
										const timelineStatus = getTimelineStatus(project);
										return (
											<div key={project.id || project.dbId} className="p-4 rounded-lg border">
												<div className="flex items-start justify-between mb-3">
													<div className="flex-1">
														<Text className="font-semibold text-lg">{project.name}</Text>
														<Text variant="body2" className="text-muted-foreground">
															Client: {project.client} • Department: {project.department || "N/A"}
														</Text>
													</div>
													<Badge variant={timelineStatus.variant}>
														{timelineStatus.status}
													</Badge>
												</div>
												<div className="grid grid-cols-2 gap-4 mb-3">
													<div>
														<Text variant="body2" className="text-muted-foreground">Start Date</Text>
														<Text className="font-medium">{formatDate(project.startDate)}</Text>
													</div>
													<div>
														<Text variant="body2" className="text-muted-foreground">End Date</Text>
														<Text className="font-medium">{formatDate(project.endDate)}</Text>
													</div>
												</div>
												<Progress value={project.progress || 0} className="h-2" />
												<Text variant="body2" className="text-muted-foreground mt-2">
													{project.progress || 0}% completed
												</Text>
											</div>
										);
									})}
								</div>
							</CardContent>
						</Card>
					)}
				</TabsContent>

				<TabsContent value="quality" className="space-y-6">
					{isLoading ? (
						<div className="flex items-center justify-center py-12">
							<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
							<Text className="ml-3">Loading quality metrics...</Text>
						</div>
					) : qualityMetrics.length === 0 ? (
						<Card>
							<CardContent className="pt-6">
								<div className="text-center py-12 text-muted-foreground">
									<Icon icon="solar:medal-ribbons-star-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
									<Text>No quality metrics available.</Text>
									<Text variant="body2" className="mt-2">
										Quality metrics are calculated based on deliverables. Create projects and deliverables to see quality scores.
									</Text>
								</div>
							</CardContent>
						</Card>
					) : (
						<Card>
							<CardHeader>
								<CardTitle>Quality Metrics by Project</CardTitle>
							</CardHeader>
							<CardContent>
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Project</TableHead>
											<TableHead>Deliverables</TableHead>
											<TableHead>Approved</TableHead>
											<TableHead>Pending</TableHead>
											<TableHead>Rejected</TableHead>
											<TableHead>Quality Score</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{qualityMetrics.map((metric) => (
											<TableRow key={metric.projectId}>
												<TableCell className="font-medium">{metric.projectName}</TableCell>
												<TableCell>{metric.deliverables}</TableCell>
												<TableCell>
													<Badge variant="default">{metric.approved}</Badge>
												</TableCell>
												<TableCell>
													<Badge variant="secondary">{metric.pending}</Badge>
												</TableCell>
												<TableCell>
													<Badge variant={metric.rejected > 0 ? "destructive" : "default"}>{metric.rejected}</Badge>
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														<div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
															<div 
																className={`h-full transition-all ${
																	metric.qualityScore >= 90 ? "bg-green-500" :
																	metric.qualityScore >= 70 ? "bg-yellow-500" :
																	"bg-red-500"
																}`}
																style={{ width: `${metric.qualityScore}%` }}
															/>
														</div>
														<span className={`font-medium ${
															metric.qualityScore >= 90 ? "text-green-600" :
															metric.qualityScore >= 70 ? "text-yellow-600" :
															"text-red-600"
														}`}>
															{metric.qualityScore}%
														</span>
													</div>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</CardContent>
						</Card>
					)}
				</TabsContent>
			</Tabs>
		</div>
	);
}


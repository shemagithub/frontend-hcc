import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Progress } from "@/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { toast } from "sonner";
import projectService, { type Project } from "@/api/services/projectService";
import taskService, { type Task } from "@/api/services/taskService";
import deliverableService, { type Deliverable } from "@/api/services/deliverableService";
import expenseService from "@/api/services/expenseService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";

const IMPLEMENTATION_PHASES: Record<string, { label: string; icon: string; description: string }> = {
	initiation: {
		label: "1. Project Initiation",
		icon: "solar:document-add-bold-duotone",
		description: "Project initiation phase includes project charter, stakeholder identification, and initial planning."
	},
	planning: {
		label: "2. Project Planning",
		icon: "solar:calendar-mark-bold-duotone",
		description: "Detailed project planning including scope definition, schedule development, resource allocation, and risk assessment."
	},
	execution: {
		label: "3. Project Execution",
		icon: "solar:rocket-2-bold-duotone",
		description: "Project execution phase where the actual work is performed, deliverables are produced, and project activities are executed."
	},
	monitoring: {
		label: "4. Monitoring & Control",
		icon: "solar:chart-2-bold-duotone",
		description: "Monitoring project performance, tracking progress, managing changes, and ensuring quality standards are met."
	},
	review: {
		label: "5. Client Review & Approval",
		icon: "solar:eye-bold-duotone",
		description: "Client review phase where deliverables are submitted for approval, feedback is collected, and changes are incorporated."
	},
	closure: {
		label: "6. Project Closure",
		icon: "solar:check-circle-bold-duotone",
		description: "Project closure phase including final deliverables, lessons learned, resource release, and formal project closure."
	},
};

export default function TimelinePhaseViewPage() {
	const { id, phase } = useParams<{ id: string; phase: string }>();
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const { departmentId, departmentName } = useCurrentUserDepartment();
	
	const [project, setProject] = useState<Project | null>(null);
	const [tasks, setTasks] = useState<Task[]>([]);
	const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
	const [expenses, setExpenses] = useState<any[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		if (id) {
			loadProjectData();
		}
	}, [id, departmentId, departmentName]);

	const loadProjectData = async () => {
		try {
			setIsLoading(true);
			
			if (id) {
				const projectResponse = await projectService.getProjectById(id);
				if (projectResponse.success && projectResponse.data) {
					setProject(projectResponse.data);
					
					const projectId = projectResponse.data.dbId || parseInt(projectResponse.data.id || "0");
					
					// Load related data
					await Promise.all([
						loadTasks(projectId),
						loadDeliverables(projectId),
						loadExpenses(projectId),
					]);
				}
			}
		} catch (error: any) {
			console.error("Error loading project data:", error);
			toast.error("Failed to load project data");
		} finally {
			setIsLoading(false);
		}
	};

	const loadTasks = async (projectId: any) => {
		try {
			const numProjectId = typeof projectId === 'string' ? parseInt(projectId) : projectId;
			if (!numProjectId || isNaN(numProjectId)) return;
			const response = await taskService.getTasks({ projectId: numProjectId, limit: 1000 });
			if (response.success && response.data) {
				setTasks(Array.isArray(response.data) ? response.data : []);
			}
		} catch (error) {
			console.error("Error loading tasks:", error);
		}
	};

	const loadDeliverables = async (projectId: any) => {
		try {
			const numProjectId = typeof projectId === 'string' ? parseInt(projectId) : projectId;
			if (!numProjectId || isNaN(numProjectId)) return;
			const response = await deliverableService.getDeliverables({ projectId: numProjectId, limit: 1000 });
			if (response.success && response.data) {
				setDeliverables(Array.isArray(response.data) ? response.data : []);
			}
		} catch (error) {
			console.error("Error loading deliverables:", error);
		}
	};

	const loadExpenses = async (projectId: any) => {
		try {
			const numProjectId = typeof projectId === 'string' ? parseInt(projectId) : projectId;
			if (!numProjectId || isNaN(numProjectId)) return;
			const params: any = { limit: 1000, projectId: numProjectId };
			const response = await expenseService.getExpenses(params);
			if (response.success && response.data) {
				setExpenses(Array.isArray(response.data) ? response.data : []);
			}
		} catch (error) {
			console.error("Error loading expenses:", error);
		}
	};

	const getCurrentPhase = () => {
		if (!project) return "initiation";
		const status = project.status;
		if (status === "planning") return "planning";
		if (status === "ongoing") return "execution";
		if (status === "near_completion") return "review";
		if (status === "completed") return "closure";
		return "initiation";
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

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
				<Text className="ml-3">Loading timeline data...</Text>
			</div>
		);
	}

	if (!project || !phase || !IMPLEMENTATION_PHASES[phase]) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Text>Timeline phase not found</Text>
			</div>
		);
	}

	const phaseInfo = IMPLEMENTATION_PHASES[phase];
	const currentPhase = getCurrentPhase();
	const isActive = phase === currentPhase;
	const phaseIndex = Object.keys(IMPLEMENTATION_PHASES).indexOf(phase);
	const currentPhaseIndex = Object.keys(IMPLEMENTATION_PHASES).indexOf(currentPhase);
	const isCompleted = currentPhaseIndex > phaseIndex;

	// Filter tasks, deliverables, and expenses by phase (this is a simplified filter - you may want to add phase field to these entities)
	const phaseTasks = tasks; // You can filter by phase if you have phase field
	const phaseDeliverables = deliverables; // You can filter by phase if you have phase field
	const phaseExpenses = expenses; // You can filter by phase if you have phase field

	const phaseMetrics = useMemo(() => {
		const totalTasks = phaseTasks.length;
		const completedTasks = phaseTasks.filter(t => t.status === "completed").length;
		const totalDeliverables = phaseDeliverables.length;
		const approvedDeliverables = phaseDeliverables.filter(d => d.status === "approved").length;
		const totalExpenses = phaseExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
		
		return {
			tasks: { total: totalTasks, completed: completedTasks },
			deliverables: { total: totalDeliverables, approved: approvedDeliverables },
			expenses: { total: totalExpenses },
		};
	}, [phaseTasks, phaseDeliverables, phaseExpenses]);

	return (
		<div className="space-y-6">
			{/* Header */}
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-4">
							<Button
								variant="ghost"
								size="sm"
								onClick={() => navigate(`/department-director/implementation/${id}`)}
							>
								<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
								Back to Project
							</Button>
							<div>
								<div className="flex items-center gap-3">
									<Icon
										icon={phaseInfo.icon}
										size={32}
										className={isActive ? "text-primary" : isCompleted ? "text-green-600" : "text-gray-400"}
									/>
									<div>
										<Title className="text-2xl">{phaseInfo.label}</Title>
										<Text variant="body2" className="text-muted-foreground">
											{project.name} • {project.client}
										</Text>
									</div>
								</div>
							</div>
						</div>
						<div className="flex items-center gap-2">
							{isCompleted && <Badge variant="default">✓ Completed</Badge>}
							{isActive && <Badge variant="default">Active</Badge>}
							{!isCompleted && !isActive && <Badge variant="secondary">Not Started</Badge>}
						</div>
					</div>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						<Text className="text-base">{phaseInfo.description}</Text>
						
						{/* Phase Status */}
						<div className="grid grid-cols-3 gap-4 pt-4 border-t">
							<div>
								<Text variant="body2" className="text-muted-foreground">Project Timeline</Text>
								<Text className="font-bold">
									{formatDate(project.startDate)} - {formatDate(project.endDate)}
								</Text>
							</div>
							<div>
								<Text variant="body2" className="text-muted-foreground">Project Progress</Text>
								<div className="flex items-center gap-2">
									<Progress value={project.progress || 0} className="flex-1 h-2" />
									<Text className="font-bold">{project.progress || 0}%</Text>
								</div>
							</div>
							<div>
								<Text variant="body2" className="text-muted-foreground">Project Status</Text>
								<Badge variant={isActive ? "default" : isCompleted ? "default" : "secondary"}>
									{project.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || "N/A"}
								</Badge>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Phase Metrics */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<Card>
					<CardHeader>
						<CardTitle className="text-sm">Tasks</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{phaseMetrics.tasks.completed} / {phaseMetrics.tasks.total}</div>
						<Text variant="body2" className="text-muted-foreground">
							{phaseMetrics.tasks.total > 0 ? Math.round((phaseMetrics.tasks.completed / phaseMetrics.tasks.total) * 100) : 0}% completed
						</Text>
						<Progress 
							value={phaseMetrics.tasks.total > 0 ? (phaseMetrics.tasks.completed / phaseMetrics.tasks.total) * 100 : 0} 
							className="mt-2" 
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="text-sm">Deliverables</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{phaseMetrics.deliverables.approved} / {phaseMetrics.deliverables.total}</div>
						<Text variant="body2" className="text-muted-foreground">
							Approved deliverables
						</Text>
						<Progress 
							value={phaseMetrics.deliverables.total > 0 ? (phaseMetrics.deliverables.approved / phaseMetrics.deliverables.total) * 100 : 0} 
							className="mt-2" 
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="text-sm">Expenses</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{formatCurrency(phaseMetrics.expenses.total)}</div>
						<Text variant="body2" className="text-muted-foreground">
							Total expenses for this phase
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Tasks */}
			<Card>
				<CardHeader>
					<CardTitle>Tasks ({phaseMetrics.tasks.total})</CardTitle>
					<CardDescription>Tasks related to this timeline phase</CardDescription>
				</CardHeader>
				<CardContent>
					{phaseTasks.length === 0 ? (
						<div className="text-center py-12 text-muted-foreground">
							<Icon icon="solar:checklist-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
							<Text>No tasks found for this phase.</Text>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Task</TableHead>
									<TableHead>Assignee</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Priority</TableHead>
									<TableHead>Due Date</TableHead>
									<TableHead>Progress</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{phaseTasks.map((task) => (
									<TableRow key={task.id || task.dbId}>
										<TableCell className="font-medium">{task.title}</TableCell>
										<TableCell>{task.assigneeName || "Unassigned"}</TableCell>
										<TableCell>
											<Badge variant={task.status === "completed" ? "default" : task.status === "overdue" ? "destructive" : "secondary"}>
												{task.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
											</Badge>
										</TableCell>
										<TableCell>
											<Badge variant={task.priority === "urgent" ? "destructive" : task.priority === "high" ? "secondary" : "default"}>
												{task.priority?.replace(/\b\w/g, l => l.toUpperCase())}
											</Badge>
										</TableCell>
										<TableCell>{formatDate(task.dueDate)}</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={task.progress || 0} className="w-20 h-2" />
												<span>{task.progress || 0}%</span>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>

			{/* Deliverables */}
			<Card>
				<CardHeader>
					<CardTitle>Deliverables ({phaseMetrics.deliverables.total})</CardTitle>
					<CardDescription>Deliverables related to this timeline phase</CardDescription>
				</CardHeader>
				<CardContent>
					{phaseDeliverables.length === 0 ? (
						<div className="text-center py-12 text-muted-foreground">
							<Icon icon="solar:document-text-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
							<Text>No deliverables found for this phase.</Text>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Title</TableHead>
									<TableHead>Type</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Submitted By</TableHead>
									<TableHead>Submission Date</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{phaseDeliverables.map((deliverable) => (
									<TableRow key={deliverable.id || deliverable.dbId}>
										<TableCell className="font-medium">{deliverable.title}</TableCell>
										<TableCell>{deliverable.type}</TableCell>
										<TableCell>
											<Badge variant={
												deliverable.status === "approved" ? "default" :
												deliverable.status === "rejected" ? "destructive" :
												"secondary"
											}>
												{deliverable.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
											</Badge>
										</TableCell>
										<TableCell>{deliverable.submittedByName || "N/A"}</TableCell>
										<TableCell>{formatDate(deliverable.submissionDate)}</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>

			{/* Expenses */}
			<Card>
				<CardHeader>
					<CardTitle>Expenses</CardTitle>
					<CardDescription>Expenses related to this timeline phase</CardDescription>
				</CardHeader>
				<CardContent>
					{phaseExpenses.length === 0 ? (
						<div className="text-center py-12 text-muted-foreground">
							<Icon icon="solar:wallet-money-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
							<Text>No expenses found for this phase.</Text>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Description</TableHead>
									<TableHead>Category</TableHead>
									<TableHead>Amount</TableHead>
									<TableHead>Date</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{phaseExpenses.map((expense) => (
									<TableRow key={expense.id || expense.dbId}>
										<TableCell>{expense.description}</TableCell>
										<TableCell>{expense.category}</TableCell>
										<TableCell className="font-medium">{formatCurrency(expense.amount || 0)}</TableCell>
										<TableCell>{formatDate(expense.expenseDate)}</TableCell>
										<TableCell>
											<Badge variant={expense.status === "approved" ? "default" : expense.status === "rejected" ? "destructive" : "secondary"}>
												{expense.status?.replace(/\b\w/g, l => l.toUpperCase())}
											</Badge>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>

			{/* Project Information */}
			<Card>
				<CardHeader>
					<CardTitle>Project Information</CardTitle>
					<CardDescription>General project details</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 gap-4">
						<div>
							<Text variant="body2" className="text-muted-foreground">Project Name</Text>
							<Text className="font-semibold">{project.name}</Text>
						</div>
						<div>
							<Text variant="body2" className="text-muted-foreground">Client</Text>
							<Text className="font-semibold">{project.client}</Text>
						</div>
						<div>
							<Text variant="body2" className="text-muted-foreground">Department</Text>
							<Text className="font-semibold">{project.department || "N/A"}</Text>
						</div>
						<div>
							<Text variant="body2" className="text-muted-foreground">Project Manager</Text>
							<Text className="font-semibold">{project.manager || "N/A"}</Text>
						</div>
						<div>
							<Text variant="body2" className="text-muted-foreground">Budget</Text>
							<Text className="font-semibold">{formatCurrency(project.budget || 0)}</Text>
						</div>
						<div>
							<Text variant="body2" className="text-muted-foreground">Spent</Text>
							<Text className="font-semibold text-red-600">{formatCurrency(project.spent || 0)}</Text>
						</div>
						<div>
							<Text variant="body2" className="text-muted-foreground">Start Date</Text>
							<Text className="font-semibold">{formatDate(project.startDate)}</Text>
						</div>
						<div>
							<Text variant="body2" className="text-muted-foreground">End Date</Text>
							<Text className="font-semibold">{formatDate(project.endDate)}</Text>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

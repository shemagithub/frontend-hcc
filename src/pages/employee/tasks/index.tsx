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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { toast } from "sonner";
import taskService, { type Task } from "@/api/services/taskService";
import { useStaffInfo } from "@/store/staffStore";

export default function EmployeeTasksPage() {
	const navigate = useNavigate();
	const staff = useStaffInfo();
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");
	const [priorityFilter, setPriorityFilter] = useState("all");
	const [tasks, setTasks] = useState<Task[]>([]);
	const [isLoading, setIsLoading] = useState(false);

	// Load tasks assigned to the logged-in employee
	useEffect(() => {
		loadTasks();
	}, []);

	const loadTasks = async () => {
		try {
			setIsLoading(true);
			// Get the employee's staff ID
			const staffId = staff?.id || staff?.dbId;
			
			if (!staffId) {
				console.warn("No staff ID found, cannot load tasks");
				toast.error("Unable to load tasks: User information not found");
				return;
			}

			// Fetch tasks assigned to this employee
			const params: any = {
				assigneeId: staffId,
				limit: 1000, // Get all tasks
			};

			const response = await taskService.getTasks(params);
			
			if (response.success && response.data) {
				const tasksData = Array.isArray(response.data) ? response.data : [];
				setTasks(tasksData);
			} else {
				setTasks([]);
			}
		} catch (error: any) {
			console.error("Error loading tasks:", error);
			toast.error(error.message || "Failed to load tasks");
			setTasks([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredTasks = tasks.filter(task => {
		const matchesSearch = !searchTerm || 
			task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			task.description?.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesStatus = statusFilter === "all" || task.status === statusFilter;
		const matchesPriority = priorityFilter === "all" || 
			(priorityFilter === "High" && task.priority === "high") ||
			(priorityFilter === "Medium" && task.priority === "medium") ||
			(priorityFilter === "Low" && task.priority === "low");
		return matchesSearch && matchesStatus && matchesPriority;
	});

	const tasksByStatus = {
		all: filteredTasks,
		pending: filteredTasks.filter(t => t.status === 'pending'),
		in_progress: filteredTasks.filter(t => t.status === 'in_progress'),
		completed: filteredTasks.filter(t => t.status === 'completed'),
	};

	const getPriorityLabel = (priority: string) => {
		const priorityMap: { [key: string]: string } = {
			low: "Low",
			medium: "Medium",
			high: "High",
			urgent: "Urgent"
		};
		return priorityMap[priority?.toLowerCase()] || priority;
	};

	const getStatusLabel = (status: string) => {
		const statusMap: { [key: string]: string } = {
			pending: "Pending",
			in_progress: "In Progress",
			completed: "Completed",
			overdue: "Overdue",
			cancelled: "Cancelled"
		};
		return statusMap[status] || status;
	};

	const getPriorityVariant = (priority: string) => {
		switch (priority?.toLowerCase()) {
			case 'urgent':
			case 'high':
				return 'destructive';
			case 'medium':
				return 'warning';
			case 'low':
				return 'secondary';
			default:
				return 'secondary';
		}
	};

	const getStatusVariant = (status: string) => {
		switch (status) {
			case 'completed':
				return 'success';
			case 'in_progress':
				return 'default';
			case 'overdue':
				return 'destructive';
			case 'cancelled':
				return 'secondary';
			default:
				return 'secondary';
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">My Tasks</h1>
					<Text className="text-gray-600 mt-1">
						Manage and track your assigned tasks
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Button 
						variant="outline"
						onClick={() => {
							const staffId = staff?.id || staff?.dbId;
							if (staffId) {
								window.open(`/team-skills/employees/${staffId}`, '_blank');
							}
						}}
					>
						<Icon icon="solar:diagram-bold-duotone" size={16} className="mr-2" />
						View in Team Skills
					</Button>
					<Button onClick={() => navigate("/employee/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="pt-6">
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<Input
							placeholder="Search tasks..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Statuses</SelectItem>
								<SelectItem value="pending">Pending</SelectItem>
								<SelectItem value="in_progress">In Progress</SelectItem>
								<SelectItem value="completed">Completed</SelectItem>
							</SelectContent>
						</Select>
						<Select value={priorityFilter} onValueChange={setPriorityFilter}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by priority" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Priorities</SelectItem>
								<SelectItem value="High">High</SelectItem>
								<SelectItem value="Medium">Medium</SelectItem>
								<SelectItem value="Low">Low</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Tasks Tabs */}
			<Tabs defaultValue="all">
				<TabsList>
					<TabsTrigger value="all">All Tasks ({tasksByStatus.all.length})</TabsTrigger>
					<TabsTrigger value="pending">Pending ({tasksByStatus.pending.length})</TabsTrigger>
					<TabsTrigger value="in_progress">In Progress ({tasksByStatus.in_progress.length})</TabsTrigger>
					<TabsTrigger value="completed">Completed ({tasksByStatus.completed.length})</TabsTrigger>
				</TabsList>

				<TabsContent value="all" className="mt-4">
					<TaskTable 
						tasks={tasksByStatus.all} 
						navigate={navigate} 
						isLoading={isLoading}
						getPriorityLabel={getPriorityLabel}
						getStatusLabel={getStatusLabel}
						getPriorityVariant={getPriorityVariant}
						getStatusVariant={getStatusVariant}
					/>
				</TabsContent>
				<TabsContent value="pending" className="mt-4">
					<TaskTable 
						tasks={tasksByStatus.pending} 
						navigate={navigate} 
						isLoading={isLoading}
						getPriorityLabel={getPriorityLabel}
						getStatusLabel={getStatusLabel}
						getPriorityVariant={getPriorityVariant}
						getStatusVariant={getStatusVariant}
					/>
				</TabsContent>
				<TabsContent value="in_progress" className="mt-4">
					<TaskTable 
						tasks={tasksByStatus.in_progress} 
						navigate={navigate} 
						isLoading={isLoading}
						getPriorityLabel={getPriorityLabel}
						getStatusLabel={getStatusLabel}
						getPriorityVariant={getPriorityVariant}
						getStatusVariant={getStatusVariant}
					/>
				</TabsContent>
				<TabsContent value="completed" className="mt-4">
					<TaskTable 
						tasks={tasksByStatus.completed} 
						navigate={navigate} 
						isLoading={isLoading}
						getPriorityLabel={getPriorityLabel}
						getStatusLabel={getStatusLabel}
						getPriorityVariant={getPriorityVariant}
						getStatusVariant={getStatusVariant}
					/>
				</TabsContent>
			</Tabs>
		</div>
	);
}

interface TaskTableProps {
	tasks: Task[];
	navigate: any;
	isLoading: boolean;
	getPriorityLabel: (priority: string) => string;
	getStatusLabel: (status: string) => string;
	getPriorityVariant: (priority: string) => "destructive" | "warning" | "secondary";
	getStatusVariant: (status: string) => "success" | "default" | "destructive" | "secondary";
}

function TaskTable({ tasks, navigate, isLoading, getPriorityLabel, getStatusLabel, getPriorityVariant, getStatusVariant }: TaskTableProps) {
	if (isLoading) {
		return (
			<Card>
				<CardHeader>
					<CardTitle>Tasks</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="text-center py-8">
						<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin mx-auto" />
						<p className="text-muted-foreground mt-2">Loading tasks...</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Tasks ({tasks.length})</CardTitle>
			</CardHeader>
			<CardContent>
				{tasks.length === 0 ? (
					<div className="text-center py-8 text-muted-foreground">
						<Icon icon="solar:checklist-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
						<p>No tasks found.</p>
					</div>
				) : (
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Task Name</TableHead>
								<TableHead>Project</TableHead>
								<TableHead>Priority</TableHead>
								<TableHead>Due Date</TableHead>
								<TableHead>Progress</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{tasks.map((task) => (
								<TableRow key={task.id || task.dbId}>
									<TableCell>
										<div className="font-medium">{task.title}</div>
										{task.description && (
											<div className="text-sm text-muted-foreground line-clamp-1">
												{task.description}
											</div>
										)}
									</TableCell>
									<TableCell>
										{task.projectName || task.projectCode || "No project"}
									</TableCell>
									<TableCell>
										<Badge variant={getPriorityVariant(task.priority)}>
											{getPriorityLabel(task.priority)}
										</Badge>
									</TableCell>
									<TableCell>
										{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No date"}
									</TableCell>
									<TableCell>
										<div className="flex items-center gap-2">
											<span className="text-sm">{task.progress}%</span>
										</div>
									</TableCell>
									<TableCell>
										<Badge variant={getStatusVariant(task.status)}>
											{getStatusLabel(task.status)}
										</Badge>
									</TableCell>
									<TableCell>
										<Button
											variant="ghost"
											size="sm"
											onClick={() => navigate(`/employee/tasks/${task.id || task.dbId || task.taskId}`)}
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
	);
}

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Label } from "@/ui/label";
import { useNavigate, useParams } from "react-router";
import { Progress } from "@/ui/progress";
import { Separator } from "@/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { toast } from "sonner";
import taskService, { type Task } from "@/api/services/taskService";
import { useStaffInfo } from "@/store/staffStore";

export default function EmployeeTaskDetailPage() {
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();
	const staff = useStaffInfo();
	const [task, setTask] = useState<Task | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		if (id) {
			loadTask();
		}
	}, [id]);

	const loadTask = async () => {
		try {
			setIsLoading(true);
			const response = await taskService.getTaskById(id!);
			if (response.success && response.data) {
				setTask(response.data);
			} else {
				toast.error("Task not found");
				navigate("/employee/tasks");
			}
		} catch (error: any) {
			console.error("Error loading task:", error);
			toast.error(error.message || "Failed to load task");
			navigate("/employee/tasks");
		} finally {
			setIsLoading(false);
		}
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

	if (isLoading) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Task Details</h1>
						<Text className="text-gray-600 mt-1">Loading task information...</Text>
					</div>
					<Button variant="outline" onClick={() => navigate("/employee/tasks")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Tasks
					</Button>
				</div>
				<Card>
					<CardContent className="py-12">
						<div className="text-center">
							<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin mx-auto mb-4" />
							<Text className="text-muted-foreground">Loading task details...</Text>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (!task) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Task Details</h1>
						<Text className="text-gray-600 mt-1">Task not found</Text>
					</div>
					<Button variant="outline" onClick={() => navigate("/employee/tasks")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Tasks
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">{task.title}</h1>
					<Text className="text-gray-600 mt-1">Task ID: {task.id}</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/employee/tasks")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Tasks
				</Button>
			</div>

			{/* Task Overview Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Status</CardTitle>
					</CardHeader>
					<CardContent>
						<Badge variant={getStatusVariant(task.status)} className="text-sm">
							{getStatusLabel(task.status)}
						</Badge>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Priority</CardTitle>
					</CardHeader>
					<CardContent>
						<Badge variant={getPriorityVariant(task.priority)} className="text-sm">
							{getPriorityLabel(task.priority)}
						</Badge>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Progress</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{task.progress}%</div>
						<Progress value={task.progress} className="mt-2" />
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Due Date</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-sm font-medium">
							{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}
						</div>
						{task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed' && (
							<Text className="text-xs text-red-600 mt-1">Overdue</Text>
						)}
					</CardContent>
				</Card>
			</div>

			{/* Main Content */}
			<Tabs defaultValue="details" className="w-full">
				<TabsList>
					<TabsTrigger value="details">Details</TabsTrigger>
					<TabsTrigger value="timeline">Timeline</TabsTrigger>
					<TabsTrigger value="assignees">Assignees</TabsTrigger>
				</TabsList>

				{/* Details Tab */}
				<TabsContent value="details" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Task Information</CardTitle>
							<CardDescription>Complete task details and description</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div>
								<Label className="text-sm font-medium text-muted-foreground">Description</Label>
								<div className="mt-2 p-4 bg-muted rounded-lg">
									<Text>{task.description || "No description provided"}</Text>
								</div>
							</div>

							<Separator />

							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Project</Label>
									<div className="mt-1">
										<Text className="font-medium">{task.projectName || task.projectCode || "No project assigned"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Task ID</Label>
									<div className="mt-1">
										<Text className="font-medium">{task.id}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Start Date</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{task.startDate ? new Date(task.startDate).toLocaleDateString() : "Not set"}
										</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Due Date</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}
										</Text>
									</div>
								</div>
								{task.estimatedHours && (
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Estimated Hours</Label>
										<div className="mt-1">
											<Text className="font-medium">{task.estimatedHours} hours</Text>
										</div>
									</div>
								)}
								{task.actualHours && (
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Actual Hours</Label>
										<div className="mt-1">
											<Text className="font-medium">{task.actualHours} hours</Text>
										</div>
									</div>
								)}
							</div>

							{(task.tags && task.tags.length > 0) && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Tags</Label>
										<div className="mt-2 flex flex-wrap gap-2">
											{task.tags.map((tag, index) => (
												<Badge key={index} variant="outline">{tag}</Badge>
											))}
										</div>
									</div>
								</>
							)}

							{(task.dependencies && task.dependencies.length > 0) && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Dependencies</Label>
										<div className="mt-2">
											{task.dependencies.map((dep, index) => (
												<Badge key={index} variant="secondary" className="mr-2">{dep}</Badge>
											))}
										</div>
									</div>
								</>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				{/* Timeline Tab */}
				<TabsContent value="timeline" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Timeline & Progress</CardTitle>
							<CardDescription>Task timeline and progress tracking</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div>
								<div className="flex items-center justify-between mb-2">
									<Label className="text-sm font-medium">Progress</Label>
									<Text className="text-sm font-medium">{task.progress}%</Text>
								</div>
								<Progress value={task.progress} className="h-2" />
							</div>

							<Separator />

							<div className="space-y-4">
								<div className="flex items-start gap-4">
									<div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
										<Icon icon="solar:calendar-mark-bold-duotone" className="h-5 w-5 text-blue-600" />
									</div>
									<div className="flex-1">
										<Text className="font-medium">Start Date</Text>
										<Text className="text-sm text-muted-foreground">
											{task.startDate ? new Date(task.startDate).toLocaleDateString('en-US', {
												weekday: 'long',
												year: 'numeric',
												month: 'long',
												day: 'numeric'
											}) : "Not set"}
										</Text>
									</div>
								</div>

								<div className="flex items-start gap-4">
									<div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
										<Icon icon="solar:calendar-bold-duotone" className="h-5 w-5 text-orange-600" />
									</div>
									<div className="flex-1">
										<Text className="font-medium">Due Date</Text>
										<Text className="text-sm text-muted-foreground">
											{task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', {
												weekday: 'long',
												year: 'numeric',
												month: 'long',
												day: 'numeric'
											}) : "Not set"}
										</Text>
										{task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed' && (
											<Badge variant="destructive" className="mt-1">Overdue</Badge>
										)}
									</div>
								</div>

								{task.createdAt && (
									<div className="flex items-start gap-4">
										<div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
											<Icon icon="solar:check-circle-bold-duotone" className="h-5 w-5 text-green-600" />
										</div>
										<div className="flex-1">
											<Text className="font-medium">Created</Text>
											<Text className="text-sm text-muted-foreground">
												{new Date(task.createdAt).toLocaleDateString('en-US', {
													weekday: 'long',
													year: 'numeric',
													month: 'long',
													day: 'numeric',
													hour: '2-digit',
													minute: '2-digit'
												})}
											</Text>
										</div>
									</div>
								)}

								{task.updatedAt && (
									<div className="flex items-start gap-4">
										<div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
											<Icon icon="solar:refresh-bold-duotone" className="h-5 w-5 text-purple-600" />
										</div>
										<div className="flex-1">
											<Text className="font-medium">Last Updated</Text>
											<Text className="text-sm text-muted-foreground">
												{new Date(task.updatedAt).toLocaleDateString('en-US', {
													weekday: 'long',
													year: 'numeric',
													month: 'long',
													day: 'numeric',
													hour: '2-digit',
													minute: '2-digit'
												})}
											</Text>
										</div>
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Assignees Tab */}
				<TabsContent value="assignees" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Assignees</CardTitle>
							<CardDescription>People assigned to this task</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							{task.assigneeName && (
								<div className="flex items-center gap-3 p-4 border rounded-lg">
									<div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
										<Icon icon="solar:user-bold-duotone" className="h-5 w-5 text-primary" />
									</div>
									<div className="flex-1">
										<Text className="font-medium">{task.assigneeName}</Text>
										<Text className="text-sm text-muted-foreground">Primary Assignee</Text>
									</div>
								</div>
							)}

							{task.assigneeNames && task.assigneeNames.length > 0 && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium mb-3 block">Additional Assignees</Label>
										<div className="space-y-2">
											{task.assigneeNames.map((name, index) => (
												<div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
													<div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
														<Icon icon="solar:users-group-rounded-bold-duotone" className="h-4 w-4" />
													</div>
													<Text className="font-medium">{name}</Text>
												</div>
											))}
										</div>
									</div>
								</>
							)}

							{!task.assigneeName && (!task.assigneeNames || task.assigneeNames.length === 0) && (
								<div className="text-center py-8 text-muted-foreground">
									<Icon icon="solar:user-id-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
									<Text>No assignees found</Text>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

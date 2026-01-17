import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/ui/dialog";
import { toast } from "sonner";
import taskService, { type Task } from "@/api/services/taskService";
import { useStaffInfo } from "@/store/staffStore";

interface TimeEntry {
	id: string;
	date: string;
	taskId: string;
	taskTitle: string;
	projectName: string;
	hours: number;
	type: "office" | "field";
	status: "pending" | "approved";
}

export default function TimeActivityPage() {
	const navigate = useNavigate();
	const staff = useStaffInfo();
	const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
	const [tasks, setTasks] = useState<Task[]>([]);
	const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingTasks, setIsLoadingTasks] = useState(false);
	const [logFormData, setLogFormData] = useState({
		date: new Date().toISOString().split('T')[0],
		taskId: "",
		hours: "",
		type: "office" as "office" | "field",
	});

	useEffect(() => {
		loadTasks();
		loadTimeEntries();
	}, []);

	const loadTasks = async () => {
		try {
			setIsLoadingTasks(true);
			const staffId = staff?.id || staff?.dbId;
			if (!staffId) {
				console.warn("No staff ID found");
				return;
			}

			const response = await taskService.getTasks({
				assigneeId: staffId,
				limit: 1000,
			});

			if (response.success && response.data) {
				setTasks(Array.isArray(response.data) ? response.data : []);
			}
		} catch (error: any) {
			console.error("Error loading tasks:", error);
		} finally {
			setIsLoadingTasks(false);
		}
	};

	const loadTimeEntries = () => {
		// Create time entries from tasks based on actualHours
		// In a real implementation, this would come from a time tracking API
		const entries: TimeEntry[] = tasks
			.filter(task => task.actualHours && task.actualHours > 0)
			.map(task => ({
				id: task.id || task.dbId?.toString() || "",
				date: task.updatedAt ? new Date(task.updatedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
				taskId: task.id || task.dbId?.toString() || "",
				taskTitle: task.title,
				projectName: task.projectName || "No project",
				hours: task.actualHours || 0,
				type: "office" as "office" | "field", // Default to office, could be determined from task tags or other fields
				status: "approved" as "pending" | "approved",
			}));
		setTimeEntries(entries);
	};

	useEffect(() => {
		loadTimeEntries();
	}, [tasks]);

	const handleLogTime = async () => {
		try {
			if (!logFormData.taskId || !logFormData.hours) {
				toast.error("Please select a task and enter hours");
				return;
			}

			const hours = parseFloat(logFormData.hours);
			if (isNaN(hours) || hours <= 0) {
				toast.error("Please enter a valid number of hours");
				return;
			}

			setIsLoading(true);
			
			// Find the selected task by matching the taskId from the form
			// The taskId in logFormData is a string from the Select component
			const selectedTask = tasks.find(t => {
				const taskDbId = t.dbId?.toString();
				const taskId = t.id?.toString();
				return taskDbId === logFormData.taskId || taskId === logFormData.taskId;
			});

			if (!selectedTask) {
				console.error("Task not found. Available tasks:", tasks.map(t => ({ id: t.id, dbId: t.dbId, title: t.title })));
				console.error("Looking for taskId:", logFormData.taskId);
				toast.error("Task not found. Please select a task from the list.");
				setIsLoading(false);
				return;
			}

			console.log("Selected task:", selectedTask);

			// Update task's actualHours
			const currentHours = selectedTask.actualHours || 0;
			const newHours = currentHours + hours;

			// Use dbId if available (preferred for backend), otherwise use id (taskId)
			const taskId = selectedTask.dbId || selectedTask.id;
			if (!taskId) {
				console.error("Task ID not found for task:", selectedTask);
				toast.error("Task ID not found");
				setIsLoading(false);
				return;
			}

			console.log("Updating task with ID:", taskId, "New hours:", newHours);

			const response = await taskService.updateTask(taskId, {
				actualHours: newHours,
			});

			console.log("Task update response:", response);

			if (!response || !response.success) {
				throw new Error(response?.message || "Failed to update task");
			}

			toast.success(`Logged ${hours} hours for task: ${selectedTask.title}`);
			setIsLogDialogOpen(false);
			setLogFormData({
				date: new Date().toISOString().split('T')[0],
				taskId: "",
				hours: "",
				type: "office",
			});
			loadTasks(); // Reload tasks to get updated hours
		} catch (error: any) {
			console.error("Error logging time:", error);
			console.error("Error details:", {
				message: error.message,
				response: error.response,
				data: error.response?.data
			});
			const errorMessage = error.response?.data?.message || error.message || "Failed to log time. Please try again.";
			toast.error(errorMessage);
		} finally {
			setIsLoading(false);
		}
	};

	// Calculate totals from tasks' actualHours
	const totalHours = tasks.reduce((sum, task) => sum + (task.actualHours || 0), 0);
	const officeHours = tasks.filter(t => !t.tags?.includes('field')).reduce((sum, t) => sum + (t.actualHours || 0), 0);
	const fieldHours = tasks.filter(t => t.tags?.includes('field')).reduce((sum, t) => sum + (t.actualHours || 0), 0);

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Time & Activity Tracking</h1>
					<Text className="text-gray-600 mt-1">
						Log your working hours and track time spent on tasks
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Button onClick={() => navigate("/employee/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
					<Dialog open={isLogDialogOpen} onOpenChange={setIsLogDialogOpen}>
						<DialogTrigger asChild>
							<Button>
								<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
								Log Time
							</Button>
						</DialogTrigger>
						<DialogContent className="max-w-md">
							<DialogHeader>
								<DialogTitle>Log Working Hours</DialogTitle>
								<DialogDescription>
									Log time spent on tasks assigned to you
								</DialogDescription>
							</DialogHeader>
							<div className="space-y-4">
								<div>
									<Label>Date *</Label>
									<Input 
										type="date" 
										value={logFormData.date}
										onChange={(e) => setLogFormData({ ...logFormData, date: e.target.value })}
										required
									/>
								</div>
								<div>
									<Label>Task *</Label>
									{isLoadingTasks ? (
										<div className="text-sm text-muted-foreground">Loading tasks...</div>
									) : tasks.length === 0 ? (
										<div className="text-sm text-muted-foreground">No tasks assigned to you</div>
									) : (
										<Select 
											value={logFormData.taskId} 
											onValueChange={(value) => setLogFormData({ ...logFormData, taskId: value })}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select a task" />
											</SelectTrigger>
											<SelectContent>
												{tasks.filter(t => t.id || t.dbId).map((task) => {
													const taskId = (task.dbId || task.id)?.toString();
													if (!taskId) return null;
													return (
														<SelectItem key={task.id || task.dbId} value={taskId}>
															<div className="flex flex-col">
																<span className="font-medium">{task.title}</span>
																{task.projectName && (
																	<span className="text-xs text-muted-foreground">{task.projectName}</span>
																)}
															</div>
														</SelectItem>
													);
												})}
											</SelectContent>
										</Select>
									)}
								</div>
								<div>
									<Label>Hours *</Label>
									<Input 
										type="number" 
										placeholder="0.0" 
										step="0.5" 
										min="0" 
										max="24"
										value={logFormData.hours}
										onChange={(e) => setLogFormData({ ...logFormData, hours: e.target.value })}
										required
									/>
									<Text className="text-xs text-muted-foreground mt-1">
										Current hours logged: {
											tasks.find(t => (t.id || t.dbId?.toString()) === logFormData.taskId)?.actualHours || 0
										}
									</Text>
								</div>
								<div>
									<Label>Work Type *</Label>
									<Select 
										value={logFormData.type}
										onValueChange={(value: any) => setLogFormData({ ...logFormData, type: value })}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="office">Office Work</SelectItem>
											<SelectItem value="field">Field Work</SelectItem>
										</SelectContent>
									</Select>
								</div>
							</div>
							<DialogFooter>
								<Button variant="outline" onClick={() => setIsLogDialogOpen(false)} disabled={isLoading}>
									Cancel
								</Button>
								<Button onClick={handleLogTime} disabled={isLoading || !logFormData.taskId || !logFormData.hours}>
									{isLoading ? (
										<>
											<Icon icon="solar:loading-bold-duotone" className="h-4 w-4 mr-2 animate-spin" />
											Logging...
										</>
									) : (
										<>
											<Icon icon="solar:check-circle-bold-duotone" className="h-4 w-4 mr-2" />
											Log Time
										</>
									)}
								</Button>
							</DialogFooter>
						</DialogContent>
					</Dialog>
				</div>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Total Hours (This Week)</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{totalHours} hours</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Office Hours</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{officeHours} hours</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Field Hours</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">{fieldHours} hours</div>
					</CardContent>
				</Card>
			</div>

			{/* Tasks with Time Logged */}
			<Card>
				<CardHeader>
					<CardTitle>Tasks with Time Logged</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoadingTasks ? (
						<div className="text-center py-8">
							<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin mx-auto mb-2" />
							<Text className="text-muted-foreground">Loading tasks...</Text>
						</div>
					) : tasks.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							<Icon icon="solar:checklist-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
							<p>No tasks assigned to you.</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Task</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Estimated Hours</TableHead>
									<TableHead>Actual Hours</TableHead>
									<TableHead>Progress</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{tasks.map((task) => {
									const actualHours = task.actualHours || 0;
									const estimatedHours = task.estimatedHours || 0;
									const progressPercent = estimatedHours > 0 ? Math.min(100, Math.round((actualHours / estimatedHours) * 100)) : 0;
									
									return (
										<TableRow key={task.id || task.dbId}>
											<TableCell>
												<div className="font-medium">{task.title}</div>
												{task.description && (
													<div className="text-sm text-muted-foreground line-clamp-1">
														{task.description}
													</div>
												)}
											</TableCell>
											<TableCell>{task.projectName || "No project"}</TableCell>
											<TableCell>
												<Badge variant={
													task.status === 'completed' ? 'success' :
													task.status === 'in_progress' ? 'default' :
													task.status === 'overdue' ? 'destructive' : 'secondary'
												}>
													{task.status === 'in_progress' ? 'In Progress' : task.status}
												</Badge>
											</TableCell>
											<TableCell>{estimatedHours > 0 ? `${estimatedHours} hrs` : "Not set"}</TableCell>
											<TableCell className="font-medium">{actualHours} hrs</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<div className="w-20 bg-muted rounded-full h-2">
														<div 
															className="bg-primary h-2 rounded-full" 
															style={{ width: `${progressPercent}%` }}
														/>
													</div>
													<span className="text-sm text-muted-foreground">{progressPercent}%</span>
												</div>
											</TableCell>
											<TableCell>
												<Button
													variant="ghost"
													size="sm"
													onClick={() => {
														setLogFormData({
															date: new Date().toISOString().split('T')[0],
															taskId: task.id || task.dbId?.toString() || "",
															hours: "",
															type: "office",
														});
														setIsLogDialogOpen(true);
													}}
												>
													<Icon icon="solar:add-circle-bold-duotone" className="h-4 w-4 mr-1" />
													Log Time
												</Button>
											</TableCell>
										</TableRow>
									);
								})}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Text } from "@/ui/typography";
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { useStaffInfo } from "@/store/staffStore";
import taskService, { type Task } from "@/api/services/taskService";
import { useControlPanelPath, getControlPanelPath } from "@/hooks/use-control-panel-path";

// Mock data for today's tasks and calendar (for non-employee control panels)
const todaysData = {
	tasks: [
		{
			id: "1",
			title: "Review Highway Construction Phase 1",
			project: "Highway Construction",
			priority: "high",
			dueTime: "10:00 AM",
			status: "pending",
		},
		{
			id: "2",
			title: "Approve fuel budget for Bridge Project",
			project: "Bridge Renovation",
			priority: "medium",
			dueTime: "2:00 PM",
			status: "pending",
		},
		{
			id: "3",
			title: "Vehicle maintenance check",
			project: "Transport Management",
			priority: "high",
			dueTime: "4:00 PM",
			status: "in-progress",
		},
		{
			id: "4",
			title: "Client meeting preparation",
			project: "New Infrastructure",
			priority: "low",
			dueTime: "5:30 PM",
			status: "pending",
		},
	],
	meetings: [
		{
			id: "1",
			title: "Project Status Review",
			time: "9:00 AM - 10:00 AM",
			attendees: 5,
			type: "meeting",
		},
		{
			id: "2",
			title: "Budget Planning Session",
			time: "11:00 AM - 12:00 PM",
			attendees: 3,
			type: "meeting",
		},
		{
			id: "3",
			title: "Client Presentation",
			time: "3:00 PM - 4:00 PM",
			attendees: 8,
			type: "presentation",
		},
	],
	milestones: [
		{
			id: "1",
			title: "Phase 1 Completion",
			project: "Highway Construction",
			date: "Today",
			status: "due",
		},
		{
			id: "2",
			title: "Budget Review",
			project: "Bridge Renovation",
			date: "Tomorrow",
			status: "upcoming",
		},
	],
};

export default function TodaysTasksCalendar() {
	const [open, setOpen] = useState(false);
	const [showCalendarView, setShowCalendarView] = useState(false);
	const navigate = useNavigate();
	const staff = useStaffInfo();
	const basePath = useControlPanelPath();
	const [employeeTasks, setEmployeeTasks] = useState<Task[]>([]);
	const [isLoadingTasks, setIsLoadingTasks] = useState(false);
	const [currentMonth, setCurrentMonth] = useState(new Date());

	// Check if user is in employee control panel
	const controlPanel = (staff?.controlPanel || (staff as any)?.control_panel || '').toLowerCase().trim();
	const isEmployeeControlPanel = 
		controlPanel === 'employee' || 
		controlPanel === 'employees' ||
		controlPanel.includes('employee');

	// Load employee tasks when in employee control panel
	useEffect(() => {
		if (isEmployeeControlPanel && staff && open) {
			loadEmployeeTasks();
		}
	}, [isEmployeeControlPanel, staff, open]);

	const loadEmployeeTasks = async () => {
		try {
			setIsLoadingTasks(true);
			const staffId = staff?.id || staff?.dbId;
			
			if (!staffId) {
				console.warn("No staff ID found, cannot load tasks");
				return;
			}

			const params: any = {
				assigneeId: staffId,
				limit: 1000,
			};

			const response = await taskService.getTasks(params);
			
			if (response.success && response.data) {
				const tasksData = Array.isArray(response.data) ? response.data : [];
				setEmployeeTasks(tasksData);
			} else {
				setEmployeeTasks([]);
			}
		} catch (error: any) {
			console.error("Error loading employee tasks:", error);
			setEmployeeTasks([]);
		} finally {
			setIsLoadingTasks(false);
		}
	};

	// Get today's date string
	const today = new Date();
	const todayStr = today.toISOString().split('T')[0];

	// Filter tasks for today
	const todaysEmployeeTasks = useMemo(() => {
		if (!isEmployeeControlPanel) return [];
		
		return employeeTasks.filter(task => {
			if (!task.dueDate) return false;
			const taskDate = new Date(task.dueDate).toISOString().split('T')[0];
			return taskDate === todayStr;
		});
	}, [employeeTasks, isEmployeeControlPanel, todayStr]);

	// Get upcoming tasks (next 7 days)
	const upcomingEmployeeTasks = useMemo(() => {
		if (!isEmployeeControlPanel) return [];
		
		const nextWeek = new Date(today);
		nextWeek.setDate(nextWeek.getDate() + 7);
		const nextWeekStr = nextWeek.toISOString().split('T')[0];
		
		return employeeTasks.filter(task => {
			if (!task.dueDate) return false;
			const taskDate = new Date(task.dueDate).toISOString().split('T')[0];
			return taskDate > todayStr && taskDate <= nextWeekStr;
		}).slice(0, 5); // Limit to 5 upcoming tasks
	}, [employeeTasks, isEmployeeControlPanel, todayStr]);

	// Get tasks by date for calendar view
	const getTasksForDate = (date: Date) => {
		if (!isEmployeeControlPanel) return [];
		
		const dateStr = date.toISOString().split('T')[0];
		return employeeTasks.filter(task => {
			if (!task.dueDate) return false;
			const taskDate = new Date(task.dueDate).toISOString().split('T')[0];
			return taskDate === dateStr;
		});
	};

	// Generate calendar days for the current month
	const calendarDays = useMemo(() => {
		const year = currentMonth.getFullYear();
		const month = currentMonth.getMonth();
		const firstDay = new Date(year, month, 1);
		const lastDay = new Date(year, month + 1, 0);
		const daysInMonth = lastDay.getDate();
		const startingDayOfWeek = firstDay.getDay();

		const days = [];
		
		// Add empty cells for days before the first day of the month
		for (let i = 0; i < startingDayOfWeek; i++) {
			days.push(null);
		}

		// Add all days of the month
		for (let day = 1; day <= daysInMonth; day++) {
			days.push(new Date(year, month, day));
		}

		return days;
	}, [currentMonth]);

	const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

	const goToPreviousMonth = () => {
		setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
	};

	const goToNextMonth = () => {
		setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
	};

	const goToToday = () => {
		setCurrentMonth(new Date());
	};

	const getPriorityColor = (priority: string) => {
		switch (priority?.toLowerCase()) {
			case "high":
			case "urgent":
				return "bg-red-100 text-red-800";
			case "medium":
				return "bg-yellow-100 text-yellow-800";
			case "low":
				return "bg-green-100 text-green-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusColor = (status: string) => {
		switch (status?.toLowerCase()) {
			case "pending":
				return "bg-gray-100 text-gray-800";
			case "in_progress":
			case "in-progress":
				return "bg-blue-100 text-blue-800";
			case "completed":
				return "bg-green-100 text-green-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusLabel = (status: string) => {
		const statusMap: { [key: string]: string } = {
			pending: "Pending",
			in_progress: "In Progress",
			"in-progress": "In Progress",
			completed: "Completed",
		};
		return statusMap[status?.toLowerCase()] || status;
	};

	const getPriorityLabel = (priority: string) => {
		const priorityMap: { [key: string]: string } = {
			high: "High",
			medium: "Medium",
			low: "Low",
			urgent: "Urgent",
		};
		return priorityMap[priority?.toLowerCase()] || priority;
	};

	const getTypeIcon = (type: string) => {
		switch (type) {
			case "meeting":
				return "solar:users-group-rounded-bold-duotone";
			case "presentation":
				return "solar:presentation-graph-bold-duotone";
			default:
				return "solar:calendar-bold-duotone";
		}
	};

	// Use employee tasks if in employee control panel, otherwise use mock data
	const tasksToDisplay = isEmployeeControlPanel ? todaysEmployeeTasks : todaysData.tasks;
	const pendingTasks = isEmployeeControlPanel 
		? employeeTasks.filter((task) => task.status?.toLowerCase() === 'pending' || task.status?.toLowerCase() === 'in_progress' || task.status?.toLowerCase() === 'in-progress').length
		: todaysData.tasks.filter((task) => task.status === "pending").length;
	const inProgressTasks = isEmployeeControlPanel
		? employeeTasks.filter((task) => task.status?.toLowerCase() === 'in_progress' || task.status?.toLowerCase() === 'in-progress').length
		: todaysData.tasks.filter((task) => task.status === "in-progress").length;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button variant="ghost" size="sm" className="relative">
					<Icon icon="solar:calendar-bold-duotone" size={18} />
					{(pendingTasks > 0 || inProgressTasks > 0) && (
						<Badge
							variant="destructive"
							className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
						>
							{pendingTasks + inProgressTasks}
						</Badge>
					)}
				</Button>
			</PopoverTrigger>
			<PopoverContent className={showCalendarView && isEmployeeControlPanel ? "w-96 p-0" : "w-80 p-0"} align="end">
				<div className="p-4">
					<div className="space-y-4">
						{/* Header */}
						<div className="flex items-center justify-between">
							<Text className="font-semibold">
								{isEmployeeControlPanel 
									? (showCalendarView ? "📅 Task Calendar" : "📅 My Tasks Calendar")
									: "📅 Today's Schedule"}
							</Text>
							<div className="flex items-center gap-1">
								{isEmployeeControlPanel && (
									<Button 
										variant="ghost" 
										size="sm"
										onClick={() => setShowCalendarView(!showCalendarView)}
										title={showCalendarView ? "Show list view" : "Show calendar view"}
									>
										<Icon icon={showCalendarView ? "solar:list-bold-duotone" : "solar:calendar-bold-duotone"} size={16} />
									</Button>
								)}
								<Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={16} />
								</Button>
							</div>
						</div>

						{/* Calendar View (Employee only) */}
						{showCalendarView && isEmployeeControlPanel ? (
							<div className="space-y-3">
								{/* Month Navigation */}
								<div className="flex items-center justify-between">
									<Button variant="ghost" size="sm" onClick={goToPreviousMonth}>
										<Icon icon="solar:alt-arrow-left-bold-duotone" size={16} />
									</Button>
									<Text className="font-medium">{monthName}</Text>
									<Button variant="ghost" size="sm" onClick={goToNextMonth}>
										<Icon icon="solar:alt-arrow-right-bold-duotone" size={16} />
									</Button>
								</div>
								<Button variant="outline" size="sm" className="w-full" onClick={goToToday}>
									<Icon icon="solar:calendar-mark-bold-duotone" size={14} className="mr-1" />
									Today
								</Button>

								{/* Calendar Grid */}
								<div className="space-y-2">
									{/* Day Headers */}
									<div className="grid grid-cols-7 gap-1">
										{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
											<div key={day} className="text-center text-xs font-medium text-muted-foreground py-1">
												{day}
											</div>
										))}
									</div>

									{/* Calendar Days */}
									<div className="grid grid-cols-7 gap-1">
										{calendarDays.map((date, index) => {
											if (!date) {
												return <div key={`empty-${index}`} className="aspect-square" />;
											}

											const dateStr = date.toISOString().split('T')[0];
											const isToday = dateStr === todayStr;
											const tasksForDate = getTasksForDate(date);
											const hasTasks = tasksForDate.length > 0;

											return (
												<div
													key={dateStr}
													className={`
														aspect-square p-1 rounded border cursor-pointer transition-colors
														${isToday ? 'bg-blue-100 border-blue-500' : 'border-gray-200 hover:bg-gray-50'}
														${hasTasks ? 'bg-yellow-50 border-yellow-300' : ''}
													`}
													onClick={() => {
														if (hasTasks) {
															setShowCalendarView(false);
														}
													}}
													title={hasTasks ? `${tasksForDate.length} task(s) on ${date.toLocaleDateString()}` : date.toLocaleDateString()}
												>
													<div className="text-xs font-medium mb-1">
														{date.getDate()}
													</div>
													{hasTasks && (
														<div className="flex flex-wrap gap-0.5">
															{tasksForDate.slice(0, 3).map((task, taskIndex) => (
																<div
																	key={task.id || task.dbId || taskIndex}
																	className={`
																		w-1.5 h-1.5 rounded-full
																		${task.priority === 'high' || task.priority === 'urgent' ? 'bg-red-500' : 
																		  task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}
																	`}
																/>
															))}
															{tasksForDate.length > 3 && (
																<div className="text-[8px] text-muted-foreground">+{tasksForDate.length - 3}</div>
															)}
														</div>
													)}
												</div>
											);
										})}
									</div>
								</div>

								{/* Legend */}
								<div className="flex items-center gap-4 text-xs pt-2 border-t">
									<div className="flex items-center gap-1">
										<div className="w-2 h-2 rounded-full bg-red-500" />
										<Text>High Priority</Text>
									</div>
									<div className="flex items-center gap-1">
										<div className="w-2 h-2 rounded-full bg-yellow-500" />
										<Text>Medium</Text>
									</div>
									<div className="flex items-center gap-1">
										<div className="w-2 h-2 rounded-full bg-green-500" />
										<Text>Low Priority</Text>
									</div>
								</div>
							</div>
						) : (
							<>
								{/* Quick Stats */}
								<div className="grid grid-cols-3 gap-2">
									<div className="p-2 bg-red-50 rounded-lg text-center">
										<Text className="text-lg font-bold text-red-600">{pendingTasks}</Text>
										<Text className="text-xs text-red-600">Pending</Text>
									</div>
									<div className="p-2 bg-blue-50 rounded-lg text-center">
										<Text className="text-lg font-bold text-blue-600">{inProgressTasks}</Text>
										<Text className="text-xs text-blue-600">In Progress</Text>
									</div>
									<div className="p-2 bg-green-50 rounded-lg text-center">
										<Text className="text-lg font-bold text-green-600">
											{isEmployeeControlPanel ? employeeTasks.filter(t => t.status?.toLowerCase() === 'completed').length : todaysData.meetings.length}
										</Text>
										<Text className="text-xs text-green-600">
											{isEmployeeControlPanel ? "Completed" : "Meetings"}
										</Text>
									</div>
								</div>

						{/* Today's Tasks */}
						<div className="space-y-2">
							<Text className="text-sm font-medium">
								{isEmployeeControlPanel ? "📋 Today's Tasks" : "📋 Today's Tasks"}
							</Text>
							{isLoadingTasks ? (
								<div className="text-center py-4">
									<Icon icon="solar:loading-bold-duotone" className="h-5 w-5 animate-spin mx-auto mb-2" />
									<Text className="text-xs text-muted-foreground">Loading tasks...</Text>
								</div>
							) : tasksToDisplay.length === 0 ? (
								<div className="text-center py-4 text-muted-foreground">
									<Text className="text-xs">No tasks for today</Text>
								</div>
							) : (
								<div className="space-y-2 max-h-32 overflow-y-auto">
									{(isEmployeeControlPanel ? tasksToDisplay : tasksToDisplay.slice(0, 3)).map((task) => {
										const taskItem = isEmployeeControlPanel ? (task as Task) : task;
										const taskId = isEmployeeControlPanel ? (taskItem as Task).id || (taskItem as Task).dbId : taskItem.id;
										const taskTitle = isEmployeeControlPanel ? (taskItem as Task).title : taskItem.title;
										const projectName = isEmployeeControlPanel ? (taskItem as Task).projectName : taskItem.project;
										const priority = isEmployeeControlPanel ? (taskItem as Task).priority : taskItem.priority;
										const status = isEmployeeControlPanel ? (taskItem as Task).status : taskItem.status;
										const dueDate = isEmployeeControlPanel ? (taskItem as Task).dueDate : null;
										const dueTime = isEmployeeControlPanel ? null : taskItem.dueTime;

										return (
											<div 
												key={taskId} 
												className="p-2 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
												onClick={() => {
													if (isEmployeeControlPanel && taskId) {
														navigate(`/employee/tasks/${taskId}`);
														setOpen(false);
													}
												}}
											>
												<div className="flex items-start justify-between">
													<div className="flex-1">
														<Text className="text-xs font-medium">{taskTitle}</Text>
														<Text className="text-xs text-muted-foreground">{projectName || "No project"}</Text>
													</div>
													<div className="flex items-center gap-1">
														<Badge className={getPriorityColor(priority || '')}>{getPriorityLabel(priority || '')}</Badge>
														<Badge className={getStatusColor(status || '')}>{getStatusLabel(status || '')}</Badge>
													</div>
												</div>
												<Text className="text-xs text-muted-foreground mt-1">
													Due: {dueDate ? new Date(dueDate).toLocaleDateString() : dueTime || "Not set"}
												</Text>
											</div>
										);
									})}
								</div>
							)}
						</div>

						{/* Upcoming Tasks (Employee only) */}
						{isEmployeeControlPanel && upcomingEmployeeTasks.length > 0 && (
							<div className="space-y-2">
								<Text className="text-sm font-medium">📅 Upcoming Tasks (Next 7 Days)</Text>
								<div className="space-y-2 max-h-24 overflow-y-auto">
									{upcomingEmployeeTasks.map((task) => (
										<div 
											key={task.id || task.dbId} 
											className="p-2 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
											onClick={() => {
												const taskId = task.id || task.dbId;
												if (taskId) {
													const path = getControlPanelPath(`/tasks/${taskId}`, basePath || '/employee');
													navigate(path);
													setOpen(false);
												}
											}}
										>
											<div className="flex items-start justify-between">
												<div className="flex-1">
													<Text className="text-xs font-medium">{task.title}</Text>
													<Text className="text-xs text-muted-foreground">{task.projectName || "No project"}</Text>
												</div>
												<Badge className={getPriorityColor(task.priority || '')}>{getPriorityLabel(task.priority || '')}</Badge>
											</div>
											<Text className="text-xs text-muted-foreground mt-1">
												Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}
											</Text>
										</div>
									))}
								</div>
							</div>
						)}

						{/* Meetings (Non-employee only) */}
						{!isEmployeeControlPanel && (
							<div className="space-y-2">
								<Text className="text-sm font-medium">👥 Meetings</Text>
								<div className="space-y-2">
									{todaysData.meetings.slice(0, 2).map((meeting) => (
										<div key={meeting.id} className="p-2 bg-blue-50 rounded-lg">
											<div className="flex items-center gap-2">
												<Icon icon={getTypeIcon(meeting.type)} size={16} className="text-blue-600" />
												<div className="flex-1">
													<Text className="text-xs font-medium">{meeting.title}</Text>
													<Text className="text-xs text-muted-foreground">{meeting.time}</Text>
												</div>
												<Text className="text-xs text-muted-foreground">{meeting.attendees} people</Text>
											</div>
										</div>
									))}
								</div>
							</div>
						)}

						{/* Milestones (Non-employee only) */}
						{!isEmployeeControlPanel && (
							<div className="space-y-2">
								<Text className="text-sm font-medium">🎯 Milestones</Text>
								<div className="space-y-2">
									{todaysData.milestones.map((milestone) => (
										<div key={milestone.id} className="p-2 bg-orange-50 rounded-lg">
											<div className="flex items-center gap-2">
												<Icon icon="solar:flag-bold-duotone" size={16} className="text-orange-600" />
												<div className="flex-1">
													<Text className="text-xs font-medium">{milestone.title}</Text>
													<Text className="text-xs text-muted-foreground">{milestone.project}</Text>
												</div>
												<Badge
													className={milestone.status === "due" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"}
												>
													{milestone.date}
												</Badge>
											</div>
										</div>
									))}
								</div>
							</div>
						)}

							{/* Today's Tasks */}
							<div className="space-y-2">
								<Text className="text-sm font-medium">
									{isEmployeeControlPanel ? "📋 Today's Tasks" : "📋 Today's Tasks"}
								</Text>
								{isLoadingTasks ? (
									<div className="text-center py-4">
										<Icon icon="solar:loading-bold-duotone" className="h-5 w-5 animate-spin mx-auto mb-2" />
										<Text className="text-xs text-muted-foreground">Loading tasks...</Text>
									</div>
								) : tasksToDisplay.length === 0 ? (
									<div className="text-center py-4 text-muted-foreground">
										<Text className="text-xs">No tasks for today</Text>
									</div>
								) : (
									<div className="space-y-2 max-h-32 overflow-y-auto">
										{(isEmployeeControlPanel ? tasksToDisplay : tasksToDisplay.slice(0, 3)).map((task) => {
											const taskItem = isEmployeeControlPanel ? (task as Task) : task;
											const taskId = isEmployeeControlPanel ? (taskItem as Task).id || (taskItem as Task).dbId : taskItem.id;
											const taskTitle = isEmployeeControlPanel ? (taskItem as Task).title : taskItem.title;
											const projectName = isEmployeeControlPanel ? (taskItem as Task).projectName : taskItem.project;
											const priority = isEmployeeControlPanel ? (taskItem as Task).priority : taskItem.priority;
											const status = isEmployeeControlPanel ? (taskItem as Task).status : taskItem.status;
											const dueDate = isEmployeeControlPanel ? (taskItem as Task).dueDate : null;
											const dueTime = isEmployeeControlPanel ? null : taskItem.dueTime;

											return (
												<div 
													key={taskId} 
													className="p-2 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
													onClick={() => {
														if (isEmployeeControlPanel && taskId) {
															const path = getControlPanelPath(`/tasks/${taskId}`, basePath || '/employee');
															navigate(path);
															setOpen(false);
														}
													}}
												>
													<div className="flex items-start justify-between">
														<div className="flex-1">
															<Text className="text-xs font-medium">{taskTitle}</Text>
															<Text className="text-xs text-muted-foreground">{projectName || "No project"}</Text>
														</div>
														<div className="flex items-center gap-1">
															<Badge className={getPriorityColor(priority || '')}>{getPriorityLabel(priority || '')}</Badge>
															<Badge className={getStatusColor(status || '')}>{getStatusLabel(status || '')}</Badge>
														</div>
													</div>
													<Text className="text-xs text-muted-foreground mt-1">
														Due: {dueDate ? new Date(dueDate).toLocaleDateString() : dueTime || "Not set"}
													</Text>
												</div>
											);
										})}
									</div>
								)}
							</div>

							{/* Upcoming Tasks (Employee only) */}
							{isEmployeeControlPanel && upcomingEmployeeTasks.length > 0 && (
								<div className="space-y-2">
									<Text className="text-sm font-medium">📅 Upcoming Tasks (Next 7 Days)</Text>
									<div className="space-y-2 max-h-24 overflow-y-auto">
										{upcomingEmployeeTasks.map((task) => (
											<div 
												key={task.id || task.dbId} 
												className="p-2 bg-blue-50 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
												onClick={() => {
													const taskId = task.id || task.dbId;
													if (taskId) {
														navigate(`/employee/tasks/${taskId}`);
														setOpen(false);
													}
												}}
											>
												<div className="flex items-start justify-between">
													<div className="flex-1">
														<Text className="text-xs font-medium">{task.title}</Text>
														<Text className="text-xs text-muted-foreground">{task.projectName || "No project"}</Text>
													</div>
													<Badge className={getPriorityColor(task.priority || '')}>{getPriorityLabel(task.priority || '')}</Badge>
												</div>
												<Text className="text-xs text-muted-foreground mt-1">
													Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}
												</Text>
											</div>
										))}
									</div>
								</div>
							)}

							{/* Meetings (Non-employee only) */}
							{!isEmployeeControlPanel && (
								<div className="space-y-2">
									<Text className="text-sm font-medium">👥 Meetings</Text>
									<div className="space-y-2">
										{todaysData.meetings.slice(0, 2).map((meeting) => (
											<div key={meeting.id} className="p-2 bg-blue-50 rounded-lg">
												<div className="flex items-center gap-2">
													<Icon icon={getTypeIcon(meeting.type)} size={16} className="text-blue-600" />
													<div className="flex-1">
														<Text className="text-xs font-medium">{meeting.title}</Text>
														<Text className="text-xs text-muted-foreground">{meeting.time}</Text>
													</div>
													<Text className="text-xs text-muted-foreground">{meeting.attendees} people</Text>
												</div>
											</div>
										))}
									</div>
								</div>
							)}

							{/* Milestones (Non-employee only) */}
							{!isEmployeeControlPanel && (
								<div className="space-y-2">
									<Text className="text-sm font-medium">🎯 Milestones</Text>
									<div className="space-y-2">
										{todaysData.milestones.map((milestone) => (
											<div key={milestone.id} className="p-2 bg-orange-50 rounded-lg">
												<div className="flex items-center gap-2">
													<Icon icon="solar:flag-bold-duotone" size={16} className="text-orange-600" />
													<div className="flex-1">
														<Text className="text-xs font-medium">{milestone.title}</Text>
														<Text className="text-xs text-muted-foreground">{milestone.project}</Text>
													</div>
													<Badge
														className={milestone.status === "due" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"}
													>
														{milestone.date}
													</Badge>
												</div>
											</div>
										))}
									</div>
								</div>
							)}
						</>
						)}

						{/* Actions */}
						<div className="flex gap-2 pt-2 border-t">
							{isEmployeeControlPanel ? (
								<Button 
									variant="outline" 
									size="sm" 
									className="flex-1"
									onClick={() => {
										const path = getControlPanelPath("/tasks", basePath || '/employee');
										navigate(path);
										setOpen(false);
									}}
								>
									<Icon icon="solar:checklist-bold-duotone" size={14} className="mr-1" />
									My Tasks
								</Button>
							) : (
								<Button 
									variant="outline" 
									size="sm" 
									className="flex-1"
									onClick={() => {
										const path = getControlPanelPath("/projects/tasks", basePath);
										navigate(path);
										setOpen(false);
									}}
								>
									<Icon icon="solar:calendar-add-bold-duotone" size={14} className="mr-1" />
									Add Task
								</Button>
							)}
							<Button 
								variant="outline" 
								size="sm" 
								className="flex-1"
								onClick={() => {
									if (isEmployeeControlPanel) {
										const path = getControlPanelPath("/tasks", basePath || '/employee');
										navigate(path);
									} else {
										const path = getControlPanelPath("/calendar", basePath);
										navigate(path);
									}
									setOpen(false);
								}}
							>
								<Icon icon="solar:calendar-bold-duotone" size={14} className="mr-1" />
								{isEmployeeControlPanel ? "View All Tasks" : "View Calendar"}
							</Button>
						</div>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}

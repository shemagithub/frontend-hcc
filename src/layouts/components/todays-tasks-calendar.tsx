import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Text } from "@/ui/typography";
import { useState } from "react";
import { useNavigate } from "react-router";

// Mock data for today's tasks and calendar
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
	const navigate = useNavigate();

	const getPriorityColor = (priority: string) => {
		switch (priority) {
			case "high":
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
		switch (status) {
			case "pending":
				return "bg-gray-100 text-gray-800";
			case "in-progress":
				return "bg-blue-100 text-blue-800";
			case "completed":
				return "bg-green-100 text-green-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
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

	const pendingTasks = todaysData.tasks.filter((task) => task.status === "pending").length;
	const inProgressTasks = todaysData.tasks.filter((task) => task.status === "in-progress").length;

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
			<PopoverContent className="w-80 p-0" align="end">
				<div className="p-4">
					<div className="space-y-4">
						{/* Header */}
						<div className="flex items-center justify-between">
							<Text className="font-semibold">📅 Today's Schedule</Text>
							<Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
								<Icon icon="solar:close-circle-bold-duotone" size={16} />
							</Button>
						</div>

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
								<Text className="text-lg font-bold text-green-600">{todaysData.meetings.length}</Text>
								<Text className="text-xs text-green-600">Meetings</Text>
							</div>
						</div>

						{/* Today's Tasks */}
						<div className="space-y-2">
							<Text className="text-sm font-medium">📋 Today's Tasks</Text>
							<div className="space-y-2 max-h-32 overflow-y-auto">
								{todaysData.tasks.slice(0, 3).map((task) => (
									<div key={task.id} className="p-2 bg-gray-50 rounded-lg">
										<div className="flex items-start justify-between">
											<div className="flex-1">
												<Text className="text-xs font-medium">{task.title}</Text>
												<Text className="text-xs text-muted-foreground">{task.project}</Text>
											</div>
											<div className="flex items-center gap-1">
												<Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
												<Badge className={getStatusColor(task.status)}>{task.status}</Badge>
											</div>
										</div>
										<Text className="text-xs text-muted-foreground mt-1">Due: {task.dueTime}</Text>
									</div>
								))}
							</div>
						</div>

						{/* Meetings */}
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

						{/* Milestones */}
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

						{/* Actions */}
						<div className="flex gap-2 pt-2 border-t">
							<Button 
								variant="outline" 
								size="sm" 
								className="flex-1"
								onClick={() => {
									navigate("/projects/tasks");
									setOpen(false);
								}}
							>
								<Icon icon="solar:calendar-add-bold-duotone" size={14} className="mr-1" />
								Add Task
							</Button>
							<Button 
								variant="outline" 
								size="sm" 
								className="flex-1"
								onClick={() => {
									navigate("/calendar");
									setOpen(false);
								}}
							>
								<Icon icon="solar:calendar-bold-duotone" size={14} className="mr-1" />
								View Calendar
							</Button>
						</div>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}

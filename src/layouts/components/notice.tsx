import CyanBlur from "@/assets/images/background/cyan-blur.png";
import RedBlur from "@/assets/images/background/red-blur.png";
import { AvatarGroup } from "@/components/avatar-group";
import { Icon } from "@/components/icon";
import { Avatar, AvatarImage } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { ScrollArea } from "@/ui/scroll-area";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Text } from "@/ui/typography";
import { faker } from "@faker-js/faker";
import { type CSSProperties, useState, useEffect } from "react";
import { useStaffInfo } from "@/store/staffStore";
import taskService from "@/api/services/taskService";
import employeeRequestService from "@/api/services/employeeRequestService";
import leaveRequestService from "@/api/services/leaveRequestService";
import { getConversations } from "@/api/services/messengerService";
import { toast } from "sonner";

// Helper function to format time ago
const formatTimeAgo = (date: string | Date | null | undefined): string => {
	if (!date) return "Unknown time";
	
	const now = new Date();
	const past = new Date(date);
	const diffMs = now.getTime() - past.getTime();
	const diffMins = Math.floor(diffMs / 60000);
	const diffHours = Math.floor(diffMs / 3600000);
	const diffDays = Math.floor(diffMs / 86400000);

	if (diffMins < 1) return "Just now";
	if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? "min" : "mins"} ago`;
	if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
	if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? "day" : "days"} ago`;
	
	// For older dates, show the date
	return past.toLocaleDateString();
};

export default function NoticeButton() {
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [count, setCount] = useState(0);
	const staff = useStaffInfo();

	// Fetch notifications count when drawer opens
	useEffect(() => {
		if (drawerOpen && staff.id) {
			// Count will be updated by NoticeTab component
		}
	}, [drawerOpen, staff.id]);

	const style: CSSProperties = {
		backdropFilter: "blur(20px)",
		backgroundImage: `url("${CyanBlur}"), url("${RedBlur}")`,
		backgroundRepeat: "no-repeat, no-repeat",
		backgroundPosition: "right top, left bottom",
		backgroundSize: "50%, 50%",
	};

	return (
		<>
			<div className="relative" onClick={() => setDrawerOpen(true)}>
				<Button variant="ghost" size="icon" className="rounded-full" onClick={() => setDrawerOpen(true)}>
					<Icon icon="solar:bell-bing-bold-duotone" size={24} />
				</Button>
				{count > 0 && (
					<Badge variant="destructive" shape="circle" className="absolute -right-2 -top-2">
						{count}
					</Badge>
				)}
			</div>
			<Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
				<SheetContent side="right" className="sm:max-w-md p-0 [&>button]:hidden flex flex-col" style={style}>
					<SheetHeader className="flex flex-row items-center justify-between p-4 h-16 shrink-0">
						<SheetTitle>Notifications</SheetTitle>
						<Button
							variant="ghost"
							size="icon"
							className="rounded-full text-primary"
							onClick={() => {
								setCount(0);
								setDrawerOpen(false);
							}}
						>
							<Icon icon="solar:check-read-broken" size={20} />
						</Button>
					</SheetHeader>
					<div className="px-4 flex-1 overflow-hidden">
						<NoticeTab onCountChange={setCount} />
					</div>
					<SheetFooter className="flex flex-row h-16 w-full items-center justify-between p-4 shrink-0">
						<Button variant="outline" className="flex-1 mr-2">
							Archive all
						</Button>
						<Button className="flex-1 ml-2">Mark all as read</Button>
					</SheetFooter>
				</SheetContent>
			</Sheet>
		</>
	);
}

interface NoticeTabProps {
	onCountChange?: (count: number) => void;
}

function NoticeTab({ onCountChange }: NoticeTabProps) {
	const staff = useStaffInfo();
	const [isLoading, setIsLoading] = useState(false);
	const [allNotifications, setAllNotifications] = useState<any[]>([]);
	const [inboxNotifications, setInboxNotifications] = useState<any[]>([]);
	const [teamNotifications, setTeamNotifications] = useState<any[]>([]);

	// Fetch notifications for logged-in user
	useEffect(() => {
		if (staff.id) {
			loadNotifications();
		}
	}, [staff.id]);

	const loadNotifications = async () => {
		if (!staff.id) return;
		
		try {
			setIsLoading(true);
			const notifications: any[] = [];

			// Fetch tasks assigned to the logged-in user
			try {
				const tasksResponse = await taskService.getTasks({ assigneeId: staff.id, limit: 50 });
				const tasks = tasksResponse.data || [];
				
				tasks.forEach((task: any) => {
					notifications.push({
						id: `task-${task.id || task.dbId}`,
						type: "task",
						user: "System",
						action: "assigned you a task",
						target: task.title,
						targetType: "task",
						time: formatTimeAgo(task.createdAt || task.dueDate),
						department: task.projectName || "Projects",
						taskTitle: task.title,
						dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "N/A",
						tags: task.tags || [],
						assignees: 1,
						hasAvatar: false,
						priority: task.priority,
						status: task.status,
					});
				});
			} catch (error: any) {
				console.error("Error loading tasks:", error);
			}

			// Fetch employee requests for the logged-in user
			try {
				const requestsResponse = await employeeRequestService.getEmployeeRequests({ staffId: staff.id, limit: 50 });
				const requests = requestsResponse.data || [];
				
				requests.forEach((request: any) => {
					if (request.status === "approved" || request.status === "rejected") {
						notifications.push({
							id: `request-${request.id || request.dbId}`,
							type: request.status === "approved" ? "success" : "user_request",
							user: request.approvedByName || "Administrator",
							action: request.status === "approved" ? "approved your request" : "rejected your request",
							target: request.title,
							targetType: "request",
							time: formatTimeAgo(request.approvalDate || request.updatedAt || request.createdAt),
							department: request.projectName || request.departmentName || "Requests",
							message: request.status === "approved" 
								? `Your ${request.requestType} request "${request.title}" has been approved.`
								: `Your ${request.requestType} request "${request.title}" was rejected.`,
							hasAvatar: true,
							hasActions: request.status === "rejected",
						});
					}
				});
			} catch (error: any) {
				console.error("Error loading employee requests:", error);
			}

			// Fetch leave requests for the logged-in user
			try {
				const leaveResponse = await leaveRequestService.getLeaveRequests({ staffId: staff.id, limit: 50 });
				const leaveRequests = leaveResponse.data || [];
				
				leaveRequests.forEach((leave: any) => {
					if (leave.status === "approved" || leave.status === "rejected") {
						notifications.push({
							id: `leave-${leave.id || leave.dbId}`,
							type: leave.status === "approved" ? "success" : "user_request",
							user: leave.approvedByName || "Administrator",
							action: leave.status === "approved" ? "approved your leave request" : "rejected your leave request",
							target: `${leave.leaveType} Leave`,
							targetType: "leave",
							time: formatTimeAgo(leave.approvalDate || leave.updatedAt || leave.createdAt),
							department: leave.departmentName || "Leave Requests",
							message: leave.status === "approved"
								? `Your ${leave.leaveType} leave request has been approved.`
								: `Your ${leave.leaveType} leave request was rejected.`,
							hasAvatar: true,
							hasActions: leave.status === "rejected",
						});
					}
				});
			} catch (error: any) {
				console.error("Error loading leave requests:", error);
			}

			// Fetch conversations/messages for the logged-in user
			try {
				const conversations = await getConversations();
				
				conversations.forEach((conv: any) => {
					if (conv.unreadCount > 0 && conv.lastMessage) {
						notifications.push({
							id: `message-${conv.id}`,
							type: "mention",
							user: `${conv.participant.firstName} ${conv.participant.lastName}`.trim() || conv.participant.email,
							action: "sent you a message",
							target: "",
							targetType: "",
							time: formatTimeAgo(conv.lastMessage.timestamp || conv.lastActivity),
							department: conv.participant.department || "Messages",
							message: conv.lastMessage.content,
							hasAvatar: true,
							hasReply: true,
						});
					}
				});
			} catch (error: any) {
				console.error("Error loading conversations:", error);
			}

			// Sort notifications by time (newest first)
			notifications.sort((a, b) => {
				const timeA = new Date(a.time).getTime();
				const timeB = new Date(b.time).getTime();
				return timeB - timeA;
			});

			setAllNotifications(notifications);
			
			// Inbox notifications (personal notifications)
			const inbox = notifications.filter(n => 
				n.type === "task" || 
				n.type === "success" || 
				n.type === "user_request" ||
				n.type === "mention"
			);
			setInboxNotifications(inbox);
			
			// Team notifications (team-related notifications)
			const team = notifications.filter(n => 
				n.type === "mention" ||
				n.department !== "Requests" && n.department !== "Leave Requests"
			);
			setTeamNotifications(team);

			// Update count
			if (onCountChange) {
				onCountChange(notifications.length);
			}
		} catch (error: any) {
			console.error("Error loading notifications:", error);
			toast.error("Failed to load notifications");
		} finally {
			setIsLoading(false);
		}
	};

	const renderNotification = (notification: any) => {
		const getFileIcon = (type: string) => {
			switch (type) {
				case "ppt":
					return "local:file-ppt";
				case "excel":
					return "local:file-excel";
				case "word":
					return "local:file-word";
				case "svg":
					return "local:file-img";
				case "figma":
					return "local:file-psd";
				default:
					return "local:file";
			}
		};

		const getTagColor = (tag: string) => {
			switch (tag) {
				case "Client-Request":
					return "bg-purple-100 text-purple-700";
				case "Figma":
					return "bg-orange-100 text-orange-700";
				case "Redesign":
					return "bg-gray-100 text-gray-700";
				case "Improvement":
					return "bg-green-100 text-green-700";
				case "Bug":
					return "bg-red-100 text-red-700";
				default:
					return "bg-gray-100 text-gray-700";
			}
		};

		return (
			<div key={notification.id} className="flex items-start space-x-3 py-4 border-b border-border last:border-b-0">
				{notification.hasAvatar ? (
					<div className="relative">
						<div className="w-10 h-10 rounded-full bg-bg-neutral flex items-center justify-center text-sm font-medium">
							{notification.user ? notification.user.charAt(0).toUpperCase() : "U"}
						</div>
						<div className="absolute bottom-1 -right-1 w-2 h-2 bg-green-500 rounded-full border-2" />
					</div>
				) : notification.isSuccess || notification.type === "success" ? (
					<div className="w-10 h-10 rounded-full bg-bg-neutral flex items-center justify-center">
						<Badge shape="circle" variant="success">
							<Icon icon="solar:check-circle-bold" size={20} />
						</Badge>
					</div>
				) : (
					<div className="w-10 h-10 rounded-full bg-bg-neutral flex items-center justify-center">
						<Icon icon="solar:task-bold-duotone" size={20} />
					</div>
				)}

				<div className="flex-1 min-w-0">
					<div className="flex items-center justify-between">
						<div className="flex-1">
							{notification.type === "success" || notification.type === "view_allowed" ? (
								<Text>{notification.message || notification.status}</Text>
							) : (
								<Text variant="subTitle2">
									<Text variant="subTitle2">{notification.user}</Text>
									<Text variant="subTitle2" color="secondary">
										{" "}
										{notification.action}{" "}
									</Text>
									{notification.target && (
										<Text variant="subTitle2" color="primary">
											{notification.target}
										</Text>
									)}
									{notification.targetType && (
										<Text variant="subTitle2" color="secondary">
											{" "}
											{notification.targetType}
										</Text>
									)}
									{notification.targetDate && (
										<Text variant="subTitle2" color="secondary">
											{" "}
											to {notification.targetDate}
										</Text>
									)}
								</Text>
							)}
							<div className="flex items-center space-x-2 mt-1">
								<Text variant="subTitle2" color="secondary">
									{notification.time}
								</Text>
								{notification.department && (
									<>
										<Text variant="caption" color="secondary">
											•
										</Text>
										<Text variant="caption" color="secondary">
											{notification.department}
										</Text>
									</>
								)}
							</div>
						</div>
					</div>

					{/* Message */}
					{notification.message && notification.type !== "success" && (
						<div className="mt-3 p-3 bg-bg-neutral rounded-lg">
							<Text variant="caption">{notification.message}</Text>
						</div>
					)}

					{/* Task */}
					{notification.taskTitle && (
						<div className="mt-3 p-3 bg-bg-neutral rounded-lg">
							<div className="flex items-center justify-between">
								<div className="flex-1">
									<Text variant="subTitle2">{notification.taskTitle}</Text>
									<Text variant="caption" color="secondary">
										Due Date: {notification.dueDate}
									</Text>
									{notification.tags && notification.tags.length > 0 && (
										<div className="flex items-center space-x-2 mt-2">
											{notification.tags.map((tag: string) => (
												<span key={tag} className={`px-2 py-1 rounded-full text-xs ${getTagColor(tag)}`}>
													{tag}
												</span>
											))}
										</div>
									)}
								</div>
							</div>
						</div>
					)}

					{/* Actions */}
					{notification.hasActions && (
						<div className="mt-3 flex space-x-2">
							<Button size="sm">View Details</Button>
							<Button variant="outline" size="sm">Dismiss</Button>
						</div>
					)}

					{/* Reply */}
					{notification.hasReply && (
						<div className="mt-3">
							<div className="flex items-center space-x-2">
								<Input placeholder="Reply " />
								<Button variant="ghost" size="sm">
									<Icon icon="solar:gallery-linear" size={16} />
								</Button>
							</div>
						</div>
					)}
				</div>
			</div>
		);
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-8">
				<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin" />
				<Text className="ml-2 text-sm text-muted-foreground">Loading notifications...</Text>
			</div>
		);
	}

	return (
		<Tabs defaultValue="all" className="w-full h-full flex flex-col">
			<TabsList className="gap-2 w-full flex justify-between items-center shrink-0">
				<TabsTrigger value="all" className="flex items-center gap-1">
					<span>All</span>
					<Badge variant="default">{allNotifications.length}</Badge>
				</TabsTrigger>
				<TabsTrigger value="inbox" className="flex items-center gap-1">
					<span>Inbox</span>
					<Badge variant="info">{inboxNotifications.length}</Badge>
				</TabsTrigger>
				<TabsTrigger value="team" className="flex items-center gap-1">
					<span>Team</span>
					<Badge variant="success">{teamNotifications.length}</Badge>
				</TabsTrigger>
			</TabsList>

			<TabsContent value="all" className="flex-1 overflow-hidden">
				<ScrollArea className="h-full">
					<div className="space-y-0">
						{allNotifications.length === 0 ? (
							<div className="text-center py-8">
								<Text className="text-sm text-muted-foreground">No notifications</Text>
							</div>
						) : (
							allNotifications.map(renderNotification)
						)}
					</div>
				</ScrollArea>
			</TabsContent>

			<TabsContent value="inbox" className="flex-1 overflow-hidden">
				<ScrollArea className="h-full">
					<div className="space-y-0">
						{inboxNotifications.length === 0 ? (
							<div className="text-center py-8">
								<Text className="text-sm text-muted-foreground">No inbox notifications</Text>
							</div>
						) : (
							inboxNotifications.map(renderNotification)
						)}
					</div>
				</ScrollArea>
			</TabsContent>

			<TabsContent value="team" className="flex-1 overflow-hidden">
				<ScrollArea className="h-full">
					<div className="space-y-0">
						{teamNotifications.length === 0 ? (
							<div className="text-center py-8">
								<Text className="text-sm text-muted-foreground">No team notifications</Text>
							</div>
						) : (
							teamNotifications.map(renderNotification)
						)}
					</div>
				</ScrollArea>
			</TabsContent>
		</Tabs>
	);
}

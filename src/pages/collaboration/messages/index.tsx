import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Avatar } from "@/ui/avatar";
import { useState } from "react";

// Mock data for messages and notifications
const messagesData = [
	{
		id: "1",
		sender: "John Smith",
		senderAvatar: "/avatars/avatar-1.png",
		recipient: "Sarah Wilson",
		subject: "Project Update - Highway Construction",
		message:
			"Hi Sarah, I wanted to update you on the progress of the highway construction project. We've completed 75% of the foundation work and are on track to meet the deadline.",
		timestamp: "2024-02-14 10:30 AM",
		project: "Highway Construction Phase 1",
		priority: "Normal",
		status: "Unread",
		attachments: ["progress_report.pdf", "site_photos.zip"],
	},
	{
		id: "2",
		sender: "Mike Johnson",
		senderAvatar: "/avatars/avatar-2.png",
		recipient: "All Team Members",
		subject: "Weekly Team Meeting - Tomorrow 2 PM",
		message:
			"Reminder: We have our weekly team meeting tomorrow at 2 PM in the conference room. Please prepare your project updates and any issues you'd like to discuss.",
		timestamp: "2024-02-14 09:15 AM",
		project: "General",
		priority: "High",
		status: "Read",
		attachments: ["meeting_agenda.docx"],
	},
	{
		id: "3",
		sender: "David Chen",
		senderAvatar: "/avatars/avatar-3.png",
		recipient: "Project Managers",
		subject: "Budget Alert - Bridge Renovation Project",
		message:
			"Attention: The Bridge Renovation Project has exceeded its budget by 15%. We need to review expenses and adjust the remaining budget allocation.",
		timestamp: "2024-02-14 08:45 AM",
		project: "Bridge Renovation Project",
		priority: "Urgent",
		status: "Unread",
		attachments: ["budget_report.xlsx", "expense_breakdown.pdf"],
	},
	{
		id: "4",
		sender: "Sarah Wilson",
		senderAvatar: "/avatars/avatar-4.png",
		recipient: "John Smith",
		subject: "Re: Project Update - Highway Construction",
		message:
			"Thanks for the update, John. The progress looks great! I'll review the attached documents and get back to you with any questions.",
		timestamp: "2024-02-14 11:20 AM",
		project: "Highway Construction Phase 1",
		priority: "Normal",
		status: "Read",
		attachments: [],
	},
	{
		id: "5",
		sender: "System",
		senderAvatar: "/avatars/system.png",
		recipient: "All Users",
		subject: "System Maintenance - Sunday 2 AM",
		message:
			"Scheduled system maintenance will occur on Sunday, February 18th from 2:00 AM to 4:00 AM. The system will be temporarily unavailable during this time.",
		timestamp: "2024-02-14 07:00 AM",
		project: "System",
		priority: "Normal",
		status: "Read",
		attachments: [],
	},
];

const notificationsData = [
	{
		id: "1",
		type: "Task Assigned",
		title: "New Task Assigned",
		message: "You have been assigned to 'Site Inspection' for Highway Construction Phase 1",
		timestamp: "2024-02-14 12:30 PM",
		project: "Highway Construction Phase 1",
		priority: "Normal",
		status: "Unread",
		actionRequired: true,
	},
	{
		id: "2",
		type: "Milestone Reached",
		title: "Milestone Completed",
		message: "Foundation Work milestone has been completed for Bridge Renovation Project",
		timestamp: "2024-02-14 11:45 AM",
		project: "Bridge Renovation Project",
		priority: "Normal",
		status: "Read",
		actionRequired: false,
	},
	{
		id: "3",
		type: "Budget Alert",
		title: "Budget Exceeded",
		message: "Bridge Renovation Project has exceeded budget by 15%",
		timestamp: "2024-02-14 08:45 AM",
		project: "Bridge Renovation Project",
		priority: "High",
		status: "Unread",
		actionRequired: true,
	},
	{
		id: "4",
		type: "Deadline Reminder",
		title: "Deadline Approaching",
		message: "Road Maintenance Program deadline is in 3 days",
		timestamp: "2024-02-14 10:15 AM",
		project: "Road Maintenance Program",
		priority: "High",
		status: "Unread",
		actionRequired: true,
	},
	{
		id: "5",
		type: "System Update",
		title: "System Update Available",
		message: "A new system update is available. Click to install.",
		timestamp: "2024-02-14 09:00 AM",
		project: "System",
		priority: "Normal",
		status: "Read",
		actionRequired: false,
	},
];

const projects = [
	"All Projects",
	"Highway Construction Phase 1",
	"Bridge Renovation Project",
	"Road Maintenance Program",
	"New Infrastructure Development",
];
const priorities = ["All Priorities", "Urgent", "High", "Normal", "Low"];
const types = ["All Types", "Task Assigned", "Milestone Reached", "Budget Alert", "Deadline Reminder", "System Update"];

export default function MessagesNotifications() {
	const [activeTab, setActiveTab] = useState("messages");
	const [searchTerm, setSearchTerm] = useState("");
	const [projectFilter, setProjectFilter] = useState("All Projects");
	const [priorityFilter, setPriorityFilter] = useState("All Priorities");
	const [typeFilter, setTypeFilter] = useState("All Types");
	const [showCompose, setShowCompose] = useState(false);
	const [selectedMessage, setSelectedMessage] = useState<string | null>(null);

	// Filter messages
	const filteredMessages = messagesData.filter((message) => {
		const matchesSearch =
			message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
			message.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
			message.sender.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesProject = projectFilter === "All Projects" || message.project === projectFilter;
		const matchesPriority = priorityFilter === "All Priorities" || message.priority === priorityFilter;

		return matchesSearch && matchesProject && matchesPriority;
	});

	// Filter notifications
	const filteredNotifications = notificationsData.filter((notification) => {
		const matchesSearch =
			notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			notification.message.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesProject = projectFilter === "All Projects" || notification.project === projectFilter;
		const matchesPriority = priorityFilter === "All Priorities" || notification.priority === priorityFilter;
		const matchesType = typeFilter === "All Types" || notification.type === typeFilter;

		return matchesSearch && matchesProject && matchesPriority && matchesType;
	});

	const getPriorityColor = (priority: string) => {
		switch (priority) {
			case "Urgent":
				return "bg-red-100 text-red-800";
			case "High":
				return "bg-orange-100 text-orange-800";
			case "Normal":
				return "bg-blue-100 text-blue-800";
			case "Low":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getTypeIcon = (type: string) => {
		switch (type) {
			case "Task Assigned":
				return "solar:check-circle-bold-duotone";
			case "Milestone Reached":
				return "solar:flag-bold-duotone";
			case "Budget Alert":
				return "solar:danger-triangle-bold-duotone";
			case "Deadline Reminder":
				return "solar:clock-circle-bold-duotone";
			case "System Update":
				return "solar:settings-bold-duotone";
			default:
				return "solar:bell-bold-duotone";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Messages & Notifications
					</Title>
					<Text className="text-muted-foreground">Internal communication and real-time alerts for your team</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowCompose(true)} className="flex items-center gap-2">
						<Icon icon="solar:pen-new-square-bold-duotone" size={20} />
						Compose Message
					</Button>
					<Button className="flex items-center gap-2">
						<Icon icon="solar:settings-bold-duotone" size={20} />
						Notification Settings
					</Button>
				</div>
			</div>

			{/* Tabs */}
			<div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
				<Button
					variant={activeTab === "messages" ? "default" : "ghost"}
					onClick={() => setActiveTab("messages")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:chat-round-bold-duotone" size={16} />
					Messages ({filteredMessages.length})
				</Button>
				<Button
					variant={activeTab === "notifications" ? "default" : "ghost"}
					onClick={() => setActiveTab("notifications")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:bell-bold-duotone" size={16} />
					Notifications ({filteredNotifications.filter((n) => n.status === "Unread").length})
				</Button>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search messages or notifications..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={projectFilter} onValueChange={setProjectFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Project" />
							</SelectTrigger>
							<SelectContent>
								{projects.map((project) => (
									<SelectItem key={project} value={project}>
										{project}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={priorityFilter} onValueChange={setPriorityFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Priority" />
							</SelectTrigger>
							<SelectContent>
								{priorities.map((priority) => (
									<SelectItem key={priority} value={priority}>
										{priority}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{activeTab === "notifications" && (
							<Select value={typeFilter} onValueChange={setTypeFilter}>
								<SelectTrigger className="w-full md:w-40">
									<SelectValue placeholder="Type" />
								</SelectTrigger>
								<SelectContent>
									{types.map((type) => (
										<SelectItem key={type} value={type}>
											{type}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						)}
					</div>
				</CardContent>
			</Card>

			{/* Messages Tab */}
			{activeTab === "messages" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:chat-round-bold-duotone" size={20} />
							Messages ({filteredMessages.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Sender</TableHead>
										<TableHead>Subject</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Priority</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Timestamp</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredMessages.map((message) => (
										<TableRow key={message.id} className={message.status === "Unread" ? "bg-blue-50" : ""}>
											<TableCell>
												<div className="flex items-center gap-3">
													<Avatar className="h-8 w-8">
														<img src={message.senderAvatar} alt={message.sender} />
													</Avatar>
													<div>
														<Text className="font-medium">{message.sender}</Text>
														<Text variant="body2" className="text-muted-foreground">
															to {message.recipient}
														</Text>
													</div>
												</div>
											</TableCell>
											<TableCell>
												<div>
													<Text className="font-semibold">{message.subject}</Text>
													<Text variant="body2" className="text-muted-foreground line-clamp-1">
														{message.message}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{message.project}</Text>
											</TableCell>
											<TableCell>
												<Badge className={getPriorityColor(message.priority)}>{message.priority}</Badge>
											</TableCell>
											<TableCell>
												<Badge
													className={
														message.status === "Unread" ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800"
													}
												>
													{message.status}
												</Badge>
											</TableCell>
											<TableCell>
												<Text variant="body2" className="text-muted-foreground">
													{message.timestamp}
												</Text>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button
														variant="ghost"
														size="sm"
														title="View Message"
														onClick={() => setSelectedMessage(message.id)}
													>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Reply">
														<Icon icon="solar:reply-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Forward">
														<Icon icon="solar:forward-bold-duotone" size={16} />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Notifications Tab */}
			{activeTab === "notifications" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:bell-bold-duotone" size={20} />
							Notifications ({filteredNotifications.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{filteredNotifications.map((notification) => (
								<div
									key={notification.id}
									className={`p-4 border rounded-lg ${notification.status === "Unread" ? "bg-blue-50 border-blue-200" : "bg-white"}`}
								>
									<div className="flex items-start gap-4">
										<div className="flex-shrink-0">
											<div
												className={`p-2 rounded-full ${notification.priority === "Urgent" ? "bg-red-100" : notification.priority === "High" ? "bg-orange-100" : "bg-blue-100"}`}
											>
												<Icon
													icon={getTypeIcon(notification.type)}
													size={20}
													className={
														notification.priority === "Urgent"
															? "text-red-600"
															: notification.priority === "High"
																? "text-orange-600"
																: "text-blue-600"
													}
												/>
											</div>
										</div>
										<div className="flex-1">
											<div className="flex items-center justify-between">
												<div>
													<Text className="font-semibold">{notification.title}</Text>
													<Text variant="body2" className="text-muted-foreground">
														{notification.message}
													</Text>
												</div>
												<div className="flex items-center gap-2">
													<Badge className={getPriorityColor(notification.priority)}>{notification.priority}</Badge>
													{notification.actionRequired && (
														<Badge className="bg-yellow-100 text-yellow-800">Action Required</Badge>
													)}
												</div>
											</div>
											<div className="flex items-center justify-between mt-2">
												<div className="flex items-center gap-4">
													<Text variant="body2" className="text-muted-foreground">
														{notification.project}
													</Text>
													<Text variant="body2" className="text-muted-foreground">
														{notification.timestamp}
													</Text>
												</div>
												<div className="flex items-center gap-2">
													<Button variant="ghost" size="sm">
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm">
														<Icon icon="solar:check-circle-bold-duotone" size={16} />
													</Button>
												</div>
											</div>
										</div>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Compose Message Modal */}
			{showCompose && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Compose Message
								<Button variant="ghost" size="sm" onClick={() => setShowCompose(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">To *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select recipient" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="all">All Team Members</SelectItem>
												<SelectItem value="managers">Project Managers</SelectItem>
												<SelectItem value="john">John Smith</SelectItem>
												<SelectItem value="sarah">Sarah Wilson</SelectItem>
											</SelectContent>
										</Select>
									</div>
									<div>
										<Text className="font-medium mb-2">Project</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select project" />
											</SelectTrigger>
											<SelectContent>
												{projects.slice(1).map((project) => (
													<SelectItem key={project} value={project}>
														{project}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Subject *</Text>
									<Input placeholder="Enter message subject" />
								</div>
								<div>
									<Text className="font-medium mb-2">Message *</Text>
									<textarea
										className="w-full h-32 p-3 border rounded-md resize-none"
										placeholder="Type your message here..."
									/>
								</div>
								<div>
									<Text className="font-medium mb-2">Priority</Text>
									<Select>
										<SelectTrigger>
											<SelectValue placeholder="Select priority" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="low">Low</SelectItem>
											<SelectItem value="normal">Normal</SelectItem>
											<SelectItem value="high">High</SelectItem>
											<SelectItem value="urgent">Urgent</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowCompose(false)}>
										Cancel
									</Button>
									<Button onClick={() => setShowCompose(false)}>Send Message</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

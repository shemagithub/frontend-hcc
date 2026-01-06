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

// Mock data for support tickets
const supportTickets = [
	{
		id: "TICKET-001",
		title: "Unable to create new project",
		description:
			"I'm getting an error when trying to create a new project. The form keeps showing validation errors even though I've filled all required fields.",
		status: "Open",
		priority: "High",
		category: "Technical Issue",
		submittedBy: "John Smith",
		submittedByEmail: "john.smith@company.com",
		assignedTo: "Sarah Wilson",
		assignedToAvatar: "/avatars/avatar-2.png",
		createdAt: "2024-02-14 10:30 AM",
		lastUpdated: "2024-02-14 11:15 AM",
		attachments: ["error_screenshot.png", "project_form_data.json"],
		messages: [
			{
				id: "1",
				author: "John Smith",
				authorType: "Customer",
				message:
					"I'm getting an error when trying to create a new project. The form keeps showing validation errors even though I've filled all required fields.",
				timestamp: "2024-02-14 10:30 AM",
			},
			{
				id: "2",
				author: "Sarah Wilson",
				authorType: "Support Agent",
				message:
					"Hi John, I can see the issue. It looks like there's a validation problem with the project form. Let me investigate this and get back to you shortly.",
				timestamp: "2024-02-14 11:15 AM",
			},
		],
	},
	{
		id: "TICKET-002",
		title: "Integration with QuickBooks not working",
		description: "The QuickBooks integration has stopped syncing data. Last successful sync was 3 days ago.",
		status: "In Progress",
		priority: "Medium",
		category: "Integration Issue",
		submittedBy: "Mike Johnson",
		submittedByEmail: "mike.johnson@company.com",
		assignedTo: "David Chen",
		assignedToAvatar: "/avatars/avatar-3.png",
		createdAt: "2024-02-13 02:15 PM",
		lastUpdated: "2024-02-14 09:45 AM",
		attachments: ["quickbooks_logs.txt"],
		messages: [
			{
				id: "1",
				author: "Mike Johnson",
				authorType: "Customer",
				message: "The QuickBooks integration has stopped syncing data. Last successful sync was 3 days ago.",
				timestamp: "2024-02-13 02:15 PM",
			},
			{
				id: "2",
				author: "David Chen",
				authorType: "Support Agent",
				message:
					"I've identified the issue. There's a problem with the API credentials. I'm working on fixing this now.",
				timestamp: "2024-02-14 09:45 AM",
			},
		],
	},
	{
		id: "TICKET-003",
		title: "Request for additional user licenses",
		description: "We need to add 5 more users to our team. Can you help us upgrade our plan?",
		status: "Resolved",
		priority: "Low",
		category: "Billing Question",
		submittedBy: "Lisa Brown",
		submittedByEmail: "lisa.brown@company.com",
		assignedTo: "Sarah Wilson",
		assignedToAvatar: "/avatars/avatar-2.png",
		createdAt: "2024-02-12 11:20 AM",
		lastUpdated: "2024-02-13 03:30 PM",
		attachments: [],
		messages: [
			{
				id: "1",
				author: "Lisa Brown",
				authorType: "Customer",
				message: "We need to add 5 more users to our team. Can you help us upgrade our plan?",
				timestamp: "2024-02-12 11:20 AM",
			},
			{
				id: "2",
				author: "Sarah Wilson",
				authorType: "Support Agent",
				message:
					"Hi Lisa, I've processed your request and upgraded your plan to include 5 additional user licenses. The changes will take effect immediately.",
				timestamp: "2024-02-13 03:30 PM",
			},
		],
	},
	{
		id: "TICKET-004",
		title: "Report generation is very slow",
		description:
			"The financial reports are taking over 10 minutes to generate. This is affecting our workflow significantly.",
		status: "Open",
		priority: "High",
		category: "Performance Issue",
		submittedBy: "Robert Davis",
		submittedByEmail: "robert.davis@company.com",
		assignedTo: "Unassigned",
		assignedToAvatar: null,
		createdAt: "2024-02-14 08:45 AM",
		lastUpdated: "2024-02-14 08:45 AM",
		attachments: ["performance_logs.csv"],
		messages: [
			{
				id: "1",
				author: "Robert Davis",
				authorType: "Customer",
				message:
					"The financial reports are taking over 10 minutes to generate. This is affecting our workflow significantly.",
				timestamp: "2024-02-14 08:45 AM",
			},
		],
	},
	{
		id: "TICKET-005",
		title: "Feature request: Bulk import for projects",
		description:
			"It would be great to have a bulk import feature for projects. We often need to create multiple projects at once.",
		status: "Under Review",
		priority: "Low",
		category: "Feature Request",
		submittedBy: "Emily Wilson",
		submittedByEmail: "emily.wilson@company.com",
		assignedTo: "Product Team",
		assignedToAvatar: "/avatars/avatar-4.png",
		createdAt: "2024-02-11 04:20 PM",
		lastUpdated: "2024-02-13 10:15 AM",
		attachments: ["bulk_import_example.csv"],
		messages: [
			{
				id: "1",
				author: "Emily Wilson",
				authorType: "Customer",
				message:
					"It would be great to have a bulk import feature for projects. We often need to create multiple projects at once.",
				timestamp: "2024-02-11 04:20 PM",
			},
			{
				id: "2",
				author: "Product Team",
				authorType: "Support Agent",
				message:
					"Thank you for the suggestion! This is a great idea and we're considering it for our next release. I'll keep you updated on the progress.",
				timestamp: "2024-02-13 10:15 AM",
			},
		],
	},
];

const supportAgents = [
	{
		id: "1",
		name: "Sarah Wilson",
		email: "sarah.wilson@slashadmin.com",
		avatar: "/avatars/avatar-2.png",
		status: "Online",
		specialties: ["Technical Issues", "Billing", "General Support"],
		activeTickets: 3,
		rating: 4.9,
	},
	{
		id: "2",
		name: "David Chen",
		email: "david.chen@slashadmin.com",
		avatar: "/avatars/avatar-3.png",
		status: "Online",
		specialties: ["Integrations", "API Support", "Technical Issues"],
		activeTickets: 2,
		rating: 4.8,
	},
	{
		id: "3",
		name: "Product Team",
		email: "product@slashadmin.com",
		avatar: "/avatars/avatar-4.png",
		status: "Away",
		specialties: ["Feature Requests", "Product Feedback", "Roadmap"],
		activeTickets: 1,
		rating: 4.7,
	},
];

const ticketCategories = [
	"All Categories",
	"Technical Issue",
	"Integration Issue",
	"Billing Question",
	"Performance Issue",
	"Feature Request",
	"General Question",
];
const ticketStatuses = ["All Status", "Open", "In Progress", "Under Review", "Resolved", "Closed"];
const ticketPriorities = ["All Priorities", "Low", "Medium", "High", "Urgent"];

export default function ContactSupport() {
	const [activeTab, setActiveTab] = useState("tickets");
	const [searchTerm, setSearchTerm] = useState("");
	const [categoryFilter, setCategoryFilter] = useState("All Categories");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [priorityFilter, setPriorityFilter] = useState("All Priorities");
	const [showCreateTicket, setShowCreateTicket] = useState(false);
	const [showTicketDetails, setShowTicketDetails] = useState<string | null>(null);
	const [showLiveChat, setShowLiveChat] = useState(false);

	// Filter tickets
	const filteredTickets = supportTickets.filter((ticket) => {
		const matchesSearch =
			ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
			ticket.submittedBy.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesCategory = categoryFilter === "All Categories" || ticket.category === categoryFilter;
		const matchesStatus = statusFilter === "All Status" || ticket.status === statusFilter;
		const matchesPriority = priorityFilter === "All Priorities" || ticket.priority === priorityFilter;

		return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "Open":
				return "bg-red-100 text-red-800";
			case "In Progress":
				return "bg-blue-100 text-blue-800";
			case "Under Review":
				return "bg-yellow-100 text-yellow-800";
			case "Resolved":
				return "bg-green-100 text-green-800";
			case "Closed":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getPriorityColor = (priority: string) => {
		switch (priority) {
			case "Urgent":
				return "bg-red-100 text-red-800";
			case "High":
				return "bg-orange-100 text-orange-800";
			case "Medium":
				return "bg-yellow-100 text-yellow-800";
			case "Low":
				return "bg-green-100 text-green-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getAgentStatusColor = (status: string) => {
		switch (status) {
			case "Online":
				return "bg-green-100 text-green-800";
			case "Away":
				return "bg-yellow-100 text-yellow-800";
			case "Offline":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Contact Support
					</Title>
					<Text className="text-muted-foreground">
						Get help with your issues, submit tickets, or chat with our support team
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowLiveChat(true)} className="flex items-center gap-2">
						<Icon icon="solar:chat-round-bold-duotone" size={20} />
						Live Chat
					</Button>
					<Button onClick={() => setShowCreateTicket(true)} className="flex items-center gap-2">
						<Icon icon="solar:add-circle-bold-duotone" size={20} />
						Create Ticket
					</Button>
				</div>
			</div>

			{/* Quick Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:ticket-bold-duotone" size={24} className="text-blue-600" />
							<div>
								<Text className="text-2xl font-bold">{supportTickets.length}</Text>
								<Text className="text-sm text-muted-foreground">Total Tickets</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:clock-circle-bold-duotone" size={24} className="text-orange-600" />
							<div>
								<Text className="text-2xl font-bold">{supportTickets.filter((t) => t.status === "Open").length}</Text>
								<Text className="text-sm text-muted-foreground">Open Tickets</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:check-circle-bold-duotone" size={24} className="text-green-600" />
							<div>
								<Text className="text-2xl font-bold">
									{supportTickets.filter((t) => t.status === "Resolved").length}
								</Text>
								<Text className="text-sm text-muted-foreground">Resolved</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:users-group-rounded-bold-duotone" size={24} className="text-purple-600" />
							<div>
								<Text className="text-2xl font-bold">{supportAgents.filter((a) => a.status === "Online").length}</Text>
								<Text className="text-sm text-muted-foreground">Agents Online</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Tabs */}
			<div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
				<Button
					variant={activeTab === "tickets" ? "default" : "ghost"}
					onClick={() => setActiveTab("tickets")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:ticket-bold-duotone" size={16} />
					Support Tickets ({filteredTickets.length})
				</Button>
				<Button
					variant={activeTab === "agents" ? "default" : "ghost"}
					onClick={() => setActiveTab("agents")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:users-group-rounded-bold-duotone" size={16} />
					Support Agents ({supportAgents.length})
				</Button>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search tickets..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={categoryFilter} onValueChange={setCategoryFilter}>
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Category" />
							</SelectTrigger>
							<SelectContent>
								{ticketCategories.map((category) => (
									<SelectItem key={category} value={category}>
										{category}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								{ticketStatuses.map((status) => (
									<SelectItem key={status} value={status}>
										{status}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={priorityFilter} onValueChange={setPriorityFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Priority" />
							</SelectTrigger>
							<SelectContent>
								{ticketPriorities.map((priority) => (
									<SelectItem key={priority} value={priority}>
										{priority}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Support Tickets Tab */}
			{activeTab === "tickets" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:ticket-bold-duotone" size={20} />
							Support Tickets ({filteredTickets.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Ticket ID</TableHead>
										<TableHead>Title</TableHead>
										<TableHead>Category</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Priority</TableHead>
										<TableHead>Assigned To</TableHead>
										<TableHead>Created</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredTickets.map((ticket) => (
										<TableRow key={ticket.id}>
											<TableCell>
												<Text className="font-mono text-sm">{ticket.id}</Text>
											</TableCell>
											<TableCell>
												<div>
													<Text className="font-semibold">{ticket.title}</Text>
													<Text variant="body2" className="text-muted-foreground line-clamp-1">
														{ticket.description}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<Badge className="bg-blue-100 text-blue-800">{ticket.category}</Badge>
											</TableCell>
											<TableCell>
												<Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
											</TableCell>
											<TableCell>
												<Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													{ticket.assignedToAvatar && (
														<Avatar className="h-6 w-6">
															<img src={ticket.assignedToAvatar} alt={ticket.assignedTo} />
														</Avatar>
													)}
													<Text className="text-sm">{ticket.assignedTo}</Text>
												</div>
											</TableCell>
											<TableCell>
												<Text variant="body2" className="text-muted-foreground">
													{ticket.createdAt}
												</Text>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button
														variant="ghost"
														size="sm"
														title="View Details"
														onClick={() => setShowTicketDetails(ticket.id)}
													>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Add Comment">
														<Icon icon="solar:chat-round-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Update Status">
														<Icon icon="solar:pen-bold-duotone" size={16} />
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

			{/* Support Agents Tab */}
			{activeTab === "agents" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:users-group-rounded-bold-duotone" size={20} />
							Support Agents ({supportAgents.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{supportAgents.map((agent) => (
								<Card key={agent.id} className="hover:shadow-md transition-shadow">
									<CardContent className="p-4">
										<div className="flex items-center gap-3 mb-3">
											<Avatar className="h-12 w-12">
												<img src={agent.avatar} alt={agent.name} />
											</Avatar>
											<div className="flex-1">
												<Text className="font-semibold">{agent.name}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{agent.email}
												</Text>
											</div>
											<Badge className={getAgentStatusColor(agent.status)}>{agent.status}</Badge>
										</div>
										<div className="space-y-2">
											<div className="flex items-center justify-between text-sm">
												<span className="text-muted-foreground">Active Tickets:</span>
												<span className="font-medium">{agent.activeTickets}</span>
											</div>
											<div className="flex items-center justify-between text-sm">
												<span className="text-muted-foreground">Rating:</span>
												<span className="font-medium">⭐ {agent.rating}</span>
											</div>
											<div>
												<Text className="text-sm text-muted-foreground mb-1">Specialties:</Text>
												<div className="flex flex-wrap gap-1">
													{agent.specialties.map((specialty, index) => (
														<Badge key={index} className="bg-blue-100 text-blue-800 text-xs">
															{specialty}
														</Badge>
													))}
												</div>
											</div>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Create Ticket Modal */}
			{showCreateTicket && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Create Support Ticket
								<Button variant="ghost" size="sm" onClick={() => setShowCreateTicket(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div>
									<Text className="font-medium mb-2">Subject *</Text>
									<Input placeholder="Brief description of your issue" />
								</div>
								<div>
									<Text className="font-medium mb-2">Category *</Text>
									<Select>
										<SelectTrigger>
											<SelectValue placeholder="Select category" />
										</SelectTrigger>
										<SelectContent>
											{ticketCategories.slice(1).map((category) => (
												<SelectItem key={category} value={category}>
													{category}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Priority *</Text>
									<Select>
										<SelectTrigger>
											<SelectValue placeholder="Select priority" />
										</SelectTrigger>
										<SelectContent>
											{ticketPriorities.slice(1).map((priority) => (
												<SelectItem key={priority} value={priority}>
													{priority}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Description *</Text>
									<textarea
										className="w-full h-32 p-3 border rounded-md resize-none"
										placeholder="Please provide detailed information about your issue..."
									/>
								</div>
								<div>
									<Text className="font-medium mb-2">Attachments</Text>
									<Input type="file" multiple />
									<Text variant="body2" className="text-muted-foreground">
										Upload screenshots, logs, or other relevant files
									</Text>
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowCreateTicket(false)}>
										Cancel
									</Button>
									<Button onClick={() => setShowCreateTicket(false)}>Submit Ticket</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Ticket Details Modal */}
			{showTicketDetails && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								{(() => {
									const ticket = supportTickets.find((t) => t.id === showTicketDetails);
									return ticket ? `${ticket.id} - ${ticket.title}` : "Ticket Details";
								})()}
								<Button variant="ghost" size="sm" onClick={() => setShowTicketDetails(null)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							{(() => {
								const ticket = supportTickets.find((t) => t.id === showTicketDetails);
								if (!ticket) return null;

								return (
									<div className="space-y-6">
										{/* Ticket Info */}
										<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
											<div>
												<Text className="font-medium mb-1">Status</Text>
												<Badge className={getStatusColor(ticket.status)}>{ticket.status}</Badge>
											</div>
											<div>
												<Text className="font-medium mb-1">Priority</Text>
												<Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
											</div>
											<div>
												<Text className="font-medium mb-1">Category</Text>
												<Badge className="bg-blue-100 text-blue-800">{ticket.category}</Badge>
											</div>
											<div>
												<Text className="font-medium mb-1">Assigned To</Text>
												<div className="flex items-center gap-2">
													{ticket.assignedToAvatar && (
														<Avatar className="h-6 w-6">
															<img src={ticket.assignedToAvatar} alt={ticket.assignedTo} />
														</Avatar>
													)}
													<Text className="text-sm">{ticket.assignedTo}</Text>
												</div>
											</div>
										</div>

										{/* Description */}
										<div>
											<Text className="font-medium mb-2">Description</Text>
											<Text className="text-muted-foreground">{ticket.description}</Text>
										</div>

										{/* Messages */}
										<div>
											<Text className="font-medium mb-3">Conversation</Text>
											<div className="space-y-4">
												{ticket.messages.map((message) => (
													<div
														key={message.id}
														className={`p-4 rounded-lg ${message.authorType === "Customer" ? "bg-blue-50" : "bg-gray-50"}`}
													>
														<div className="flex items-center justify-between mb-2">
															<Text className="font-semibold">{message.author}</Text>
															<Text className="text-sm text-muted-foreground">{message.timestamp}</Text>
														</div>
														<Text className="text-muted-foreground">{message.message}</Text>
													</div>
												))}
											</div>
										</div>

										{/* Attachments */}
										{ticket.attachments.length > 0 && (
											<div>
												<Text className="font-medium mb-2">Attachments</Text>
												<div className="flex flex-wrap gap-2">
													{ticket.attachments.map((attachment, index) => (
														<Badge key={index} className="bg-gray-100 text-gray-800">
															<Icon icon="solar:document-bold-duotone" size={14} className="mr-1" />
															{attachment}
														</Badge>
													))}
												</div>
											</div>
										)}

										{/* Add Comment */}
										<div>
											<Text className="font-medium mb-2">Add Comment</Text>
											<textarea
												className="w-full h-24 p-3 border rounded-md resize-none"
												placeholder="Add a comment or update..."
											/>
											<div className="flex justify-end gap-2 mt-2">
												<Button variant="outline" size="sm">
													Add Comment
												</Button>
											</div>
										</div>
									</div>
								);
							})()}
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

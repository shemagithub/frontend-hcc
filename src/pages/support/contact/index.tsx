import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Avatar } from "@/ui/avatar";
import { Textarea } from "@/ui/textarea";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import supportTicketService, { type SupportTicket } from "@/api/services/supportTicketService";
import { useStaffInfo } from "@/store/staffStore";
import { format } from "date-fns";

// Support ticket categories and statuses
const ticketCategories = [
	"All Categories",
	"Technical Issue",
	"Integration Issue",
	"Billing Question",
	"Performance Issue",
	"Feature Request",
	"General Question",
] as const;

const ticketStatuses = ["All Status", "open", "in_progress", "under_review", "resolved", "closed"] as const;
const ticketPriorities = ["All Priorities", "low", "medium", "high", "urgent"] as const;

// Mock data for support agents (can be replaced with backend later)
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

export default function ContactSupport() {
	const staffInfo = useStaffInfo();
	const [activeTab, setActiveTab] = useState("tickets");
	const [searchTerm, setSearchTerm] = useState("");
	const [categoryFilter, setCategoryFilter] = useState("All Categories");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [priorityFilter, setPriorityFilter] = useState("All Priorities");
	const [showCreateTicket, setShowCreateTicket] = useState(false);
	const [showTicketDetails, setShowTicketDetails] = useState<string | null>(null);
	const [showLiveChat, setShowLiveChat] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
	const [ticketStats, setTicketStats] = useState({ total: 0, open: 0, resolved: 0, inProgress: 0 });
	const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
	const [newMessage, setNewMessage] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	// Form state for creating ticket
	const [ticketForm, setTicketForm] = useState({
		title: "",
		description: "",
		category: "Technical Issue" as SupportTicket['category'],
		priority: "medium" as SupportTicket['priority'],
		attachments: [] as string[],
	});

	useEffect(() => {
		loadTickets();
		loadStats();
	}, [categoryFilter, statusFilter, priorityFilter]);

	const loadTickets = async () => {
		try {
			setIsLoading(true);
			const filters: any = {};
			
			if (categoryFilter !== "All Categories") {
				filters.category = categoryFilter;
			}
			if (statusFilter !== "All Status") {
				filters.status = statusFilter.toLowerCase().replace(' ', '_');
			}
			if (priorityFilter !== "All Priorities") {
				filters.priority = priorityFilter.toLowerCase();
			}
			if (searchTerm) {
				filters.search = searchTerm;
			}

			const response = await supportTicketService.getSupportTickets({ ...filters, limit: 1000 });
			if (response.success) {
				setSupportTickets(response.data || []);
			}
		} catch (error: any) {
			console.error("Error loading tickets:", error);
			toast.error(error.message || "Failed to load support tickets");
		} finally {
			setIsLoading(false);
		}
	};

	const loadStats = async () => {
		try {
			const response = await supportTicketService.getTicketStats();
			if (response.success) {
				setTicketStats(response.data);
			}
		} catch (error: any) {
			console.error("Error loading stats:", error);
		}
	};

	const handleCreateTicket = async () => {
		if (!ticketForm.title || !ticketForm.description || !ticketForm.category) {
			toast.error("Please fill in all required fields");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await supportTicketService.createSupportTicket({
				title: ticketForm.title,
				description: ticketForm.description,
				category: ticketForm.category,
				priority: ticketForm.priority,
				attachments: ticketForm.attachments,
			});

			if (response.success) {
				toast.success("Support ticket created successfully");
				setShowCreateTicket(false);
				setTicketForm({
					title: "",
					description: "",
					category: "Technical Issue",
					priority: "medium",
					attachments: [],
				});
				loadTickets();
				loadStats();
			}
		} catch (error: any) {
			console.error("Error creating ticket:", error);
			toast.error(error.message || "Failed to create support ticket");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleAddMessage = async () => {
		if (!newMessage.trim() || !selectedTicket) return;

		try {
			setIsSubmitting(true);
			const idToUse = selectedTicket.dbId || selectedTicket.id;
			await supportTicketService.addTicketMessage(idToUse, newMessage);
			toast.success("Message added successfully");
			setNewMessage("");
			// Reload ticket details
			const response = await supportTicketService.getSupportTicketById(idToUse);
			if (response.success) {
				setSelectedTicket(response.data);
			}
			loadTickets();
		} catch (error: any) {
			console.error("Error adding message:", error);
			toast.error(error.message || "Failed to add message");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleViewTicket = async (ticketId: string | number) => {
		try {
			const response = await supportTicketService.getSupportTicketById(ticketId);
			if (response.success) {
				setSelectedTicket(response.data);
				setShowTicketDetails(ticketId.toString());
			}
		} catch (error: any) {
			console.error("Error loading ticket:", error);
			toast.error(error.message || "Failed to load ticket details");
		}
	};

	const handleUpdateStatus = async (ticketId: string | number, status: SupportTicket['status']) => {
		try {
			const idToUse = typeof ticketId === 'string' ? parseInt(ticketId) : ticketId;
			await supportTicketService.updateSupportTicket(idToUse, { status });
			toast.success("Ticket status updated");
			loadTickets();
			loadStats();
			if (selectedTicket && (selectedTicket.dbId === idToUse || selectedTicket.id === ticketId.toString())) {
				const response = await supportTicketService.getSupportTicketById(idToUse);
				if (response.success) {
					setSelectedTicket(response.data);
				}
			}
		} catch (error: any) {
			console.error("Error updating ticket:", error);
			toast.error(error.message || "Failed to update ticket");
		}
	};

	// Filter tickets
	const filteredTickets = useMemo(() => {
		return supportTickets.filter((ticket) => {
			const matchesSearch =
				!searchTerm ||
				ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(ticket.submittedByName || '').toLowerCase().includes(searchTerm.toLowerCase());

			return matchesSearch;
		});
	}, [supportTickets, searchTerm]);

	const getStatusColor = (status: string) => {
		switch (status) {
			case "open":
				return "bg-red-100 text-red-800";
			case "in_progress":
				return "bg-blue-100 text-blue-800";
			case "under_review":
				return "bg-yellow-100 text-yellow-800";
			case "resolved":
				return "bg-green-100 text-green-800";
			case "closed":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusLabel = (status: string) => {
		return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
	};

	const getPriorityColor = (priority: string) => {
		switch (priority) {
			case "urgent":
				return "bg-red-100 text-red-800";
			case "high":
				return "bg-orange-100 text-orange-800";
			case "medium":
				return "bg-yellow-100 text-yellow-800";
			case "low":
				return "bg-green-100 text-green-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getPriorityLabel = (priority: string) => {
		return priority.charAt(0).toUpperCase() + priority.slice(1);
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
								<Text className="text-2xl font-bold">{ticketStats.total}</Text>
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
								<Text className="text-2xl font-bold">{ticketStats.open}</Text>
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
								<Text className="text-2xl font-bold">{ticketStats.resolved}</Text>
								<Text className="text-sm text-muted-foreground">Resolved</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:play-circle-bold-duotone" size={24} className="text-purple-600" />
							<div>
								<Text className="text-2xl font-bold">{ticketStats.inProgress}</Text>
								<Text className="text-sm text-muted-foreground">In Progress</Text>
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
							{isLoading ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">Loading tickets...</Text>
								</div>
							) : filteredTickets.length === 0 ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">No tickets found</Text>
								</div>
							) : (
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
											<TableRow key={ticket.id || ticket.dbId}>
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
													<Badge className={getStatusColor(ticket.status)}>{getStatusLabel(ticket.status)}</Badge>
												</TableCell>
												<TableCell>
													<Badge className={getPriorityColor(ticket.priority)}>{getPriorityLabel(ticket.priority)}</Badge>
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														{ticket.assignedToName && (
															<>
																<Avatar className="h-6 w-6">
																	<Text className="text-xs">{ticket.assignedToName.charAt(0)}</Text>
																</Avatar>
																<Text className="text-sm">{ticket.assignedToName}</Text>
															</>
														)}
														{!ticket.assignedToName && (
															<Text className="text-sm text-muted-foreground">Unassigned</Text>
														)}
													</div>
												</TableCell>
												<TableCell>
													<Text variant="body2" className="text-muted-foreground">
														{ticket.createdAt ? format(new Date(ticket.createdAt), 'MMM dd, yyyy HH:mm') : 'N/A'}
													</Text>
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														<Button
															variant="ghost"
															size="sm"
															title="View Details"
															onClick={() => handleViewTicket(ticket.id || ticket.dbId!)}
														>
															<Icon icon="solar:eye-bold-duotone" size={16} />
														</Button>
													</div>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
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
									<Input 
										placeholder="Brief description of your issue" 
										value={ticketForm.title}
										onChange={(e) => setTicketForm({ ...ticketForm, title: e.target.value })}
									/>
								</div>
								<div>
									<Text className="font-medium mb-2">Category *</Text>
									<Select 
										value={ticketForm.category}
										onValueChange={(value) => setTicketForm({ ...ticketForm, category: value as SupportTicket['category'] })}
									>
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
									<Select 
										value={ticketForm.priority}
										onValueChange={(value) => setTicketForm({ ...ticketForm, priority: value as SupportTicket['priority'] })}
									>
										<SelectTrigger>
											<SelectValue placeholder="Select priority" />
										</SelectTrigger>
										<SelectContent>
											{ticketPriorities.slice(1).map((priority) => (
												<SelectItem key={priority} value={priority}>
													{getPriorityLabel(priority)}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Description *</Text>
									<Textarea
										className="w-full h-32 resize-none"
										placeholder="Please provide detailed information about your issue..."
										value={ticketForm.description}
										onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
									/>
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => {
										setShowCreateTicket(false);
										setTicketForm({
											title: "",
											description: "",
											category: "Technical Issue",
											priority: "medium",
											attachments: [],
										});
									}}>
										Cancel
									</Button>
									<Button onClick={handleCreateTicket} disabled={isSubmitting}>
										{isSubmitting ? "Submitting..." : "Submit Ticket"}
									</Button>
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
								{selectedTicket ? `${selectedTicket.id} - ${selectedTicket.title}` : "Ticket Details"}
								<Button variant="ghost" size="sm" onClick={() => {
									setShowTicketDetails(null);
									setSelectedTicket(null);
									setNewMessage("");
								}}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							{selectedTicket ? (
								<div className="space-y-6">
									{/* Ticket Info */}
									<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
										<div>
											<Text className="font-medium mb-1">Status</Text>
											<Badge className={getStatusColor(selectedTicket.status)}>{getStatusLabel(selectedTicket.status)}</Badge>
										</div>
										<div>
											<Text className="font-medium mb-1">Priority</Text>
											<Badge className={getPriorityColor(selectedTicket.priority)}>{getPriorityLabel(selectedTicket.priority)}</Badge>
										</div>
										<div>
											<Text className="font-medium mb-1">Category</Text>
											<Badge className="bg-blue-100 text-blue-800">{selectedTicket.category}</Badge>
										</div>
										<div>
											<Text className="font-medium mb-1">Assigned To</Text>
											<div className="flex items-center gap-2">
												{selectedTicket.assignedToName ? (
													<>
														<Avatar className="h-6 w-6">
															<Text className="text-xs">{selectedTicket.assignedToName.charAt(0)}</Text>
														</Avatar>
														<Text className="text-sm">{selectedTicket.assignedToName}</Text>
													</>
												) : (
													<Text className="text-sm text-muted-foreground">Unassigned</Text>
												)}
											</div>
										</div>
									</div>

									{/* Description */}
									<div>
										<Text className="font-medium mb-2">Description</Text>
										<Text className="text-muted-foreground">{selectedTicket.description}</Text>
									</div>

									{/* Messages */}
									<div>
										<Text className="font-medium mb-3">Conversation</Text>
										<div className="space-y-4">
											{selectedTicket.messages && selectedTicket.messages.length > 0 ? (
												selectedTicket.messages.map((message) => (
													<div
														key={message.id}
														className={`p-4 rounded-lg ${message.authorType === "customer" ? "bg-blue-50" : "bg-gray-50"}`}
													>
														<div className="flex items-center justify-between mb-2">
															<Text className="font-semibold">{message.authorName}</Text>
															<Text className="text-sm text-muted-foreground">
																{message.createdAt ? format(new Date(message.createdAt), 'MMM dd, yyyy HH:mm') : 'N/A'}
															</Text>
														</div>
														<Text className="text-muted-foreground">{message.message}</Text>
													</div>
												))
											) : (
												<Text className="text-muted-foreground">No messages yet</Text>
											)}
										</div>
									</div>

									{/* Attachments */}
									{selectedTicket.attachments && selectedTicket.attachments.length > 0 && (
										<div>
											<Text className="font-medium mb-2">Attachments</Text>
											<div className="flex flex-wrap gap-2">
												{selectedTicket.attachments.map((attachment, index) => (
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
										<Textarea
											className="w-full h-24 resize-none"
											placeholder="Add a comment or update..."
											value={newMessage}
											onChange={(e) => setNewMessage(e.target.value)}
										/>
										<div className="flex justify-end gap-2 mt-2">
											<Button 
												variant="outline" 
												size="sm"
												onClick={handleAddMessage}
												disabled={!newMessage.trim() || isSubmitting}
											>
												{isSubmitting ? "Sending..." : "Add Comment"}
											</Button>
										</div>
									</div>
								</div>
							) : (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">Loading ticket details...</Text>
								</div>
							)}
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

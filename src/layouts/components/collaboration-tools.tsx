import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Text } from "@/ui/typography";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import opportunityService from "@/api/services/opportunityService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { toast } from "sonner";
import { useControlPanelPath, getControlPanelPath } from "@/hooks/use-control-panel-path";
import { getConversations } from "@/api/services/messengerService";
import { useStaffInfo } from "@/store/staffStore";

interface ApprovalItem {
	id: string;
	type: "opportunity" | "budget" | "expense" | "vehicle";
	title: string;
	requester: string;
	amount?: string | number;
	project?: string;
	time: string;
	priority: "low" | "medium" | "high" | "critical";
	itemId: string | number;
	dbId?: number;
}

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

interface MessageItem {
	id: string;
	from: string;
	message: string;
	time: string;
	unread: boolean;
	project?: string;
}

export default function CollaborationTools() {
	const [open, setOpen] = useState(false);
	const [activeTab, setActiveTab] = useState("messages");
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
	const [messages, setMessages] = useState<MessageItem[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingMessages, setIsLoadingMessages] = useState(false);
	const basePath = useControlPanelPath();
	const staff = useStaffInfo();

	// Fetch messages for logged-in user
	useEffect(() => {
		if (open && activeTab === "messages" && staff.id) {
			loadMessages();
		}
	}, [open, activeTab, staff.id]);

	// Fetch pending approvals
	useEffect(() => {
		if (open && activeTab === "approvals") {
			loadApprovals();
		}
	}, [open, activeTab]);

	const loadMessages = async () => {
		if (!staff.id) return;
		try {
			setIsLoadingMessages(true);
			const conversations = await getConversations();
			
			// Transform conversations to message items
			const messageItems: MessageItem[] = conversations
				.filter((conv) => conv.lastMessage)
				.map((conv) => ({
					id: conv.id,
					from: `${conv.participant.firstName} ${conv.participant.lastName}`.trim() || conv.participant.email,
					message: conv.lastMessage?.content || "",
					time: formatTimeAgo(conv.lastMessage?.timestamp || conv.lastActivity),
					unread: (conv.unreadCount || 0) > 0,
					project: conv.participant.department || "",
				}))
				.slice(0, 10); // Limit to 10 for display
			
			setMessages(messageItems);
		} catch (error: any) {
			console.error("Error loading messages:", error);
			toast.error("Failed to load messages");
			setMessages([]);
		} finally {
			setIsLoadingMessages(false);
		}
	};

	const loadApprovals = async () => {
		try {
			setIsLoading(true);
			// Fetch opportunities with decision="pending"
			const opportunitiesResponse = await opportunityService.getOpportunities({
				includeAll: true,
				limit: 50, // Get more to filter
			});

			const pendingOpportunities = (opportunitiesResponse?.data || []).filter(
				(opp: any) => opp.decision === "pending" || opp.decision === "under_review"
			);

			// Transform opportunities to approval items
			const approvalItems: ApprovalItem[] = pendingOpportunities.map((opp: any) => {
				// Determine priority based on urgency
				let priority: "low" | "medium" | "high" | "critical" = "medium";
				if (opp.urgency === "critical") priority = "high";
				else if (opp.urgency === "high") priority = "high";
				else if (opp.urgency === "low") priority = "low";

				return {
					id: `opp-${opp.id}`,
					type: "opportunity",
					title: opp.name || "Opportunity Approval",
					requester: opp.assignedTo || "Unassigned",
					amount: opp.value || 0,
					project: opp.client || opp.department || "",
					time: formatTimeAgo(opp.createdAt || opp.createdDate),
					priority,
					itemId: opp.id,
					dbId: opp.dbId,
				};
			});

			setApprovals(approvalItems.slice(0, 10)); // Limit to 10 for display
		} catch (error: any) {
			console.error("Error loading approvals:", error);
			toast.error("Failed to load approvals");
			setApprovals([]);
		} finally {
			setIsLoading(false);
		}
	};

	const handleApprove = async (approval: ApprovalItem) => {
		try {
			if (approval.type === "opportunity") {
				await opportunityService.updateOpportunity(approval.dbId || approval.itemId, {
					decision: "approved",
				});
				toast.success("Opportunity approved successfully");
			} else {
				toast.info("Approval functionality for this type coming soon");
			}
			
			// Reload approvals
			loadApprovals();
		} catch (error: any) {
			console.error("Error approving:", error);
			toast.error(error.message || "Failed to approve");
		}
	};

	const handleDecline = async (approval: ApprovalItem) => {
		try {
			if (approval.type === "opportunity") {
				await opportunityService.updateOpportunity(approval.dbId || approval.itemId, {
					decision: "rejected",
				});
				toast.success("Opportunity rejected successfully");
			} else {
				toast.info("Rejection functionality for this type coming soon");
			}
			
			// Reload approvals
			loadApprovals();
		} catch (error: any) {
			console.error("Error rejecting:", error);
			toast.error(error.message || "Failed to reject");
		}
	};

	const unreadMessages = messages.filter((msg) => msg.unread).length;
	const pendingApprovals = approvals.length;

	const getPriorityColor = (priority: string) => {
		switch (priority) {
			case "high":
			case "critical":
				return "bg-red-100 text-red-800";
			case "medium":
				return "bg-yellow-100 text-yellow-800";
			case "low":
				return "bg-green-100 text-green-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getTypeIcon = (type: string) => {
		switch (type) {
			case "budget":
				return "solar:dollar-bold-duotone";
			case "expense":
				return "solar:receipt-bold-duotone";
			case "vehicle":
				return "solar:car-bold-duotone";
			case "opportunity":
				return "solar:target-bold-duotone";
			default:
				return "solar:check-circle-bold-duotone";
		}
	};

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button variant="ghost" size="sm" className="relative">
					<Icon icon="solar:chat-round-bold-duotone" size={18} />
					{(unreadMessages > 0 || pendingApprovals > 0) && (
						<Badge
							variant="destructive"
							className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
						>
							{unreadMessages + pendingApprovals}
						</Badge>
					)}
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-80 p-0" align="end">
				<div className="p-4">
					<div className="space-y-4">
						{/* Header */}
						<div className="flex items-center justify-between">
							<Text className="font-semibold">💬 Collaboration</Text>
							<Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
								<Icon icon="solar:close-circle-bold-duotone" size={16} />
							</Button>
						</div>

						{/* Tabs */}
						<div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
							<Button
								variant={activeTab === "messages" ? "default" : "ghost"}
								size="sm"
								onClick={() => setActiveTab("messages")}
								className="flex-1 text-xs"
							>
								Messages
								{unreadMessages > 0 && (
									<Badge variant="destructive" className="ml-1 h-4 w-4 p-0 text-xs">
										{unreadMessages}
									</Badge>
								)}
							</Button>
							<Button
								variant={activeTab === "approvals" ? "default" : "ghost"}
								size="sm"
								onClick={() => setActiveTab("approvals")}
								className="flex-1 text-xs"
							>
								Approvals
								{pendingApprovals > 0 && (
									<Badge variant="destructive" className="ml-1 h-4 w-4 p-0 text-xs">
										{pendingApprovals}
									</Badge>
								)}
							</Button>
						</div>

						{/* Messages Tab */}
						{activeTab === "messages" && (
							<div className="space-y-3 max-h-64 overflow-y-auto">
								{isLoadingMessages ? (
									<div className="flex items-center justify-center py-4">
										<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin" />
										<Text className="ml-2 text-sm text-muted-foreground">Loading messages...</Text>
									</div>
								) : messages.length === 0 ? (
									<div className="text-center py-4">
										<Text className="text-sm text-muted-foreground">No messages</Text>
									</div>
								) : (
									messages.map((message) => (
										<div
											key={message.id}
											className={`p-3 rounded-lg ${message.unread ? "bg-blue-50 border border-blue-200" : "bg-gray-50"}`}
										>
											<div className="flex items-start gap-2">
												<div className={`w-2 h-2 rounded-full mt-2 ${message.unread ? "bg-blue-500" : "bg-gray-300"}`} />
												<div className="flex-1">
													<div className="flex items-center justify-between">
														<Text className="text-sm font-medium">{message.from}</Text>
														<Text className="text-xs text-muted-foreground">{message.time}</Text>
													</div>
													{message.project && (
														<Text className="text-xs text-muted-foreground mb-1">{message.project}</Text>
													)}
													<Text className="text-sm">{message.message}</Text>
												</div>
											</div>
										</div>
									))
								)}
							</div>
						)}

						{/* Approvals Tab */}
						{activeTab === "approvals" && (
							<div className="space-y-3 max-h-64 overflow-y-auto">
								{isLoading ? (
									<div className="flex items-center justify-center py-4">
										<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin" />
										<Text className="ml-2 text-sm text-muted-foreground">Loading approvals...</Text>
									</div>
								) : approvals.length === 0 ? (
									<div className="text-center py-4">
										<Text className="text-sm text-muted-foreground">No pending approvals</Text>
									</div>
								) : (
									approvals.map((approval) => (
										<div key={approval.id} className="p-3 bg-gray-50 rounded-lg">
											<div className="flex items-start gap-2">
												<Icon icon={getTypeIcon(approval.type)} size={16} className="text-primary mt-0.5" />
												<div className="flex-1">
													<div className="flex items-center justify-between">
														<Text className="text-sm font-medium">{approval.title}</Text>
														<Badge className={getPriorityColor(approval.priority)}>{approval.priority}</Badge>
													</div>
													<Text className="text-xs text-muted-foreground mb-1">
														{approval.requester} {approval.project && `• ${approval.project}`}
													</Text>
													{approval.amount !== undefined && (
														<Text className="text-sm mb-2 font-semibold">
															{typeof approval.amount === "number" 
																? formatCurrency(approval.amount) 
																: approval.amount}
														</Text>
													)}
													<div className="flex gap-2">
														<Button 
															size="sm" 
															className="h-6 text-xs"
															onClick={() => handleApprove(approval)}
														>
															<Icon icon="solar:check-circle-bold-duotone" size={12} className="mr-1" />
															Approve
														</Button>
														<Button 
															variant="outline" 
															size="sm" 
															className="h-6 text-xs"
															onClick={() => handleDecline(approval)}
														>
															<Icon icon="solar:close-circle-bold-duotone" size={12} className="mr-1" />
															Decline
														</Button>
													</div>
												</div>
											</div>
											<Text className="text-xs text-muted-foreground mt-1">{approval.time}</Text>
										</div>
									))
								)}
							</div>
						)}

						{/* Actions */}
						<div className="flex gap-2 pt-2 border-t">
							<Button 
								variant="outline" 
								size="sm" 
								className="flex-1"
								onClick={() => {
									const path = getControlPanelPath("/collaboration/messenger", basePath);
									navigate(path);
									setOpen(false);
								}}
							>
								<Icon icon="solar:chat-round-bold-duotone" size={14} className="mr-1" />
								New Message
							</Button>
							<Button 
								variant="outline" 
								size="sm" 
								className="flex-1"
								onClick={() => {
									const path = getControlPanelPath("/settings/system", basePath);
									navigate(path);
									setOpen(false);
								}}
							>
								<Icon icon="solar:settings-bold-duotone" size={14} className="mr-1" />
								Settings
							</Button>
						</div>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}
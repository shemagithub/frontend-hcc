import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Progress } from "@/ui/progress";
import { useState } from "react";

// Mock data for client communication
const clientUpdatesData = [
	{
		id: "1",
		client: "Johnson Construction Ltd",
		project: "Highway Construction Phase 1",
		updateType: "Progress Report",
		title: "Weekly Progress Update - Week 6",
		content:
			"We have completed 75% of the foundation work and are on track to meet the deadline. The team has been working efficiently and all safety protocols are being followed.",
		status: "Sent",
		approvalStatus: "Pending",
		dateSent: "2024-02-14",
		dueDate: "2024-02-21",
		attachments: ["progress_report_week6.pdf", "site_photos.zip"],
		recipients: ["johnson@construction.com", "project.manager@construction.com"],
	},
	{
		id: "2",
		client: "Garcia Infrastructure Group",
		project: "Bridge Renovation Project",
		updateType: "Milestone Approval",
		title: "Foundation Work Completion - Approval Required",
		content:
			"The foundation work for the bridge renovation has been completed successfully. Please review the attached documentation and approve to proceed with the next phase.",
		status: "Sent",
		approvalStatus: "Approved",
		dateSent: "2024-02-12",
		dueDate: "2024-02-19",
		attachments: ["foundation_completion_report.pdf", "inspection_certificate.pdf"],
		recipients: ["garcia@infrastructure.com", "engineering@infrastructure.com"],
	},
	{
		id: "3",
		client: "City Council",
		project: "Road Maintenance Program",
		updateType: "Budget Update",
		title: "Budget Utilization Report - February",
		content:
			"Current budget utilization is at 25% as planned. All expenses are within the allocated budget and we expect to complete the project on time and within budget.",
		status: "Draft",
		approvalStatus: "Not Required",
		dateSent: null,
		dueDate: "2024-02-28",
		attachments: ["budget_report_feb.pdf"],
		recipients: ["council@city.gov", "finance@city.gov"],
	},
	{
		id: "4",
		client: "Williams & Associates",
		project: "New Infrastructure Development",
		updateType: "Change Request",
		title: "Design Modification Request",
		content:
			"We need to modify the design specifications for the main building to accommodate additional parking requirements. This change will require client approval before implementation.",
		status: "Sent",
		approvalStatus: "Under Review",
		dateSent: "2024-02-13",
		dueDate: "2024-02-20",
		attachments: ["design_modification_proposal.pdf", "cost_impact_analysis.pdf"],
		recipients: ["williams@associates.com", "design@associates.com"],
	},
	{
		id: "5",
		client: "Brown Engineering Solutions",
		project: "Equipment Maintenance",
		updateType: "Completion Report",
		title: "Equipment Maintenance Completed",
		content:
			"All scheduled equipment maintenance has been completed successfully. All equipment is now in optimal working condition and ready for the next phase of operations.",
		status: "Sent",
		approvalStatus: "Approved",
		dateSent: "2024-02-10",
		dueDate: "2024-02-17",
		attachments: ["maintenance_completion_report.pdf", "equipment_certificates.pdf"],
		recipients: ["brown@engineering.com", "operations@engineering.com"],
	},
];

const clientPortalSettings = [
	{
		id: "1",
		client: "Johnson Construction Ltd",
		project: "Highway Construction Phase 1",
		accessLevel: "Full Access",
		features: {
			progressReports: true,
			budgetTracking: true,
			documentAccess: true,
			approvalWorkflow: true,
			realTimeUpdates: true,
		},
		lastLogin: "2024-02-14 09:30 AM",
		activeUsers: 3,
	},
	{
		id: "2",
		client: "Garcia Infrastructure Group",
		project: "Bridge Renovation Project",
		accessLevel: "Limited Access",
		features: {
			progressReports: true,
			budgetTracking: false,
			documentAccess: true,
			approvalWorkflow: true,
			realTimeUpdates: false,
		},
		lastLogin: "2024-02-13 02:15 PM",
		activeUsers: 2,
	},
	{
		id: "3",
		client: "City Council",
		project: "Road Maintenance Program",
		accessLevel: "Read Only",
		features: {
			progressReports: true,
			budgetTracking: true,
			documentAccess: false,
			approvalWorkflow: false,
			realTimeUpdates: false,
		},
		lastLogin: "2024-02-12 11:45 AM",
		activeUsers: 1,
	},
];

const clients = [
	"All Clients",
	"Johnson Construction Ltd",
	"Garcia Infrastructure Group",
	"City Council",
	"Williams & Associates",
	"Brown Engineering Solutions",
];
const updateTypes = [
	"All Types",
	"Progress Report",
	"Milestone Approval",
	"Budget Update",
	"Change Request",
	"Completion Report",
];
const statuses = ["All Status", "Draft", "Sent", "Delivered", "Read"];
const approvalStatuses = ["All Approvals", "Pending", "Approved", "Rejected", "Under Review", "Not Required"];

export default function ClientCommunication() {
	const [activeTab, setActiveTab] = useState("updates");
	const [searchTerm, setSearchTerm] = useState("");
	const [clientFilter, setClientFilter] = useState("All Clients");
	const [typeFilter, setTypeFilter] = useState("All Types");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [approvalFilter, setApprovalFilter] = useState("All Approvals");
	const [showCreateUpdate, setShowCreateUpdate] = useState(false);
	const [showPortalSettings, setShowPortalSettings] = useState<string | null>(null);

	// Filter updates
	const filteredUpdates = clientUpdatesData.filter((update) => {
		const matchesSearch =
			update.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			update.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
			update.client.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesClient = clientFilter === "All Clients" || update.client === clientFilter;
		const matchesType = typeFilter === "All Types" || update.updateType === typeFilter;
		const matchesStatus = statusFilter === "All Status" || update.status === statusFilter;
		const matchesApproval = approvalFilter === "All Approvals" || update.approvalStatus === approvalFilter;

		return matchesSearch && matchesClient && matchesType && matchesStatus && matchesApproval;
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "Sent":
				return "bg-green-100 text-green-800";
			case "Draft":
				return "bg-yellow-100 text-yellow-800";
			case "Delivered":
				return "bg-blue-100 text-blue-800";
			case "Read":
				return "bg-purple-100 text-purple-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getApprovalColor = (status: string) => {
		switch (status) {
			case "Approved":
				return "bg-green-100 text-green-800";
			case "Pending":
				return "bg-yellow-100 text-yellow-800";
			case "Rejected":
				return "bg-red-100 text-red-800";
			case "Under Review":
				return "bg-blue-100 text-blue-800";
			case "Not Required":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getTypeIcon = (type: string) => {
		switch (type) {
			case "Progress Report":
				return "solar:chart-square-bold-duotone";
			case "Milestone Approval":
				return "solar:flag-bold-duotone";
			case "Budget Update":
				return "solar:dollar-bold-duotone";
			case "Change Request":
				return "solar:settings-bold-duotone";
			case "Completion Report":
				return "solar:check-circle-bold-duotone";
			default:
				return "solar:document-bold-duotone";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Client Communication
					</Title>
					<Text className="text-muted-foreground">Manage client updates, approvals, and portal access</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowCreateUpdate(true)} className="flex items-center gap-2">
						<Icon icon="solar:add-circle-bold-duotone" size={20} />
						Create Update
					</Button>
					<Button className="flex items-center gap-2">
						<Icon icon="solar:settings-bold-duotone" size={20} />
						Portal Settings
					</Button>
				</div>
			</div>

			{/* Tabs */}
			<div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
				<Button
					variant={activeTab === "updates" ? "default" : "ghost"}
					onClick={() => setActiveTab("updates")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:document-bold-duotone" size={16} />
					Client Updates ({filteredUpdates.length})
				</Button>
				<Button
					variant={activeTab === "portals" ? "default" : "ghost"}
					onClick={() => setActiveTab("portals")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:shield-user-bold-duotone" size={16} />
					Portal Access ({clientPortalSettings.length})
				</Button>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search updates or clients..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={clientFilter} onValueChange={setClientFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Client" />
							</SelectTrigger>
							<SelectContent>
								{clients.map((client) => (
									<SelectItem key={client} value={client}>
										{client}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={typeFilter} onValueChange={setTypeFilter}>
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Type" />
							</SelectTrigger>
							<SelectContent>
								{updateTypes.map((type) => (
									<SelectItem key={type} value={type}>
										{type}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								{statuses.map((status) => (
									<SelectItem key={status} value={status}>
										{status}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={approvalFilter} onValueChange={setApprovalFilter}>
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Approval" />
							</SelectTrigger>
							<SelectContent>
								{approvalStatuses.map((approval) => (
									<SelectItem key={approval} value={approval}>
										{approval}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Client Updates Tab */}
			{activeTab === "updates" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:document-bold-duotone" size={20} />
							Client Updates ({filteredUpdates.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Client & Project</TableHead>
										<TableHead>Update Type</TableHead>
										<TableHead>Title</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Approval</TableHead>
										<TableHead>Date Sent</TableHead>
										<TableHead>Due Date</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredUpdates.map((update) => (
										<TableRow key={update.id}>
											<TableCell>
												<div>
													<Text className="font-semibold">{update.client}</Text>
													<Text variant="body2" className="text-muted-foreground">
														{update.project}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Icon icon={getTypeIcon(update.updateType)} size={16} />
													<Text className="font-medium">{update.updateType}</Text>
												</div>
											</TableCell>
											<TableCell>
												<div>
													<Text className="font-semibold">{update.title}</Text>
													<Text variant="body2" className="text-muted-foreground line-clamp-1">
														{update.content}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<Badge className={getStatusColor(update.status)}>{update.status}</Badge>
											</TableCell>
											<TableCell>
												<Badge className={getApprovalColor(update.approvalStatus)}>{update.approvalStatus}</Badge>
											</TableCell>
											<TableCell>
												<Text variant="body2" className="text-muted-foreground">
													{update.dateSent || "Not sent"}
												</Text>
											</TableCell>
											<TableCell>
												<Text variant="body2" className="text-muted-foreground">
													{update.dueDate}
												</Text>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button variant="ghost" size="sm" title="View Details">
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Edit">
														<Icon icon="solar:pen-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Send">
														<Icon icon="solar:letter-unread-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Track">
														<Icon icon="solar:chart-bold-duotone" size={16} />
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

			{/* Portal Access Tab */}
			{activeTab === "portals" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:shield-user-bold-duotone" size={20} />
							Client Portal Access ({clientPortalSettings.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Client & Project</TableHead>
										<TableHead>Access Level</TableHead>
										<TableHead>Features</TableHead>
										<TableHead>Active Users</TableHead>
										<TableHead>Last Login</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{clientPortalSettings.map((portal) => (
										<TableRow key={portal.id}>
											<TableCell>
												<div>
													<Text className="font-semibold">{portal.client}</Text>
													<Text variant="body2" className="text-muted-foreground">
														{portal.project}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<Badge
													className={
														portal.accessLevel === "Full Access"
															? "bg-green-100 text-green-800"
															: portal.accessLevel === "Limited Access"
																? "bg-yellow-100 text-yellow-800"
																: "bg-gray-100 text-gray-800"
													}
												>
													{portal.accessLevel}
												</Badge>
											</TableCell>
											<TableCell>
												<div className="flex flex-wrap gap-1">
													{Object.entries(portal.features).map(([feature, enabled]) => (
														<Badge
															key={feature}
															className={enabled ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
														>
															{feature.replace(/([A-Z])/g, " $1").trim()}
														</Badge>
													))}
												</div>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{portal.activeUsers}</Text>
											</TableCell>
											<TableCell>
												<Text variant="body2" className="text-muted-foreground">
													{portal.lastLogin}
												</Text>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button
														variant="ghost"
														size="sm"
														title="Portal Settings"
														onClick={() => setShowPortalSettings(portal.id)}
													>
														<Icon icon="solar:settings-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="View Activity">
														<Icon icon="solar:chart-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Manage Users">
														<Icon icon="solar:users-group-rounded-bold-duotone" size={16} />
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

			{/* Create Update Modal */}
			{showCreateUpdate && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Create Client Update
								<Button variant="ghost" size="sm" onClick={() => setShowCreateUpdate(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Client *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select client" />
											</SelectTrigger>
											<SelectContent>
												{clients.slice(1).map((client) => (
													<SelectItem key={client} value={client}>
														{client}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
									<div>
										<Text className="font-medium mb-2">Project *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select project" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="highway">Highway Construction Phase 1</SelectItem>
												<SelectItem value="bridge">Bridge Renovation Project</SelectItem>
												<SelectItem value="road">Road Maintenance Program</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Update Type *</Text>
									<Select>
										<SelectTrigger>
											<SelectValue placeholder="Select update type" />
										</SelectTrigger>
										<SelectContent>
											{updateTypes.slice(1).map((type) => (
												<SelectItem key={type} value={type}>
													{type}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Text className="font-medium mb-2">Title *</Text>
									<Input placeholder="Enter update title" />
								</div>
								<div>
									<Text className="font-medium mb-2">Content *</Text>
									<textarea
										className="w-full h-40 p-3 border rounded-md resize-none"
										placeholder="Enter update content..."
									/>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Due Date</Text>
										<Input type="date" />
									</div>
									<div>
										<Text className="font-medium mb-2">Requires Approval</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="yes">Yes</SelectItem>
												<SelectItem value="no">No</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Recipients</Text>
									<Input placeholder="Enter email addresses (comma separated)" />
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowCreateUpdate(false)}>
										Cancel
									</Button>
									<Button variant="outline">Save as Draft</Button>
									<Button onClick={() => setShowCreateUpdate(false)}>Send Update</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

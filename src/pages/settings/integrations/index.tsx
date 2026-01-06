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

// Mock data for integrations
const integrationsData = [
	{
		id: "1",
		name: "QuickBooks",
		type: "Accounting",
		status: "Connected",
		description: "Sync financial data, invoices, and expenses with QuickBooks",
		lastSync: "2024-02-14 10:30 AM",
		nextSync: "2024-02-14 11:30 AM",
		apiKey: "••••••••••••••••",
		webhookUrl: "https://api.slashadmin.com/webhooks/quickbooks",
		features: ["Invoice Sync", "Expense Tracking", "Payment Processing"],
		health: "Good",
		uptime: "99.9%",
	},
	{
		id: "2",
		name: "SAP ERP",
		type: "ERP",
		status: "Connected",
		description: "Enterprise resource planning integration for project management",
		lastSync: "2024-02-14 09:15 AM",
		nextSync: "2024-02-14 10:15 AM",
		apiKey: "••••••••••••••••",
		webhookUrl: "https://api.slashadmin.com/webhooks/sap",
		features: ["Project Data", "Resource Planning", "Cost Management"],
		health: "Good",
		uptime: "99.8%",
	},
	{
		id: "3",
		name: "BambooHR",
		type: "HR",
		status: "Connected",
		description: "Human resources management and employee data synchronization",
		lastSync: "2024-02-14 08:45 AM",
		nextSync: "2024-02-14 09:45 AM",
		apiKey: "••••••••••••••••",
		webhookUrl: "https://api.slashadmin.com/webhooks/bamboo",
		features: ["Employee Data", "Time Tracking", "Payroll Integration"],
		health: "Good",
		uptime: "99.7%",
	},
	{
		id: "4",
		name: "Slack",
		type: "Communication",
		status: "Connected",
		description: "Team communication and notification integration",
		lastSync: "2024-02-14 10:00 AM",
		nextSync: "2024-02-14 11:00 AM",
		apiKey: "••••••••••••••••",
		webhookUrl: "https://api.slashadmin.com/webhooks/slack",
		features: ["Notifications", "Team Updates", "Project Alerts"],
		health: "Good",
		uptime: "99.9%",
	},
	{
		id: "5",
		name: "Microsoft Teams",
		type: "Communication",
		status: "Disconnected",
		description: "Microsoft Teams integration for collaboration",
		lastSync: "2024-02-13 05:30 PM",
		nextSync: "Not scheduled",
		apiKey: "Not configured",
		webhookUrl: "Not configured",
		features: ["Video Calls", "File Sharing", "Team Chat"],
		health: "Offline",
		uptime: "0%",
	},
	{
		id: "6",
		name: "Google Drive",
		type: "Storage",
		status: "Connected",
		description: "Cloud storage and document management integration",
		lastSync: "2024-02-14 09:30 AM",
		nextSync: "2024-02-14 10:30 AM",
		apiKey: "••••••••••••••••",
		webhookUrl: "https://api.slashadmin.com/webhooks/gdrive",
		features: ["File Sync", "Document Sharing", "Version Control"],
		health: "Good",
		uptime: "99.8%",
	},
	{
		id: "7",
		name: "Salesforce",
		type: "CRM",
		status: "Pending",
		description: "Customer relationship management integration",
		lastSync: "Never",
		nextSync: "Not scheduled",
		apiKey: "Not configured",
		webhookUrl: "Not configured",
		features: ["Lead Management", "Customer Data", "Sales Tracking"],
		health: "Pending",
		uptime: "0%",
	},
	{
		id: "8",
		name: "Zapier",
		type: "Automation",
		status: "Connected",
		description: "Workflow automation and app connections",
		lastSync: "2024-02-14 10:15 AM",
		nextSync: "2024-02-14 11:15 AM",
		apiKey: "••••••••••••••••",
		webhookUrl: "https://api.slashadmin.com/webhooks/zapier",
		features: ["Workflow Automation", "Data Sync", "Trigger Actions"],
		health: "Good",
		uptime: "99.9%",
	},
];

const integrationTypes = ["All Types", "Accounting", "ERP", "HR", "Communication", "Storage", "CRM", "Automation"];
const statuses = ["All Status", "Connected", "Disconnected", "Pending", "Error"];
const healthStatuses = ["All Health", "Good", "Warning", "Error", "Offline", "Pending"];

const availableIntegrations = [
	{
		name: "Xero",
		type: "Accounting",
		description: "Cloud-based accounting software for small businesses",
		features: ["Invoice Management", "Expense Tracking", "Bank Reconciliation"],
		popularity: "High",
	},
	{
		name: "Workday",
		type: "HR",
		description: "Enterprise cloud applications for human resources and finance",
		features: ["HR Management", "Payroll", "Talent Management"],
		popularity: "High",
	},
	{
		name: "Oracle NetSuite",
		type: "ERP",
		description: "Cloud-based business management suite",
		features: ["Financial Management", "CRM", "E-commerce"],
		popularity: "Medium",
	},
	{
		name: "HubSpot",
		type: "CRM",
		description: "Inbound marketing, sales, and service platform",
		features: ["Lead Management", "Email Marketing", "Sales Pipeline"],
		popularity: "High",
	},
	{
		name: "Dropbox",
		type: "Storage",
		description: "Cloud storage and file synchronization service",
		features: ["File Storage", "Collaboration", "Version History"],
		popularity: "Medium",
	},
];

export default function Integrations() {
	const [activeTab, setActiveTab] = useState("connected");
	const [searchTerm, setSearchTerm] = useState("");
	const [typeFilter, setTypeFilter] = useState("All Types");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [healthFilter, setHealthFilter] = useState("All Health");
	const [showIntegrationDetails, setShowIntegrationDetails] = useState<string | null>(null);
	const [showAddIntegration, setShowAddIntegration] = useState(false);

	// Filter integrations
	const filteredIntegrations = integrationsData.filter((integration) => {
		const matchesSearch =
			integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			integration.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
			integration.type.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesType = typeFilter === "All Types" || integration.type === typeFilter;
		const matchesStatus = statusFilter === "All Status" || integration.status === statusFilter;
		const matchesHealth = healthFilter === "All Health" || integration.health === healthFilter;

		return matchesSearch && matchesType && matchesStatus && matchesHealth;
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "Connected":
				return "bg-green-100 text-green-800";
			case "Disconnected":
				return "bg-red-100 text-red-800";
			case "Pending":
				return "bg-yellow-100 text-yellow-800";
			case "Error":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getHealthColor = (health: string) => {
		switch (health) {
			case "Good":
				return "bg-green-100 text-green-800";
			case "Warning":
				return "bg-yellow-100 text-yellow-800";
			case "Error":
				return "bg-red-100 text-red-800";
			case "Offline":
				return "bg-gray-100 text-gray-800";
			case "Pending":
				return "bg-blue-100 text-blue-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getTypeIcon = (type: string) => {
		switch (type) {
			case "Accounting":
				return "solar:dollar-bold-duotone";
			case "ERP":
				return "solar:buildings-bold-duotone";
			case "HR":
				return "solar:users-group-rounded-bold-duotone";
			case "Communication":
				return "solar:chat-round-bold-duotone";
			case "Storage":
				return "solar:database-bold-duotone";
			case "CRM":
				return "solar:user-bold-duotone";
			case "Automation":
				return "solar:settings-bold-duotone";
			default:
				return "solar:link-bold-duotone";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Integrations
					</Title>
					<Text className="text-muted-foreground">Connect with external systems and automate workflows</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowAddIntegration(true)} className="flex items-center gap-2">
						<Icon icon="solar:add-circle-bold-duotone" size={20} />
						Add Integration
					</Button>
					<Button className="flex items-center gap-2">
						<Icon icon="solar:settings-bold-duotone" size={20} />
						API Management
					</Button>
				</div>
			</div>

			{/* Tabs */}
			<div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
				<Button
					variant={activeTab === "connected" ? "default" : "ghost"}
					onClick={() => setActiveTab("connected")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:link-bold-duotone" size={16} />
					Connected ({filteredIntegrations.filter((i) => i.status === "Connected").length})
				</Button>
				<Button
					variant={activeTab === "available" ? "default" : "ghost"}
					onClick={() => setActiveTab("available")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:add-circle-bold-duotone" size={16} />
					Available ({availableIntegrations.length})
				</Button>
				<Button
					variant={activeTab === "webhooks" ? "default" : "ghost"}
					onClick={() => setActiveTab("webhooks")}
					className="flex items-center gap-2"
				>
					<Icon icon="solar:webhook-bold-duotone" size={16} />
					Webhooks ({filteredIntegrations.filter((i) => i.webhookUrl !== "Not configured").length})
				</Button>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search integrations..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={typeFilter} onValueChange={setTypeFilter}>
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Type" />
							</SelectTrigger>
							<SelectContent>
								{integrationTypes.map((type) => (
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
						<Select value={healthFilter} onValueChange={setHealthFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Health" />
							</SelectTrigger>
							<SelectContent>
								{healthStatuses.map((health) => (
									<SelectItem key={health} value={health}>
										{health}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Connected Integrations Tab */}
			{activeTab === "connected" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:link-bold-duotone" size={20} />
							Connected Integrations ({filteredIntegrations.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Integration</TableHead>
										<TableHead>Type</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Health</TableHead>
										<TableHead>Last Sync</TableHead>
										<TableHead>Uptime</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredIntegrations.map((integration) => (
										<TableRow key={integration.id}>
											<TableCell>
												<div>
													<Text className="font-semibold">{integration.name}</Text>
													<Text variant="body2" className="text-muted-foreground line-clamp-1">
														{integration.description}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Icon icon={getTypeIcon(integration.type)} size={16} />
													<Text className="font-medium">{integration.type}</Text>
												</div>
											</TableCell>
											<TableCell>
												<Badge className={getStatusColor(integration.status)}>{integration.status}</Badge>
											</TableCell>
											<TableCell>
												<Badge className={getHealthColor(integration.health)}>{integration.health}</Badge>
											</TableCell>
											<TableCell>
												<Text variant="body2" className="text-muted-foreground">
													{integration.lastSync}
												</Text>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Progress value={parseFloat(integration.uptime)} className="w-16" />
													<Text variant="body2" className="text-muted-foreground">
														{integration.uptime}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button
														variant="ghost"
														size="sm"
														title="View Details"
														onClick={() => setShowIntegrationDetails(integration.id)}
													>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Configure">
														<Icon icon="solar:settings-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Test Connection">
														<Icon icon="solar:refresh-bold-duotone" size={16} />
													</Button>
													<Button variant="ghost" size="sm" title="Disconnect" className="text-red-600">
														<Icon icon="solar:link-broken-bold-duotone" size={16} />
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

			{/* Available Integrations Tab */}
			{activeTab === "available" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:add-circle-bold-duotone" size={20} />
							Available Integrations ({availableIntegrations.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{availableIntegrations.map((integration, index) => (
								<Card key={index} className="hover:shadow-md transition-shadow">
									<CardHeader>
										<CardTitle className="flex items-center gap-2">
											<Icon icon={getTypeIcon(integration.type)} size={20} />
											{integration.name}
										</CardTitle>
									</CardHeader>
									<CardContent>
										<Text variant="body2" className="text-muted-foreground mb-3">
											{integration.description}
										</Text>
										<div className="space-y-2">
											<Text className="font-medium text-sm">Features:</Text>
											<div className="flex flex-wrap gap-1">
												{integration.features.map((feature, featureIndex) => (
													<Badge key={featureIndex} className="bg-blue-100 text-blue-800 text-xs">
														{feature}
													</Badge>
												))}
											</div>
										</div>
										<div className="flex items-center justify-between mt-4">
											<Badge
												className={
													integration.popularity === "High"
														? "bg-green-100 text-green-800"
														: integration.popularity === "Medium"
															? "bg-yellow-100 text-yellow-800"
															: "bg-gray-100 text-gray-800"
												}
											>
												{integration.popularity} Popularity
											</Badge>
											<Button size="sm">
												<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
												Connect
											</Button>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Webhooks Tab */}
			{activeTab === "webhooks" && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:webhook-bold-duotone" size={20} />
							Webhook Configuration
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{filteredIntegrations
								.filter((i) => i.webhookUrl !== "Not configured")
								.map((integration) => (
									<div key={integration.id} className="p-4 border rounded-lg">
										<div className="flex items-start justify-between">
											<div className="flex-1">
												<div className="flex items-center gap-2 mb-2">
													<Icon icon={getTypeIcon(integration.type)} size={20} />
													<Text className="font-semibold">{integration.name}</Text>
													<Badge className={getStatusColor(integration.status)}>{integration.status}</Badge>
												</div>
												<Text variant="body2" className="text-muted-foreground mb-2">
													Webhook URL: {integration.webhookUrl}
												</Text>
												<div className="flex items-center gap-4 text-sm text-muted-foreground">
													<span>Last Sync: {integration.lastSync}</span>
													<span>Next Sync: {integration.nextSync}</span>
												</div>
											</div>
											<div className="flex items-center gap-2">
												<Button variant="ghost" size="sm" title="Test Webhook">
													<Icon icon="solar:refresh-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Edit Webhook">
													<Icon icon="solar:pen-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="View Logs">
													<Icon icon="solar:document-text-bold-duotone" size={16} />
												</Button>
											</div>
										</div>
									</div>
								))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Integration Details Modal */}
			{showIntegrationDetails && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Integration Details
								<Button variant="ghost" size="sm" onClick={() => setShowIntegrationDetails(null)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							{(() => {
								const integration = integrationsData.find((i) => i.id === showIntegrationDetails);
								if (!integration) return null;

								return (
									<div className="space-y-4">
										<div className="flex items-center gap-4">
											<Icon icon={getTypeIcon(integration.type)} size={32} />
											<div>
												<Text className="text-2xl font-bold">{integration.name}</Text>
												<Text className="text-muted-foreground">{integration.type}</Text>
											</div>
										</div>

										<div className="grid grid-cols-2 gap-4">
											<div>
												<Text className="font-medium mb-2">Status</Text>
												<Badge className={getStatusColor(integration.status)}>{integration.status}</Badge>
											</div>
											<div>
												<Text className="font-medium mb-2">Health</Text>
												<Badge className={getHealthColor(integration.health)}>{integration.health}</Badge>
											</div>
										</div>

										<div>
											<Text className="font-medium mb-2">Description</Text>
											<Text className="text-muted-foreground">{integration.description}</Text>
										</div>

										<div>
											<Text className="font-medium mb-2">Features</Text>
											<div className="flex flex-wrap gap-2">
												{integration.features.map((feature, index) => (
													<Badge key={index} className="bg-blue-100 text-blue-800">
														{feature}
													</Badge>
												))}
											</div>
										</div>

										<div className="grid grid-cols-2 gap-4">
											<div>
												<Text className="font-medium mb-2">Last Sync</Text>
												<Text className="text-muted-foreground">{integration.lastSync}</Text>
											</div>
											<div>
												<Text className="font-medium mb-2">Next Sync</Text>
												<Text className="text-muted-foreground">{integration.nextSync}</Text>
											</div>
										</div>

										<div>
											<Text className="font-medium mb-2">API Key</Text>
											<Input value={integration.apiKey} readOnly />
										</div>

										<div>
											<Text className="font-medium mb-2">Webhook URL</Text>
											<Input value={integration.webhookUrl} readOnly />
										</div>

										<div className="flex justify-end gap-2">
											<Button variant="outline" onClick={() => setShowIntegrationDetails(null)}>
												Close
											</Button>
											<Button>
												<Icon icon="solar:settings-bold-duotone" size={16} className="mr-2" />
												Configure
											</Button>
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

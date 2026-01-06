import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { toast } from "sonner";
import clientService, { type Client as ClientType } from "@/api/services/clientService";

type Client = ClientType;

const statusMap: Record<string, string> = {
	active: "Active",
	inactive: "Inactive",
	pending: "Pending",
};

const accessLevelMap: Record<string, string> = {
	no_access: "No Access",
	limited_access: "Limited Access",
	full_access: "Full Access",
};

const statusOptions = ["All Status", "Active", "Pending", "Inactive"];
const accessLevels = ["All Access", "Full Access", "Limited Access", "No Access"];

export default function Clients() {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [accessFilter, setAccessFilter] = useState("All Access");
	const [deleteConfirmClient, setDeleteConfirmClient] = useState<Client | null>(null);
	const [clients, setClients] = useState<Client[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [stats, setStats] = useState({
		total: 0,
		active: 0,
		inactive: 0,
		pending: 0,
		totalProjects: 0,
	});

	// Load clients from API
	useEffect(() => {
		loadClients();
	}, [statusFilter, accessFilter, searchTerm, location.key]);

	const loadClients = async () => {
		try {
			setIsLoading(true);
			const params: any = {
				page: 1,
				limit: 100,
			};

			if (statusFilter !== "All Status") {
				const statusMapReverse: Record<string, string> = {
					"Active": "active",
					"Inactive": "inactive",
					"Pending": "pending",
				};
				params.status = statusMapReverse[statusFilter] || statusFilter.toLowerCase();
			}

			if (accessFilter !== "All Access") {
				const accessMapReverse: Record<string, string> = {
					"Full Access": "full_access",
					"Limited Access": "limited_access",
					"No Access": "no_access",
				};
				params.accessLevel = accessMapReverse[accessFilter] || accessFilter.toLowerCase().replace(" ", "_");
			}

			if (searchTerm) {
				params.search = searchTerm;
			}

			const response = await clientService.getClients(params);
			
			// Handle response structure - apiClient.get() returns response.data directly
			// So response should already be { success, data, pagination, stats }
			console.log("Client service response:", response);
			
			if (response && typeof response === 'object' && response.success !== false) {
				// Extract clients array
				const clientsData = response.data;
				console.log("Clients data:", clientsData);
				
				if (Array.isArray(clientsData)) {
					setClients(clientsData);
				} else if (clientsData && Array.isArray(clientsData.data)) {
					// Handle nested data structure if present
					setClients(clientsData.data);
				} else {
					console.warn("Clients data is not an array:", clientsData);
					setClients([]);
				}
				
				// Extract stats
				if (response.stats) {
					setStats({
						total: Number(response.stats.total) || 0,
						active: Number(response.stats.active) || 0,
						inactive: Number(response.stats.inactive) || 0,
						pending: Number(response.stats.pending) || 0,
						totalProjects: Number(response.stats.totalProjects) || 0,
					});
				}
			} else {
				console.error("Unexpected response structure:", response);
				setClients([]);
			}
		} catch (error: any) {
			console.error("Error loading clients:", error);
			toast.error(error.message || "Failed to load clients");
			setClients([]);
		} finally {
			setIsLoading(false);
		}
	};

	// Filter clients based on search (client-side filtering for display)
	// Ensure clients is always an array before filtering
	const filteredClients = Array.isArray(clients) ? clients.filter((client) => {
		const matchesSearch =
			!searchTerm ||
			client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			client.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
			client.email.toLowerCase().includes(searchTerm.toLowerCase());

		return matchesSearch;
	}) : [];

	const getStatusColor = (status: string) => {
		const displayStatus = statusMap[status] || status;
		switch (displayStatus) {
			case "Active":
				return "bg-green-100 text-green-800";
			case "Pending":
				return "bg-yellow-100 text-yellow-800";
			case "Inactive":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getAccessColor = (access: string) => {
		const displayAccess = accessLevelMap[access] || access;
		switch (displayAccess) {
			case "Full Access":
				return "bg-blue-100 text-blue-800";
			case "Limited Access":
				return "bg-orange-100 text-orange-800";
			case "No Access":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const handleDeleteClient = (client: Client) => {
		setDeleteConfirmClient(client);
	};

	const confirmDelete = async () => {
		if (!deleteConfirmClient) return;

		try {
			await clientService.deleteClient(deleteConfirmClient.id);
			toast.success("Client deleted successfully");
			setDeleteConfirmClient(null);
			loadClients();
		} catch (error: any) {
			console.error("Error deleting client:", error);
			toast.error(error.message || "Failed to delete client");
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Clients
					</Title>
					<Text className="text-muted-foreground">Manage project clients, access permissions, and portal settings</Text>
				</div>
				<Button onClick={() => navigate("/teams/clients/create")} className="flex items-center gap-2">
					<Icon icon="solar:user-plus-bold-duotone" size={20} />
					Add Client
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:users-group-rounded-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{stats.total}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Clients
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:check-circle-bold-duotone" size={24} className="text-green-500" />
							<div>
								<Text className="text-2xl font-bold">{stats.active}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Active
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:shield-check-bold-duotone" size={24} className="text-purple-500" />
							<div>
								<Text className="text-2xl font-bold">
									{Array.isArray(clients) ? clients.filter((c) => c.accessLevel === "full_access").length : 0}
								</Text>
								<Text variant="body2" className="text-muted-foreground">
									Full Access
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:folder-bold-duotone" size={24} className="text-orange-500" />
							<div>
								<Text className="text-2xl font-bold">{stats.totalProjects}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Projects Assigned
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters and Search */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search by name, company, or email..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								{statusOptions.map((status) => (
									<SelectItem key={status} value={status}>
										{status}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={accessFilter} onValueChange={setAccessFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Access Level" />
							</SelectTrigger>
							<SelectContent>
								{accessLevels.map((access) => (
									<SelectItem key={access} value={access}>
										{access}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Clients Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} />
						Client Directory ({filteredClients.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Client</TableHead>
									<TableHead>Contact Info</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Access Level</TableHead>
									<TableHead>Projects</TableHead>
									<TableHead>Last Contact</TableHead>
									<TableHead>Portal Settings</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell colSpan={8} className="text-center py-8">
											Loading clients...
										</TableCell>
									</TableRow>
								) : filteredClients.length === 0 ? (
									<TableRow>
										<TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
											No clients found
										</TableCell>
									</TableRow>
								) : (
									filteredClients.map((client) => (
										<TableRow key={client.id}>
											<TableCell>
												<div>
													<Text className="font-semibold">{client.name}</Text>
													<Text variant="body2" className="text-muted-foreground">
														{client.company}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<div>
													<Text className="font-medium">{client.email}</Text>
													{client.phone && (
														<Text variant="body2" className="text-muted-foreground">
															{client.phone}
														</Text>
													)}
													{client.address && (
														<Text variant="body2" className="text-muted-foreground text-xs">
															{client.address}
														</Text>
													)}
												</div>
											</TableCell>
											<TableCell>
												<Badge className={getStatusColor(client.status)}>
													{statusMap[client.status] || client.status}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge className={getAccessColor(client.accessLevel)}>
													{accessLevelMap[client.accessLevel] || client.accessLevel}
												</Badge>
											</TableCell>
											<TableCell>
												<Text className="font-medium">{client.projectsAssigned}</Text>
												<Text variant="body2" className="text-muted-foreground">
													projects assigned
												</Text>
											</TableCell>
											<TableCell>
												<Text variant="body2" className="text-muted-foreground">
													{client.lastContact || "-"}
												</Text>
											</TableCell>
											<TableCell>
												<div className="flex flex-wrap gap-1">
													{client.portalSettings.canViewReports && (
														<Badge variant="outline" className="text-xs">
															Reports
														</Badge>
													)}
													{client.portalSettings.canViewTimelines && (
														<Badge variant="outline" className="text-xs">
															Timelines
														</Badge>
													)}
													{client.portalSettings.canViewInvoices && (
														<Badge variant="outline" className="text-xs">
															Invoices
														</Badge>
													)}
													{client.portalSettings.canDownloadFiles && (
														<Badge variant="outline" className="text-xs">
															Downloads
														</Badge>
													)}
												</div>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Button 
														variant="ghost" 
														size="sm" 
														title="View Profile"
														onClick={() => navigate(`/teams/clients/view/${client.id}`)}
													>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
													<Button 
														variant="ghost" 
														size="sm" 
														title="Edit Client" 
														onClick={() => navigate(`/teams/clients/edit/${client.id}`)}
													>
														<Icon icon="solar:pen-bold-duotone" size={16} />
													</Button>
													<Button
														variant="ghost"
														size="sm"
														title="Portal Settings"
														onClick={() => navigate(`/teams/clients/settings/${client.id}`)}
													>
														<Icon icon="solar:settings-bold-duotone" size={16} />
													</Button>
													<Button 
														variant="ghost" 
														size="sm" 
														title="Delete Client"
														onClick={() => handleDeleteClient(client)}
														className="text-destructive hover:text-destructive"
													>
														<Icon icon="solar:trash-bin-trash-bold-duotone" size={16} />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</div>
				</CardContent>
			</Card>

			{/* Delete Confirmation Modal */}
			{deleteConfirmClient && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-md mx-4">
						<CardHeader>
							<CardTitle className="flex items-center gap-2 text-destructive">
								<Icon icon="solar:danger-triangle-bold-duotone" size={20} />
								Delete Client
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<Text>
									Are you sure you want to delete <strong>{deleteConfirmClient.name}</strong> from <strong>{deleteConfirmClient.company}</strong>? This action cannot be undone.
								</Text>
								<div className="flex justify-end gap-2 mt-4">
									<Button variant="outline" onClick={() => setDeleteConfirmClient(null)}>
										Cancel
									</Button>
									<Button variant="destructive" onClick={confirmDelete}>
										<Icon icon="solar:trash-bin-trash-bold-duotone" size={16} className="mr-2" />
										Delete Client
									</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

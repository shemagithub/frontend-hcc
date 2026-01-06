import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Text, Title } from "@/ui/typography";
import { toast } from "sonner";
import clientService, { type Client } from "@/api/services/clientService";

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

export default function ViewClientPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [client, setClient] = useState<Client | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		if (id) {
			loadClient();
		}
	}, [id]);

	const loadClient = async () => {
		if (!id) {
			toast.error("Invalid client ID");
			navigate("/teams/clients");
			return;
		}

		try {
			setIsLoading(true);
			const response = await clientService.getClientById(id);
			console.log("View client response:", response);
			
			// Handle response structure - apiClient.get() returns response.data from axios
			// So response should be the backend response: { success, data, message }
			// Handle case where response.data might itself be a response object
			let clientData = null;
			if (response) {
				if (response.data && response.data.name) {
					// Normal case: response.data is the client
					clientData = response.data;
				} else if (response.data && response.data.data && response.data.data.name) {
					// Double-wrapped case: response.data.data is the client
					clientData = response.data.data;
				} else if (response.name) {
					// Response is already the client data
					clientData = response;
				} else if (response.data) {
					// Fallback: try response.data even if it looks like a response object
					clientData = response.data.data || response.data;
				}
			}
			
			if (clientData && clientData.name) {
				setClient(clientData);
			} else {
				console.error("Invalid client data structure:", response);
				toast.error("Client not found or invalid data format");
				navigate("/teams/clients");
			}
		} catch (error: any) {
			console.error("Error loading client:", error);
			const errorMessage = error.response?.data?.message || error.message || "Failed to load client";
			toast.error(errorMessage);
			// Don't navigate immediately to let user see the error
			setTimeout(() => {
				navigate("/teams/clients");
			}, 2000);
		} finally {
			setIsLoading(false);
		}
	};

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

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="text-center">
					<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin mx-auto mb-2" />
					<p className="text-muted-foreground">Loading client data...</p>
				</div>
			</div>
		);
	}

	if (!client) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="text-center space-y-4">
					<Icon icon="solar:user-id-bold-duotone" className="h-16 w-16 text-muted-foreground mx-auto" />
					<p className="text-muted-foreground">Client not found</p>
					<Button onClick={() => navigate("/teams/clients")}>Back to Clients</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Client Details
					</Title>
					<Text className="text-muted-foreground">View client information and details</Text>
				</div>
				<div className="flex items-center gap-3">
					<Button variant="outline" onClick={() => navigate(`/teams/clients/edit/${client.id}`)}>
						<Icon icon="solar:pen-bold-duotone" size={18} className="mr-2" />
						Edit Client
					</Button>
					<Button variant="outline" onClick={() => navigate("/teams/clients")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
						Back to Clients
					</Button>
				</div>
			</div>

			{/* Client Information */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Main Info */}
				<div className="lg:col-span-2 space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:user-id-bold-duotone" size={20} />
								Basic Information
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<Text className="text-sm font-medium text-muted-foreground">Client ID</Text>
									<Text className="text-lg font-semibold">{client.id}</Text>
								</div>
								<div>
									<Text className="text-sm font-medium text-muted-foreground">Status</Text>
									<div className="mt-1">
										<Badge className={getStatusColor(client.status)}>
											{statusMap[client.status] || client.status}
										</Badge>
									</div>
								</div>
								<div>
									<Text className="text-sm font-medium text-muted-foreground">Full Name</Text>
									<Text className="text-lg font-semibold">{client.name}</Text>
								</div>
								<div>
									<Text className="text-sm font-medium text-muted-foreground">Company</Text>
									<Text className="text-lg font-semibold">{client.company}</Text>
								</div>
								<div>
									<Text className="text-sm font-medium text-muted-foreground">Email</Text>
									<Text className="text-lg">{client.email}</Text>
								</div>
								{client.phone && (
									<div>
										<Text className="text-sm font-medium text-muted-foreground">Phone</Text>
										<Text className="text-lg">{client.phone}</Text>
									</div>
								)}
								{client.address && (
									<div className="md:col-span-2">
										<Text className="text-sm font-medium text-muted-foreground">Address</Text>
										<Text className="text-lg">{client.address}</Text>
									</div>
								)}
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:shield-check-bold-duotone" size={20} />
								Access & Permissions
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<Text className="text-sm font-medium text-muted-foreground">Access Level</Text>
								<div className="mt-1">
									<Badge className={getAccessColor(client.accessLevel)}>
										{accessLevelMap[client.accessLevel] || client.accessLevel}
									</Badge>
								</div>
							</div>
							<div>
								<Text className="text-sm font-medium text-muted-foreground mb-2">Portal Settings</Text>
								<div className="flex flex-wrap gap-2">
									{client.portalSettings.canViewReports && (
										<Badge variant="outline">Can View Reports</Badge>
									)}
									{client.portalSettings.canViewTimelines && (
										<Badge variant="outline">Can View Timelines</Badge>
									)}
									{client.portalSettings.canViewInvoices && (
										<Badge variant="outline">Can View Invoices</Badge>
									)}
									{client.portalSettings.canDownloadFiles && (
										<Badge variant="outline">Can Download Files</Badge>
									)}
									{!client.portalSettings.canViewReports &&
										!client.portalSettings.canViewTimelines &&
										!client.portalSettings.canViewInvoices &&
										!client.portalSettings.canDownloadFiles && (
											<Text className="text-muted-foreground">No portal access enabled</Text>
										)}
								</div>
							</div>
						</CardContent>
					</Card>

					{client.notes && (
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:notes-bold-duotone" size={20} />
									Notes
								</CardTitle>
							</CardHeader>
							<CardContent>
								<Text>{client.notes}</Text>
							</CardContent>
						</Card>
					)}
				</div>

				{/* Sidebar */}
				<div className="space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:folder-bold-duotone" size={20} />
								Projects
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="text-center py-4">
								<Text className="text-3xl font-bold">{client.projectsAssigned}</Text>
								<Text className="text-muted-foreground">Projects Assigned</Text>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:calendar-bold-duotone" size={20} />
								Activity
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{client.lastContact && (
								<div>
									<Text className="text-sm font-medium text-muted-foreground">Last Contact</Text>
									<Text className="text-lg">{new Date(client.lastContact).toLocaleDateString()}</Text>
								</div>
							)}
							{client.createdAt && (
								<div>
									<Text className="text-sm font-medium text-muted-foreground">Created</Text>
									<Text className="text-lg">{new Date(client.createdAt).toLocaleDateString()}</Text>
								</div>
							)}
							{client.updatedAt && (
								<div>
									<Text className="text-sm font-medium text-muted-foreground">Last Updated</Text>
									<Text className="text-lg">{new Date(client.updatedAt).toLocaleDateString()}</Text>
								</div>
							)}
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Quick Actions</CardTitle>
						</CardHeader>
						<CardContent className="space-y-2">
							<Button
								variant="outline"
								className="w-full justify-start"
								onClick={() => navigate(`/teams/clients/edit/${client.id}`)}
							>
								<Icon icon="solar:pen-bold-duotone" size={18} className="mr-2" />
								Edit Client
							</Button>
							<Button
								variant="outline"
								className="w-full justify-start"
								onClick={() => navigate(`/teams/clients/settings/${client.id}`)}
							>
								<Icon icon="solar:settings-bold-duotone" size={18} className="mr-2" />
								Portal Settings
							</Button>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}

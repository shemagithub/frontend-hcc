import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Text } from "@/ui/typography";
import { Checkbox } from "@/ui/checkbox";
import { toast } from "sonner";
import clientService, { type Client, type UpdateClientRequest } from "@/api/services/clientService";

export default function ClientSettingsPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [isLoading, setIsLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [client, setClient] = useState<Client | null>(null);
	const [formData, setFormData] = useState<UpdateClientRequest>({
		accessLevel: "no_access",
		canViewReports: false,
		canViewTimelines: false,
		canViewInvoices: false,
		canDownloadFiles: false,
	});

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
			// API response structure: { success: true, data: Client }
			// apiClient.get() returns response.data, so response is the backend response: { success, data, message }
			// Use the same pattern as opportunities page: response?.data || response
			const clientData = response?.data || response;
			
			if (clientData && clientData.name) {
				setClient(clientData);
				setFormData({
					accessLevel: clientData.accessLevel,
					canViewReports: clientData.portalSettings?.canViewReports || false,
					canViewTimelines: clientData.portalSettings?.canViewTimelines || false,
					canViewInvoices: clientData.portalSettings?.canViewInvoices || false,
					canDownloadFiles: clientData.portalSettings?.canDownloadFiles || false,
				});
			} else {
				console.error("Invalid client data structure:", response);
				toast.error("Client not found or invalid data format");
				navigate("/teams/clients");
			}
		} catch (error: any) {
			console.error("Error loading client:", error);
			toast.error(error.message || "Failed to load client");
			navigate("/teams/clients");
		} finally {
			setIsLoading(false);
		}
	};

	const handleSelectChange = (id: string, value: string) => {
		setFormData((prev) => ({ ...prev, [id]: value }));
	};

	const handleCheckboxChange = (id: keyof UpdateClientRequest, checked: boolean) => {
		setFormData((prev) => ({ ...prev, [id]: checked }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (isSubmitting || !id) return;

		try {
			setIsSubmitting(true);
			await clientService.updateClient(id, formData);
			toast.success("Portal settings updated successfully!");
			navigate("/teams/clients");
		} catch (error: any) {
			console.error("Error updating settings:", error);
			toast.error(error.message || "Failed to update portal settings. Please try again.");
		} finally {
			setIsSubmitting(false);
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

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Portal Settings</h1>
					<Text className="text-gray-600 mt-1">
						Configure portal access and permissions for {client?.name || "client"}
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/teams/clients")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Clients
				</Button>
			</div>

			<form onSubmit={handleSubmit} className="space-y-6">
				{/* Access Level */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:shield-check-bold-duotone" size={20} />
							Access Level
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<Label htmlFor="accessLevel">Access Level</Label>
							<Select
								value={formData.accessLevel}
								onValueChange={(value) => handleSelectChange("accessLevel", value)}
							>
								<SelectTrigger id="accessLevel" className="mt-2">
									<SelectValue placeholder="Select access level" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="no_access">No Access</SelectItem>
									<SelectItem value="limited_access">Limited Access</SelectItem>
									<SelectItem value="full_access">Full Access</SelectItem>
								</SelectContent>
							</Select>
							<Text className="text-sm text-muted-foreground mt-2">
								Select the general access level for this client's portal account.
							</Text>
						</div>
					</CardContent>
				</Card>

				{/* Portal Permissions */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:settings-bold-duotone" size={20} />
							Portal Permissions
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<Text className="text-sm text-muted-foreground mb-4">
							Configure specific permissions for what the client can access in their portal
						</Text>
						<div className="space-y-4">
							<div className="flex items-center space-x-3 p-3 rounded-lg border">
								<Checkbox
									id="canViewReports"
									checked={formData.canViewReports || false}
									onCheckedChange={(checked) => handleCheckboxChange("canViewReports", checked === true)}
								/>
								<div className="flex-1">
									<Label htmlFor="canViewReports" className="font-medium cursor-pointer">
										Can View Reports
									</Label>
									<Text className="text-sm text-muted-foreground">
										Allow the client to view project reports and analytics
									</Text>
								</div>
							</div>
							<div className="flex items-center space-x-3 p-3 rounded-lg border">
								<Checkbox
									id="canViewTimelines"
									checked={formData.canViewTimelines || false}
									onCheckedChange={(checked) => handleCheckboxChange("canViewTimelines", checked === true)}
								/>
								<div className="flex-1">
									<Label htmlFor="canViewTimelines" className="font-medium cursor-pointer">
										Can View Timelines
									</Label>
									<Text className="text-sm text-muted-foreground">
										Allow the client to view project timelines and schedules
									</Text>
								</div>
							</div>
							<div className="flex items-center space-x-3 p-3 rounded-lg border">
								<Checkbox
									id="canViewInvoices"
									checked={formData.canViewInvoices || false}
									onCheckedChange={(checked) => handleCheckboxChange("canViewInvoices", checked === true)}
								/>
								<div className="flex-1">
									<Label htmlFor="canViewInvoices" className="font-medium cursor-pointer">
										Can View Invoices
									</Label>
									<Text className="text-sm text-muted-foreground">
										Allow the client to view invoices and billing information
									</Text>
								</div>
							</div>
							<div className="flex items-center space-x-3 p-3 rounded-lg border">
								<Checkbox
									id="canDownloadFiles"
									checked={formData.canDownloadFiles || false}
									onCheckedChange={(checked) => handleCheckboxChange("canDownloadFiles", checked === true)}
								/>
								<div className="flex-1">
									<Label htmlFor="canDownloadFiles" className="font-medium cursor-pointer">
										Can Download Files
									</Label>
									<Text className="text-sm text-muted-foreground">
										Allow the client to download project files and documents
									</Text>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Submit Buttons */}
				<div className="flex justify-end gap-3">
					<Button variant="outline" type="button" onClick={() => navigate("/teams/clients")}>
						Cancel
					</Button>
					<Button type="submit" disabled={isSubmitting}>
						{isSubmitting ? (
							<>
								<Icon icon="solar:loading-circle-bold-duotone" size={18} className="mr-2 animate-spin" />
								Saving...
							</>
						) : (
							<>
								<Icon icon="solar:check-circle-bold-duotone" size={18} className="mr-2" />
								Save Settings
							</>
						)}
					</Button>
				</div>
			</form>
		</div>
	);
}

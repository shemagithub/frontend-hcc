import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Label } from "@/ui/label";
import { useNavigate, useParams } from "react-router";
import { Separator } from "@/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { toast } from "sonner";
import employeeRequestService, { type EmployeeRequest } from "@/api/services/employeeRequestService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function EmployeeRequestDetailPage() {
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();
	const { formatCurrency } = useCurrencyFormat();
	const [request, setRequest] = useState<EmployeeRequest | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		if (id) {
			loadRequest();
		}
	}, [id]);

	const loadRequest = async () => {
		try {
			setIsLoading(true);
			console.log("Loading employee request with ID:", id);
			const response = await employeeRequestService.getEmployeeRequestById(id!);
			console.log("Employee request response:", response);
			if (response && response.success && response.data) {
				setRequest(response.data);
			} else {
				console.warn("Employee request not found in response:", response);
				toast.error("Employee request not found");
				setTimeout(() => navigate("/employee/requests"), 2000);
			}
		} catch (error: any) {
			console.error("Error loading employee request:", error);
			console.error("Error details:", {
				message: error.message,
				response: error.response,
				data: error.response?.data
			});
			if (error.response?.status === 404) {
				toast.error("Employee request not found. It may have been deleted.");
			} else {
				toast.error(error.message || "Failed to load employee request");
			}
			setTimeout(() => navigate("/employee/requests"), 2000);
		} finally {
			setIsLoading(false);
		}
	};

	const getTypeLabel = (type: string) => {
		const typeMap: { [key: string]: string } = {
			resource: "Resource",
			expense: "Expense",
			equipment: "Equipment",
			support: "Support",
			other: "Other"
		};
		return typeMap[type] || type;
	};

	const getStatusLabel = (status: string) => {
		const statusMap: { [key: string]: string } = {
			pending: "Pending",
			approved: "Approved",
			rejected: "Rejected",
			in_progress: "In Progress",
			completed: "Completed",
			cancelled: "Cancelled"
		};
		return statusMap[status] || status;
	};

	const getStatusVariant = (status: string) => {
		switch (status) {
			case 'approved':
			case 'completed':
				return 'success';
			case 'rejected':
			case 'cancelled':
				return 'destructive';
			case 'in_progress':
				return 'warning';
			case 'pending':
				return 'secondary';
			default:
				return 'secondary';
		}
	};

	const getPriorityLabel = (priority: string) => {
		const priorityMap: { [key: string]: string } = {
			low: "Low",
			medium: "Medium",
			high: "High",
			urgent: "Urgent"
		};
		return priorityMap[priority] || priority;
	};

	const getPriorityVariant = (priority: string) => {
		switch (priority) {
			case 'urgent':
				return 'destructive';
			case 'high':
				return 'warning';
			case 'medium':
				return 'secondary';
			case 'low':
				return 'outline';
			default:
				return 'secondary';
		}
	};

	if (isLoading) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Request Details</h1>
						<Text className="text-gray-600 mt-1">Loading request information...</Text>
					</div>
					<Button variant="outline" onClick={() => navigate("/employee/requests")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Requests
					</Button>
				</div>
				<Card>
					<CardContent className="py-12">
						<div className="text-center">
							<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin mx-auto mb-4" />
							<Text className="text-muted-foreground">Loading request details...</Text>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (!request) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Request Details</h1>
						<Text className="text-gray-600 mt-1">Request not found</Text>
					</div>
					<Button variant="outline" onClick={() => navigate("/employee/requests")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Requests
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Request: {request.id}</h1>
					<Text className="text-gray-600 mt-1">Request ID: {request.id}</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/employee/requests")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Requests
				</Button>
			</div>

			{/* Request Overview Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Status</CardTitle>
					</CardHeader>
					<CardContent>
						<Badge variant={getStatusVariant(request.status)} className="text-sm">
							{getStatusLabel(request.status)}
						</Badge>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Type</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-sm font-medium">
							{getTypeLabel(request.requestType)}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Priority</CardTitle>
					</CardHeader>
					<CardContent>
						<Badge variant={getPriorityVariant(request.priority)} className="text-sm">
							{getPriorityLabel(request.priority)}
						</Badge>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Amount</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-sm font-medium">
							{request.amount ? formatCurrency(request.amount, request.currency || 'USD') : "N/A"}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Main Content */}
			<Tabs defaultValue="overview" className="w-full">
				<TabsList>
					<TabsTrigger value="overview">Overview</TabsTrigger>
					<TabsTrigger value="details">Details</TabsTrigger>
					<TabsTrigger value="approval">Approval Info</TabsTrigger>
				</TabsList>

				{/* Overview Tab */}
				<TabsContent value="overview" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Request Overview</CardTitle>
							<CardDescription>Basic information about this request</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Request ID</Label>
									<div className="mt-1">
										<Text className="font-medium">{request.id}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Status</Label>
									<div className="mt-1">
										<Badge variant={getStatusVariant(request.status)}>
											{getStatusLabel(request.status)}
										</Badge>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Request Type</Label>
									<div className="mt-1">
										<Text className="font-medium">{getTypeLabel(request.requestType)}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Priority</Label>
									<div className="mt-1">
										<Badge variant={getPriorityVariant(request.priority)}>
											{getPriorityLabel(request.priority)}
										</Badge>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Project</Label>
									<div className="mt-1">
										<Text className="font-medium">{request.projectName || "Not specified"}</Text>
										{request.projectCode && (
											<Text className="text-sm text-muted-foreground">({request.projectCode})</Text>
										)}
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Amount</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{request.amount ? formatCurrency(request.amount, request.currency || 'USD') : "Not specified"}
										</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Requested Date</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{request.requestedDate ? new Date(request.requestedDate).toLocaleDateString() : "Not set"}
										</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Required Date</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{request.requiredDate ? new Date(request.requiredDate).toLocaleDateString() : "Not specified"}
										</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Submitted By</Label>
									<div className="mt-1">
										<Text className="font-medium">{request.staffName || "Not specified"}</Text>
										{request.staffPosition && (
											<Text className="text-sm text-muted-foreground">({request.staffPosition})</Text>
										)}
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Department</Label>
									<div className="mt-1">
										<Text className="font-medium">{request.departmentName || "Not specified"}</Text>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Details Tab */}
				<TabsContent value="details" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Request Details</CardTitle>
							<CardDescription>Detailed information about this request</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div>
								<Label className="text-sm font-medium text-muted-foreground">Title</Label>
								<div className="mt-2">
									<Text className="font-medium text-lg">{request.title}</Text>
								</div>
							</div>

							<Separator />

							<div>
								<Label className="text-sm font-medium text-muted-foreground">Description</Label>
								<div className="mt-2 p-4 bg-muted rounded-lg">
									<Text className="whitespace-pre-wrap">{request.description}</Text>
								</div>
							</div>

							{request.notes && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Additional Notes</Label>
										<div className="mt-2 p-4 bg-muted rounded-lg">
											<Text className="whitespace-pre-wrap">{request.notes}</Text>
										</div>
									</div>
								</>
							)}

							{request.attachments && request.attachments.length > 0 && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Attachments</Label>
										<div className="mt-2 space-y-2">
											{request.attachments.map((attachment, index) => (
												<div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
													<Icon icon="solar:file-text-bold-duotone" className="h-5 w-5" />
													<Text className="text-sm">{attachment}</Text>
												</div>
											))}
										</div>
									</div>
								</>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				{/* Approval Info Tab */}
				<TabsContent value="approval" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Approval Information</CardTitle>
							<CardDescription>Status and approval details for this request</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="space-y-4">
								<div className="flex items-start gap-4">
									<div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
										<Icon icon="solar:document-text-bold-duotone" className="h-5 w-5 text-blue-600" />
									</div>
									<div className="flex-1">
										<Text className="font-medium">Status</Text>
										<div className="mt-1">
											<Badge variant={getStatusVariant(request.status)}>
												{getStatusLabel(request.status)}
											</Badge>
										</div>
									</div>
								</div>

								{request.approvedByName && (
									<div className="flex items-start gap-4">
										<div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
											<Icon icon="solar:user-check-bold-duotone" className="h-5 w-5 text-green-600" />
										</div>
										<div className="flex-1">
											<Text className="font-medium">Approved By</Text>
											<Text className="text-sm text-muted-foreground">
												{request.approvedByName}
											</Text>
										</div>
									</div>
								)}

								{request.approvalDate && (
									<div className="flex items-start gap-4">
										<div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
											<Icon icon="solar:calendar-check-bold-duotone" className="h-5 w-5 text-green-600" />
										</div>
										<div className="flex-1">
											<Text className="font-medium">Approval Date</Text>
											<Text className="text-sm text-muted-foreground">
												{new Date(request.approvalDate).toLocaleDateString('en-US', {
													weekday: 'long',
													year: 'numeric',
													month: 'long',
													day: 'numeric'
												})}
											</Text>
										</div>
									</div>
								)}

								{request.rejectionReason && (
									<div className="flex items-start gap-4">
										<div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
											<Icon icon="solar:close-circle-bold-duotone" className="h-5 w-5 text-red-600" />
										</div>
										<div className="flex-1">
											<Text className="font-medium">Rejection Reason</Text>
											<div className="mt-1 p-3 bg-red-50 rounded-lg">
												<Text className="text-sm">{request.rejectionReason}</Text>
											</div>
										</div>
									</div>
								)}

								<div className="flex items-start gap-4">
									<div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
										<Icon icon="solar:calendar-bold-duotone" className="h-5 w-5 text-gray-600" />
									</div>
									<div className="flex-1">
										<Text className="font-medium">Created At</Text>
										<Text className="text-sm text-muted-foreground">
											{request.createdAt ? new Date(request.createdAt).toLocaleString() : "Not available"}
										</Text>
									</div>
								</div>

								{request.updatedAt && (
									<div className="flex items-start gap-4">
										<div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
											<Icon icon="solar:refresh-bold-duotone" className="h-5 w-5 text-gray-600" />
										</div>
										<div className="flex-1">
											<Text className="font-medium">Last Updated</Text>
											<Text className="text-sm text-muted-foreground">
												{new Date(request.updatedAt).toLocaleString()}
											</Text>
										</div>
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

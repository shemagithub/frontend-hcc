import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import employeeRequestService, { type EmployeeRequest } from "@/api/services/employeeRequestService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function EmployeeRequestsPage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [searchTerm, setSearchTerm] = useState("");
	const [typeFilter, setTypeFilter] = useState("all");
	const [statusFilter, setStatusFilter] = useState("all");
	const [requests, setRequests] = useState<EmployeeRequest[]>([]);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		loadRequests();
	}, []);

	const loadRequests = async () => {
		try {
			setIsLoading(true);
			const params: any = {
				limit: 1000,
			};
			const response = await employeeRequestService.getEmployeeRequests(params);
			if (response.success && response.data) {
				setRequests(Array.isArray(response.data) ? response.data : []);
			} else {
				setRequests([]);
			}
		} catch (error: any) {
			console.error("Error loading employee requests:", error);
			toast.error(error.message || "Failed to load employee requests");
			setRequests([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredRequests = requests.filter(request => {
		const matchesSearch = !searchTerm || 
			request.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			request.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			request.projectName?.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesType = typeFilter === "all" || request.requestType === typeFilter;
		const matchesStatus = statusFilter === "all" || request.status === statusFilter;
		return matchesSearch && matchesType && matchesStatus;
	});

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

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Resource & Expense Requests</h1>
					<Text className="text-gray-600 mt-1">
						Manage your resource and expense requests
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Button onClick={() => navigate("/employee/requests/create")}>
						<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
						Create Request
					</Button>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Requests</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4 mb-4">
						<div className="flex items-center gap-4">
							<div className="flex-1">
								<Input
									placeholder="Search by title, description, or project..."
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
								/>
							</div>
							<div className="w-48">
								<Select value={typeFilter} onValueChange={setTypeFilter}>
									<SelectTrigger>
										<SelectValue placeholder="Filter by type" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Types</SelectItem>
										<SelectItem value="resource">Resource</SelectItem>
										<SelectItem value="expense">Expense</SelectItem>
										<SelectItem value="equipment">Equipment</SelectItem>
										<SelectItem value="support">Support</SelectItem>
										<SelectItem value="other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="w-48">
								<Select value={statusFilter} onValueChange={setStatusFilter}>
									<SelectTrigger>
										<SelectValue placeholder="Filter by status" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Status</SelectItem>
										<SelectItem value="pending">Pending</SelectItem>
										<SelectItem value="approved">Approved</SelectItem>
										<SelectItem value="rejected">Rejected</SelectItem>
										<SelectItem value="in_progress">In Progress</SelectItem>
										<SelectItem value="completed">Completed</SelectItem>
										<SelectItem value="cancelled">Cancelled</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
					</div>

					{isLoading ? (
						<div className="text-center py-8">
							<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin mx-auto mb-2" />
							<Text className="text-muted-foreground">Loading requests...</Text>
						</div>
					) : filteredRequests.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							<Icon icon="solar:document-text-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
							<p>No requests found. Create your first request!</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Request ID</TableHead>
									<TableHead>Title</TableHead>
									<TableHead>Type</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Amount</TableHead>
									<TableHead>Priority</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Date</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredRequests.map((request) => (
									<TableRow key={request.id || request.dbId}>
										<TableCell className="font-medium">{request.id}</TableCell>
										<TableCell>
											<div className="max-w-xs">
												<Text className="font-medium truncate">{request.title}</Text>
											</div>
										</TableCell>
										<TableCell>
											<Badge variant="secondary">{getTypeLabel(request.requestType)}</Badge>
										</TableCell>
										<TableCell>{request.projectName || "No project"}</TableCell>
										<TableCell>
											{request.amount ? formatCurrency(request.amount, request.currency || 'USD') : "N/A"}
										</TableCell>
										<TableCell>
											<Badge variant={getPriorityVariant(request.priority)}>
												{getPriorityLabel(request.priority)}
											</Badge>
										</TableCell>
										<TableCell>
											<Badge variant={getStatusVariant(request.status)}>
												{getStatusLabel(request.status)}
											</Badge>
										</TableCell>
										<TableCell>
											{request.requestedDate ? new Date(request.requestedDate).toLocaleDateString() : "N/A"}
										</TableCell>
										<TableCell>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => {
													const requestIdToUse = request.dbId || request.id;
													if (requestIdToUse) {
														navigate(`/employee/requests/${requestIdToUse}`);
													}
												}}
											>
												<Icon icon="solar:eye-bold-duotone" className="h-4 w-4 mr-1" />
												View Details
											</Button>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

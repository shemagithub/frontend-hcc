import { useState } from "react";
import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/ui/dialog";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";

interface FundRequest {
	id: string;
	title: string;
	project: string;
	requestedAmount: number;
	approvedAmount: number;
	requestDate: string;
	approvalDate: string;
	status: "pending" | "under_review" | "approved" | "rejected" | "disbursed";
	requestedBy: string;
	approvedBy: string;
	purpose: string;
	justification: string;
	priority: "low" | "medium" | "high" | "urgent";
}

const mockFundRequests: FundRequest[] = [
	{
		id: "FR-001",
		title: "Equipment Purchase - Phase 1",
		project: "Smart City Infrastructure Development",
		requestedAmount: 500000,
		approvedAmount: 450000,
		requestDate: "2024-01-15",
		approvalDate: "2024-01-20",
		status: "disbursed",
		requestedBy: "John Smith",
		approvedBy: "Finance Director",
		purpose: "Purchase of IoT sensors and monitoring equipment for smart city infrastructure",
		justification:
			"Critical equipment needed for project phase 1 implementation. Delays in procurement will impact project timeline.",
		priority: "high",
	},
	{
		id: "FR-002",
		title: "Software Licenses",
		project: "Renewable Energy Grid Integration",
		requestedAmount: 75000,
		approvedAmount: 0,
		requestDate: "2024-02-01",
		approvalDate: "",
		status: "under_review",
		requestedBy: "Sarah Johnson",
		approvedBy: "",
		purpose: "Annual software licenses for grid monitoring and control systems",
		justification: "Required for continued operation of monitoring systems. Current licenses expire in 30 days.",
		priority: "urgent",
	},
	{
		id: "FR-003",
		title: "Training and Certification",
		project: "Digital Healthcare Platform",
		requestedAmount: 25000,
		approvedAmount: 25000,
		requestDate: "2024-01-25",
		approvalDate: "2024-01-28",
		status: "approved",
		requestedBy: "Mike Chen",
		approvedBy: "HR Manager",
		purpose: "Team training for healthcare compliance and security certifications",
		justification: "Essential for meeting regulatory requirements and ensuring project compliance.",
		priority: "medium",
	},
	{
		id: "FR-004",
		title: "Infrastructure Upgrade",
		project: "Transportation Management System",
		requestedAmount: 200000,
		approvedAmount: 0,
		requestDate: "2024-02-10",
		approvalDate: "",
		status: "rejected",
		requestedBy: "Lisa Wang",
		approvedBy: "CTO",
		purpose: "Server infrastructure upgrade to handle increased traffic load",
		justification: "Current infrastructure cannot handle projected traffic. Upgrade necessary for system stability.",
		priority: "high",
	},
	{
		id: "FR-005",
		title: "Marketing and Outreach",
		project: "Environmental Monitoring System",
		requestedAmount: 15000,
		approvedAmount: 10000,
		requestDate: "2024-01-30",
		approvalDate: "2024-02-05",
		status: "disbursed",
		requestedBy: "David Lee",
		approvedBy: "Marketing Director",
		purpose: "Marketing materials and community outreach for environmental awareness",
		justification: "Important for stakeholder engagement and project visibility in the community.",
		priority: "low",
	},
	{
		id: "FR-006",
		title: "Emergency Response Equipment",
		project: "Smart City Infrastructure Development",
		requestedAmount: 100000,
		approvedAmount: 0,
		requestDate: "2024-02-15",
		approvalDate: "",
		status: "pending",
		requestedBy: "John Smith",
		approvedBy: "",
		purpose: "Emergency response equipment for disaster management integration",
		justification: "Required for emergency response capabilities as per city requirements.",
		priority: "urgent",
	},
];

const statusColors = {
	pending: "secondary",
	under_review: "warning",
	approved: "success",
	rejected: "destructive",
	disbursed: "default",
} as const;

const priorityColors = {
	low: "secondary",
	medium: "default",
	high: "warning",
	urgent: "destructive",
} as const;

export default function FundRequestsPage() {
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [selectedRequest, setSelectedRequest] = useState<FundRequest | null>(null);

	const filteredRequests = mockFundRequests.filter((request) => {
		const matchesSearch =
			request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			request.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
			request.requestedBy.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesStatus = statusFilter === "all" || request.status === statusFilter;
		return matchesSearch && matchesStatus;
	});

	const totalRequested = filteredRequests.reduce((sum, request) => sum + request.requestedAmount, 0);
	const totalApproved = filteredRequests.reduce((sum, request) => sum + request.approvedAmount, 0);
	const pendingRequests = filteredRequests.filter((request) => request.status === "pending").length;
	const approvedRequests = filteredRequests.filter((request) => request.status === "approved").length;
	const disbursedRequests = filteredRequests.filter((request) => request.status === "disbursed").length;

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
			minimumFractionDigits: 0,
		}).format(amount);
	};

	const getStatusLabel = (status: string) => {
		return status
			.split("_")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const getPriorityLabel = (priority: string) => {
		return priority.charAt(0).toUpperCase() + priority.slice(1);
	};

	const getApprovalRate = () => {
		const totalRequests = filteredRequests.length;
		const approvedCount = approvedRequests + disbursedRequests;
		return totalRequests > 0 ? Math.round((approvedCount / totalRequests) * 100) : 0;
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Fund Requests</h1>
					<p className="text-muted-foreground">Manage and track project funding requests and approvals</p>
				</div>
				<Button>
					<Icon icon="solar:add-circle-bold-duotone" className="mr-2 h-4 w-4" />
					New Fund Request
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Requests</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{filteredRequests.length}</div>
						<p className="text-xs text-muted-foreground">{pendingRequests} pending approval</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Requested</CardTitle>
						<Icon icon="solar:dollar-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{formatCurrency(totalRequested)}</div>
						<p className="text-xs text-muted-foreground">{formatCurrency(totalApproved)} approved</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Approval Rate</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{getApprovalRate()}%</div>
						<p className="text-xs text-muted-foreground">{approvedRequests + disbursedRequests} approved</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Disbursed</CardTitle>
						<Icon icon="solar:card-send-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{disbursedRequests}</div>
						<p className="text-xs text-muted-foreground">Funds released</p>
					</CardContent>
				</Card>
			</div>

			{/* Fund Requests Table */}
			<Card>
				<CardHeader>
					<CardTitle>Fund Requests</CardTitle>
					<CardDescription>Track all funding requests and their approval status</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="flex items-center space-x-2 mb-4">
						<Input
							placeholder="Search fund requests..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="max-w-sm"
						/>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-[180px]">
								<SelectValue placeholder="Filter by status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Status</SelectItem>
								<SelectItem value="pending">Pending</SelectItem>
								<SelectItem value="under_review">Under Review</SelectItem>
								<SelectItem value="approved">Approved</SelectItem>
								<SelectItem value="rejected">Rejected</SelectItem>
								<SelectItem value="disbursed">Disbursed</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Request</TableHead>
								<TableHead>Project</TableHead>
								<TableHead>Amount</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Priority</TableHead>
								<TableHead>Requested By</TableHead>
								<TableHead>Date</TableHead>
								<TableHead>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredRequests.map((request) => (
								<TableRow key={request.id}>
									<TableCell>
										<div>
											<div className="font-medium">{request.title}</div>
											<div className="text-sm text-muted-foreground">{request.id}</div>
										</div>
									</TableCell>
									<TableCell>{request.project}</TableCell>
									<TableCell>
										<div className="space-y-1">
											<div className="font-medium">{formatCurrency(request.requestedAmount)}</div>
											{request.approvedAmount > 0 && (
												<div className="text-sm text-green-600">Approved: {formatCurrency(request.approvedAmount)}</div>
											)}
										</div>
									</TableCell>
									<TableCell>
										<Badge variant={statusColors[request.status]}>{getStatusLabel(request.status)}</Badge>
									</TableCell>
									<TableCell>
										<Badge variant={priorityColors[request.priority]}>{getPriorityLabel(request.priority)}</Badge>
									</TableCell>
									<TableCell>{request.requestedBy}</TableCell>
									<TableCell>
										<div className="text-sm">
											<div>Request: {request.requestDate}</div>
											{request.approvalDate && (
												<div className="text-muted-foreground">Approval: {request.approvalDate}</div>
											)}
										</div>
									</TableCell>
									<TableCell>
										<div className="flex items-center space-x-2">
											<Dialog>
												<DialogTrigger asChild>
													<Button variant="ghost" size="sm" onClick={() => setSelectedRequest(request)}>
														<Icon icon="solar:eye-bold-duotone" className="h-4 w-4" />
													</Button>
												</DialogTrigger>
												<DialogContent className="max-w-2xl">
													<DialogHeader>
														<DialogTitle>{selectedRequest?.title}</DialogTitle>
														<DialogDescription>
															{selectedRequest?.id} - {selectedRequest?.project}
														</DialogDescription>
													</DialogHeader>
													<div className="space-y-4">
														<div className="grid grid-cols-2 gap-4">
															<div>
																<h4 className="font-medium mb-2">Requested Amount</h4>
																<p className="text-lg font-semibold">
																	{selectedRequest && formatCurrency(selectedRequest.requestedAmount)}
																</p>
															</div>
															<div>
																<h4 className="font-medium mb-2">Approved Amount</h4>
																<p className="text-lg font-semibold text-green-600">
																	{selectedRequest && selectedRequest.approvedAmount > 0
																		? formatCurrency(selectedRequest.approvedAmount)
																		: "Not approved"}
																</p>
															</div>
														</div>
														<div>
															<h4 className="font-medium mb-2">Purpose</h4>
															<p className="text-sm text-muted-foreground">{selectedRequest?.purpose}</p>
														</div>
														<div>
															<h4 className="font-medium mb-2">Justification</h4>
															<p className="text-sm text-muted-foreground">{selectedRequest?.justification}</p>
														</div>
														<div className="grid grid-cols-2 gap-4">
															<div>
																<h4 className="font-medium mb-2">Status</h4>
																<Badge variant={selectedRequest && statusColors[selectedRequest.status]}>
																	{selectedRequest && getStatusLabel(selectedRequest.status)}
																</Badge>
															</div>
															<div>
																<h4 className="font-medium mb-2">Priority</h4>
																<Badge variant={selectedRequest && priorityColors[selectedRequest.priority]}>
																	{selectedRequest && getPriorityLabel(selectedRequest.priority)}
																</Badge>
															</div>
														</div>
													</div>
												</DialogContent>
											</Dialog>
											<Button variant="ghost" size="sm">
												<Icon icon="solar:edit-bold-duotone" className="h-4 w-4" />
											</Button>
											<Button variant="ghost" size="sm">
												<Icon icon="solar:download-bold-duotone" className="h-4 w-4" />
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	);
}

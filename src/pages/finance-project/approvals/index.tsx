import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";

// Mock data
const approvalRequests = [
	{ id: 1, type: "Budget Increase", project: "REMA Impact Study", amount: 300000, requestedBy: "Project Manager", date: "2024-02-18", status: "Approved", approvedBy: "Department Director", decisionDate: "2024-02-19" },
	{ id: 2, type: "Expense Approval", project: "RWB Infrastructure", amount: 45000, requestedBy: "FinanceProject", date: "2024-02-19", status: "Pending", approvedBy: null, decisionDate: null },
	{ id: 3, type: "Payment Approval", project: "WASAC Water Supply", amount: 125000, requestedBy: "FinanceProject", date: "2024-02-20", status: "Pending", approvedBy: null, decisionDate: null },
	{ id: 4, type: "Budget Revision", project: "WASAC Water Supply", amount: 0, requestedBy: "Department Director", date: "2024-02-20", status: "Pending", approvedBy: null, decisionDate: null },
];

export default function ApprovalsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("all");

	const filteredRequests = approvalRequests.filter(r => {
		if (activeTab === 'pending') return r.status === "Pending";
		if (activeTab === 'approved') return r.status === "Approved";
		if (activeTab === 'rejected') return r.status === "Rejected";
		return true;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Approvals</h1>
					<Text className="text-gray-600 mt-1">
						Budget increase requests, expense approvals, and payment approvals
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/finance-project/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Requests</CardTitle>
						<Icon icon="solar:document-add-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{approvalRequests.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							All requests
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{approvalRequests.filter(r => r.status === "Pending").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting decision
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Approved</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{approvalRequests.filter(r => r.status === "Approved").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Completed
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Amount</CardTitle>
						<Icon icon="solar:dollar-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">
							${(approvalRequests.reduce((sum, r) => sum + r.amount, 0) / 1000).toFixed(0)}K
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Pending approval
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Approval Requests</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="all">All Requests</TabsTrigger>
							<TabsTrigger value="pending">Pending</TabsTrigger>
							<TabsTrigger value="approved">Approved</TabsTrigger>
							<TabsTrigger value="rejected">Rejected</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Type</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Amount</TableHead>
										<TableHead>Requested By</TableHead>
										<TableHead>Date</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Approved By</TableHead>
										<TableHead>Decision Date</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredRequests.map((request) => (
										<TableRow key={request.id}>
											<TableCell className="font-medium">{request.type}</TableCell>
											<TableCell>{request.project}</TableCell>
											<TableCell>{request.amount > 0 ? `$${(request.amount / 1000).toFixed(0)}K` : "N/A"}</TableCell>
											<TableCell>{request.requestedBy}</TableCell>
											<TableCell>{new Date(request.date).toLocaleDateString()}</TableCell>
											<TableCell>
												<Badge variant={request.status === "Approved" ? "default" : request.status === "Rejected" ? "destructive" : "outline"}>
													{request.status}
												</Badge>
											</TableCell>
											<TableCell>{request.approvedBy || "-"}</TableCell>
											<TableCell>{request.decisionDate ? new Date(request.decisionDate).toLocaleDateString() : "-"}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { toast } from "sonner";
import financeProjectService, { type ApprovalsResponse } from "@/api/services/financeProjectService";

export default function ApprovalsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("all");
	const [approvalsData, setApprovalsData] = useState<ApprovalsResponse | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		loadApprovals();
	}, [activeTab]);

	const loadApprovals = async () => {
		try {
			setLoading(true);
			const status = activeTab === 'all' ? undefined : activeTab;
			const data = await financeProjectService.getApprovals({ status });
			setApprovalsData(data);
		} catch (error: any) {
			console.error('Error loading approvals:', error);
			toast.error(error.message || 'Failed to load approvals');
		} finally {
			setLoading(false);
		}
	};

	if (!approvalsData) {
		return (
			<div className="flex items-center justify-center h-64">
				<Text>{loading ? 'Loading approvals...' : 'No data available'}</Text>
			</div>
		);
	}

	const { data: approvalRequests, stats } = approvalsData;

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
						<div className="text-2xl font-bold text-blue-600">{stats.total}</div>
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
							{stats.pending}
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
							{stats.approved}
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
							${(stats.totalAmount / 1000).toFixed(0)}K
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
									{loading ? (
										<TableRow>
											<TableCell colSpan={8} className="text-center py-8">
												Loading approvals...
											</TableCell>
										</TableRow>
									) : filteredRequests.length === 0 ? (
										<TableRow>
											<TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
												No approval requests found
											</TableCell>
										</TableRow>
									) : (
										filteredRequests.map((request) => (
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
									)))}
								</TableBody>
							</Table>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


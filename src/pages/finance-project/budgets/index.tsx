import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Progress } from "@/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";

// Mock data
const mockBudgets = [
	{ id: 1, project: "WASAC Water Supply", approvedBudget: 5000000, revisedBudget: 5000000, actual: 4250000, variance: -750000, status: "On Track" },
	{ id: 2, project: "RWB Infrastructure", approvedBudget: 3500000, revisedBudget: 3500000, actual: 2800000, variance: -700000, status: "On Track" },
	{ id: 3, project: "REMA Impact Study", approvedBudget: 2500000, revisedBudget: 2800000, actual: 2200000, variance: -600000, status: "Warning" },
];

const budgetRequests = [
	{ id: 1, project: "REMA Impact Study", requestType: "Budget Increase", amount: 300000, requestedBy: "Project Manager", date: "2024-02-18", status: "Approved", reason: "Additional ESIA requirements" },
	{ id: 2, project: "WASAC Water Supply", requestType: "Budget Revision", amount: 0, requestedBy: "Department Director", date: "2024-02-20", status: "Pending", reason: "Scope adjustment" },
];

export default function BudgetsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("overview");

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Budgets</h1>
					<Text className="text-gray-600 mt-1">
						Track approved budgets, revisions, and budget requests
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/finance-project/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Budget Management</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-3">
							<TabsTrigger value="overview">Budget Overview</TabsTrigger>
							<TabsTrigger value="requests">Budget Requests</TabsTrigger>
							<TabsTrigger value="revisions">Budget Revisions</TabsTrigger>
						</TabsList>

						<TabsContent value="overview" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Approved Budget</TableHead>
										<TableHead>Revised Budget</TableHead>
										<TableHead>Actual Spend</TableHead>
										<TableHead>Variance</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{mockBudgets.map((budget) => (
										<TableRow key={budget.id}>
											<TableCell className="font-medium">{budget.project}</TableCell>
											<TableCell>${(budget.approvedBudget / 1000).toFixed(0)}K</TableCell>
											<TableCell>${(budget.revisedBudget / 1000).toFixed(0)}K</TableCell>
											<TableCell>${(budget.actual / 1000).toFixed(0)}K</TableCell>
											<TableCell className={budget.variance < 0 ? "text-green-600" : "text-red-600"}>
												${(Math.abs(budget.variance) / 1000).toFixed(0)}K
											</TableCell>
											<TableCell>
												<Badge variant={budget.status === "On Track" ? "default" : "secondary"}>
													{budget.status}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="requests" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Request Type</TableHead>
										<TableHead>Amount</TableHead>
										<TableHead>Requested By</TableHead>
										<TableHead>Date</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{budgetRequests.map((request) => (
										<TableRow key={request.id}>
											<TableCell className="font-medium">{request.project}</TableCell>
											<TableCell>{request.requestType}</TableCell>
											<TableCell>{request.amount > 0 ? `$${(request.amount / 1000).toFixed(0)}K` : "N/A"}</TableCell>
											<TableCell>{request.requestedBy}</TableCell>
											<TableCell>{new Date(request.date).toLocaleDateString()}</TableCell>
											<TableCell>
												<Badge variant={request.status === "Approved" ? "default" : "outline"}>
													{request.status}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="revisions" className="mt-4">
							<div className="text-center py-8 text-muted-foreground">
								Budget revision history and tracking
							</div>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


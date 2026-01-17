import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Progress } from "@/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { toast } from "sonner";
import financeProjectService, { type BudgetsData } from "@/api/services/financeProjectService";

export default function BudgetsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("overview");
	const [budgetsData, setBudgetsData] = useState<BudgetsData | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		loadBudgets();
	}, []);

	const loadBudgets = async () => {
		try {
			setLoading(true);
			const data = await financeProjectService.getBudgets();
			setBudgetsData(data);
		} catch (error: any) {
			console.error('Error loading budgets:', error);
			toast.error(error.message || 'Failed to load budgets');
		} finally {
			setLoading(false);
		}
	};

	if (!budgetsData) {
		return (
			<div className="flex items-center justify-center h-64">
				<Text>{loading ? 'Loading budgets...' : 'No data available'}</Text>
			</div>
		);
	}

	const { budgets, budgetRequests } = budgetsData;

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
									{loading && (
										<TableRow>
											<TableCell colSpan={6} className="text-center py-8">
												Loading budgets...
											</TableCell>
										</TableRow>
									)}

									{!loading && budgets.length === 0 && (
										<TableRow>
											<TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
												No budgets found
											</TableCell>
										</TableRow>
									)}

									{!loading &&
										budgets.length > 0 &&
										budgets.map((budget) => (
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
									{loading && (
										<TableRow>
											<TableCell colSpan={6} className="text-center py-8">
												Loading requests...
											</TableCell>
										</TableRow>
									)}

									{!loading && budgetRequests.length === 0 && (
										<TableRow>
											<TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
												No budget requests found
											</TableCell>
										</TableRow>
									)}

									{!loading &&
										budgetRequests.length > 0 &&
										budgetRequests.map((request) => (
										<TableRow key={request.id}>
											<TableCell className="font-medium">{request.project}</TableCell>
											<TableCell>{request.requestType}</TableCell>
												<TableCell>
													{request.amount > 0 ? `$${(request.amount / 1000).toFixed(0)}K` : "N/A"}
												</TableCell>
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


import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Input } from "@/ui/input";
import { toast } from "sonner";
import financeProjectService, { type ExpensesResponse } from "@/api/services/financeProjectService";

export default function ExpensesPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState("all");
	const [expensesData, setExpensesData] = useState<ExpensesResponse | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		loadExpenses();
	}, [activeTab]);

	const loadExpenses = async () => {
		try {
			setLoading(true);
			const status = activeTab === 'all' ? undefined : activeTab;
			const data = await financeProjectService.getExpenses({ status, search: searchTerm || undefined });
			setExpensesData(data);
		} catch (error: any) {
			console.error('Error loading expenses:', error);
			toast.error(error.message || 'Failed to load expenses');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		loadExpenses();
	}, [searchTerm]);

	if (!expensesData) {
		return (
			<div className="flex items-center justify-center h-64">
				<Text>{loading ? 'Loading expenses...' : 'No data available'}</Text>
			</div>
		);
	}

	const { data: expenses, categories: expenseCategories, stats } = expensesData;

	const filteredExpenses = expenses.filter(e => {
		const matchesSearch = !searchTerm || e.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
			e.category.toLowerCase().includes(searchTerm.toLowerCase());
		
		if (activeTab === 'pending') return matchesSearch && e.status === "pending";
		if (activeTab === 'approved') return matchesSearch && e.status === "approved";
		if (activeTab === 'rejected') return matchesSearch && e.status === "rejected";
		return matchesSearch;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Expenses</h1>
					<Text className="text-gray-600 mt-1">
						Track expenses by category, project, and approval status
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button onClick={() => navigate("/finance-project/expenses/add")}>
						<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
						Add Expense
					</Button>
					<Button variant="outline" onClick={() => navigate("/finance-project/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
						<Icon icon="solar:bill-list-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							${(stats.totalAmount / 1000).toFixed(0)}K
						</div>
						<Text variant="body2" className="text-muted-foreground">
							All expenses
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
							Awaiting approval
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
							Approved expenses
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Categories</CardTitle>
						<Icon icon="solar:folder-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">{expenseCategories.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							Expense types
						</Text>
					</CardContent>
				</Card>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle>Expenses</CardTitle>
							<Input
								placeholder="Search expenses..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-64"
							/>
						</div>
					</CardHeader>
					<CardContent>
						<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
							<TabsList className="grid w-full grid-cols-4">
								<TabsTrigger value="all">All</TabsTrigger>
								<TabsTrigger value="pending">Pending</TabsTrigger>
								<TabsTrigger value="approved">Approved</TabsTrigger>
								<TabsTrigger value="rejected">Rejected</TabsTrigger>
							</TabsList>

							<TabsContent value={activeTab} className="mt-4">
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Project</TableHead>
											<TableHead>Category</TableHead>
											<TableHead>Amount</TableHead>
											<TableHead>Date</TableHead>
											<TableHead>Status</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{loading ? (
											<TableRow>
												<TableCell colSpan={5} className="text-center py-8">
													Loading expenses...
												</TableCell>
											</TableRow>
										) : filteredExpenses.length === 0 ? (
											<TableRow>
												<TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
													No expenses found
												</TableCell>
											</TableRow>
										) : (
											filteredExpenses.map((expense) => (
												<TableRow key={expense.id}>
													<TableCell className="font-medium">{expense.project}</TableCell>
													<TableCell>{expense.category}</TableCell>
													<TableCell>${(expense.amount / 1000).toFixed(1)}K</TableCell>
													<TableCell>{new Date(expense.date).toLocaleDateString()}</TableCell>
													<TableCell>
														<Badge variant={expense.status === "approved" ? "default" : expense.status === "rejected" ? "destructive" : "outline"}>
															{expense.status.charAt(0).toUpperCase() + expense.status.slice(1)}
														</Badge>
													</TableCell>
												</TableRow>
											))
										)}
									</TableBody>
								</Table>
							</TabsContent>
						</Tabs>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Expenses by Category</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{expenseCategories.map((category, index) => (
								<div key={index} className="p-3 rounded-lg border">
									<div className="flex items-center justify-between mb-2">
										<Text className="font-medium">{category.category}</Text>
										<Text className="font-bold">${(category.total / 1000).toFixed(0)}K</Text>
									</div>
									<Text variant="body2" className="text-muted-foreground">
										{category.count} entries
									</Text>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}


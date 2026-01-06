import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Input } from "@/ui/input";

// Mock data
const mockExpenses = [
	{ id: 1, project: "WASAC Water Supply", category: "Personnel", amount: 125000, date: "2024-02-20", status: "Approved", approvedBy: "Department Director" },
	{ id: 2, project: "RWB Infrastructure", category: "Transport & Fuel", amount: 45000, date: "2024-02-19", status: "Pending", approvedBy: null },
	{ id: 3, project: "REMA Impact Study", category: "Consultants", amount: 85000, date: "2024-02-18", status: "Approved", approvedBy: "Department Director" },
	{ id: 4, project: "WASAC Water Supply", category: "Field Activities", amount: 32000, date: "2024-02-17", status: "Rejected", approvedBy: null },
];

const expenseCategories = [
	{ category: "Personnel", total: 1200000, count: 15 },
	{ category: "Transport & Fuel", total: 450000, count: 8 },
	{ category: "Field Activities", total: 380000, count: 12 },
	{ category: "Consultants", total: 900000, count: 10 },
	{ category: "Materials", total: 420000, count: 6 },
];

export default function ExpensesPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState("all");

	const filteredExpenses = mockExpenses.filter(e => {
		const matchesSearch = e.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
			e.category.toLowerCase().includes(searchTerm.toLowerCase());
		
		if (activeTab === 'pending') return matchesSearch && e.status === "Pending";
		if (activeTab === 'approved') return matchesSearch && e.status === "Approved";
		if (activeTab === 'rejected') return matchesSearch && e.status === "Rejected";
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
							${(mockExpenses.reduce((sum, e) => sum + e.amount, 0) / 1000).toFixed(0)}K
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
							{mockExpenses.filter(e => e.status === "Pending").length}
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
							{mockExpenses.filter(e => e.status === "Approved").length}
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
										{filteredExpenses.map((expense) => (
											<TableRow key={expense.id}>
												<TableCell className="font-medium">{expense.project}</TableCell>
												<TableCell>{expense.category}</TableCell>
												<TableCell>${(expense.amount / 1000).toFixed(1)}K</TableCell>
												<TableCell>{new Date(expense.date).toLocaleDateString()}</TableCell>
												<TableCell>
													<Badge variant={expense.status === "Approved" ? "default" : expense.status === "Rejected" ? "destructive" : "outline"}>
														{expense.status}
													</Badge>
												</TableCell>
											</TableRow>
										))}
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


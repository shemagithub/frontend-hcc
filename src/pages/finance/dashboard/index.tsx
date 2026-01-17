import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useStaffInfo } from "@/store/staffStore";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { ScrollArea } from "@/ui/scroll-area";
import { toast } from "sonner";
import invoiceService, { type Invoice } from "@/api/services/invoiceService";
import expenseService, { type Expense } from "@/api/services/expenseService";
import {
	CostDonutChart,
	ComparisonBarChart,
	UsageAreaChart,
	HorizontalBarChart,
	GaugeChart,
	ProgressBarsChart,
} from "@/components/dashboard-charts";

export default function FinanceDashboard() {
	const staff = useStaffInfo();
	const { departmentId, departmentName, departmentCode, hasDepartment } = useCurrentUserDepartment();
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [isLoading, setIsLoading] = useState(true);
	const [invoices, setInvoices] = useState<Invoice[]>([]);
	const [expenses, setExpenses] = useState<Expense[]>([]);
	const [stats, setStats] = useState({
		totalRevenue: 0,
		totalExpenses: 0,
		netProfit: 0,
		pendingPayments: 0,
		totalInvoices: 0,
		paidInvoices: 0,
		pendingInvoices: 0,
		overdueInvoices: 0,
		totalExpenseAmount: 0,
		pendingExpenses: 0,
	});

	useEffect(() => {
		loadDashboardData();
	}, [departmentId, departmentName]);

	const loadDashboardData = async () => {
		try {
			setIsLoading(true);
			
			// Build query params with department filtering
			const invoiceParams: any = { limit: 100 };
			const expenseParams: any = { limit: 100 };
			
			// Add department filtering if user has a department assigned
			if (hasDepartment && departmentId) {
				invoiceParams.departmentId = departmentId;
				expenseParams.departmentId = departmentId;
			} else if (hasDepartment && departmentName) {
				invoiceParams.departmentName = departmentName;
				expenseParams.departmentName = departmentName;
			}
			
			// Fetch invoices and expenses in parallel
			const [invoicesResponse, expensesResponse] = await Promise.all([
				invoiceService.getInvoices(invoiceParams),
				expenseService.getExpenses(expenseParams),
			]);

			// Process invoices
			if (invoicesResponse.success && invoicesResponse.data) {
				const invoicesData = Array.isArray(invoicesResponse.data) ? invoicesResponse.data : [];
				setInvoices(invoicesData);
			}

			// Process expenses
			if (expensesResponse.success && expensesResponse.data) {
				const expensesData = Array.isArray(expensesResponse.data) ? expensesResponse.data : [];
				setExpenses(expensesData);
			}

			// Calculate statistics
			calculateStats(invoicesResponse, expensesResponse);
		} catch (error: any) {
			console.error("Error loading dashboard data:", error);
			toast.error("Failed to load dashboard data");
		} finally {
			setIsLoading(false);
		}
	};

	const calculateStats = (invoicesResponse: any, expensesResponse: any) => {
		// Invoice statistics
		const invoicesData = Array.isArray(invoicesResponse?.data) ? invoicesResponse.data : [];
		const totalRevenue = invoicesData
			.filter((inv: Invoice) => inv.status === "paid")
			.reduce((sum: number, inv: Invoice) => sum + (inv.totalAmount || 0), 0);
		
		const paidInvoices = invoicesData.filter((inv: Invoice) => inv.status === "paid").length;
		const pendingInvoices = invoicesData.filter((inv: Invoice) => inv.status === "sent" || inv.status === "draft").length;
		const overdueInvoices = invoicesData.filter((inv: Invoice) => inv.status === "overdue").length;
		const pendingPayments = invoicesData
			.filter((inv: Invoice) => inv.status === "sent" || inv.status === "overdue")
			.reduce((sum: number, inv: Invoice) => sum + (inv.totalAmount || 0), 0);

		// Expense statistics
		const expensesData = Array.isArray(expensesResponse?.data) ? expensesResponse.data : [];
		const totalExpenses = expensesData
			.filter((exp: Expense) => exp.status === "approved")
			.reduce((sum: number, exp: Expense) => sum + (exp.amount || 0), 0);
		
		const pendingExpenses = expensesData.filter((exp: Expense) => exp.status === "pending").length;

		setStats({
			totalRevenue,
			totalExpenses,
			netProfit: totalRevenue - totalExpenses,
			pendingPayments,
			totalInvoices: invoicesData.length,
			paidInvoices,
			pendingInvoices,
			overdueInvoices,
			totalExpenseAmount: totalExpenses,
			pendingExpenses,
		});
	};

	// Get recent invoices (last 5)
	const recentInvoices = invoices
		.sort((a, b) => {
			const dateA = new Date(a.createdAt || a.invoiceDate || 0).getTime();
			const dateB = new Date(b.createdAt || b.invoiceDate || 0).getTime();
			return dateB - dateA;
		})
		.slice(0, 5);

	// Get recent expenses (last 5)
	const recentExpenses = expenses
		.sort((a, b) => {
			const dateA = new Date(a.createdAt || a.expenseDate || 0).getTime();
			const dateB = new Date(b.createdAt || b.expenseDate || 0).getTime();
			return dateB - dateA;
		})
		.slice(0, 5);

	const formatDate = (dateString?: string) => {
		if (!dateString) return "N/A";
		try {
			return new Date(dateString).toLocaleDateString("en-US", {
				year: "numeric",
				month: "short",
				day: "numeric",
			});
		} catch {
			return dateString;
		}
	};

	const formatTimeAgo = (dateString?: string) => {
		if (!dateString) return "N/A";
		try {
			const date = new Date(dateString);
			const now = new Date();
			const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
			
			if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
			if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
			if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
			if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
			return formatDate(dateString);
		} catch {
			return dateString;
		}
	};

	const getStatusBadgeVariant = (status?: string) => {
		if (!status) return "secondary";
		const statusMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
			paid: "default",
			sent: "secondary",
			draft: "outline",
			overdue: "destructive",
			cancelled: "outline",
			approved: "default",
			pending: "secondary",
			rejected: "destructive",
		};
		return statusMap[status] || "secondary";
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Finance Dashboard</h1>
					<Text className="text-gray-600 mt-1">
						Welcome back, {staff.firstName} {staff.lastName}
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Badge variant="secondary" className="bg-green-100 text-green-800">
						<Icon icon="solar:user-id-bold-duotone" size={16} className="mr-1" />
						{staff.role || "Finance"}
					</Badge>
					{hasDepartment && departmentName && (
						<Badge variant="outline" className="bg-green-50 text-green-800">
							<Icon icon="solar:buildings-bold-duotone" size={16} className="mr-1" />
							{departmentName} {departmentCode ? `(${departmentCode})` : ''}
						</Badge>
					)}
					{!hasDepartment && (
						<Badge variant="outline" className="bg-yellow-50 text-yellow-800">
							<Icon icon="solar:info-circle-bold-duotone" size={16} className="mr-1" />
							No Department Assigned
						</Badge>
					)}
				</div>
			</div>

			{/* Financial KPIs */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{isLoading ? "Loading..." : formatCurrency(stats.totalRevenue)}
						</div>
						<Text variant="body2" className="text-green-600">
							{stats.paidInvoices} paid invoices
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
						<Icon icon="solar:chart-2-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{isLoading ? "Loading..." : formatCurrency(stats.totalExpenses)}
						</div>
						<Text variant="body2" className="text-red-600">
							{stats.pendingExpenses} pending approvals
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Net Profit</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className={`text-2xl font-bold ${stats.netProfit >= 0 ? "text-blue-600" : "text-red-600"}`}>
							{isLoading ? "Loading..." : formatCurrency(stats.netProfit)}
						</div>
						<Text variant="body2" className={stats.netProfit >= 0 ? "text-blue-600" : "text-red-600"}>
							{stats.netProfit >= 0 ? "Positive" : "Negative"} balance
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{isLoading ? "Loading..." : formatCurrency(stats.pendingPayments)}
						</div>
						<Text variant="body2" className="text-orange-600">
							{stats.pendingInvoices + stats.overdueInvoices} pending invoices
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Charts Section */}
			<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
				{/* Cost Breakdown Donut Chart */}
				<CostDonutChart
					title="Cost Breakdown"
					total={stats.totalExpenses + stats.totalRevenue}
					data={[
						{
							label: "Revenue",
							value: stats.totalRevenue,
							color: "#10b981",
						},
						{
							label: "Expenses",
							value: stats.totalExpenses,
							color: "#ef4444",
						},
					]}
					currency={formatCurrency(0).replace(/[\d.,]/g, '').trim() || '$'}
				/>

				{/* Month Comparison */}
				<ComparisonBarChart
					title="Monthly Comparison"
					period1={{ label: "Last Month", value: stats.totalRevenue * 0.9 }}
					period2={{ label: "This Month", value: stats.totalRevenue }}
					currency={formatCurrency(0).replace(/[\d.,]/g, '').trim() || '$'}
				/>

				{/* Expense Categories */}
				<HorizontalBarChart
					title="Expense Categories"
					data={[
						{ label: "Personnel", value: stats.totalExpenses * 0.35 },
						{ label: "Transport & Fuel", value: stats.totalExpenses * 0.20 },
						{ label: "Field Activities", value: stats.totalExpenses * 0.15 },
						{ label: "Consultants", value: stats.totalExpenses * 0.20 },
						{ label: "Materials", value: stats.totalExpenses * 0.10 },
					]}
					unit={formatCurrency(0).replace(/[\d.,]/g, '').trim() || '$'}
					showTopNote={true}
					topNoteText="Top 3 categories make up {percentage}% of total expenses"
					color="#8b5cf6"
				/>

				{/* Revenue Trend */}
				<UsageAreaChart
					title="Revenue Trend"
					historicalData={[
						{ date: "Jan", value: stats.totalRevenue * 0.7 },
						{ date: "Feb", value: stats.totalRevenue * 0.8 },
						{ date: "Mar", value: stats.totalRevenue * 0.85 },
						{ date: "Apr", value: stats.totalRevenue * 0.9 },
					]}
					predictedData={[
						{ date: "May", value: stats.totalRevenue * 0.95 },
						{ date: "Jun", value: stats.totalRevenue },
					]}
					historicalLabel="Actual"
					predictedLabel="Forecast"
					predictedValue={stats.totalRevenue}
					unit={formatCurrency(0).replace(/[\d.,]/g, '').trim() || '$'}
				/>

				{/* Profit Margin Gauge */}
				<GaugeChart
					title="Profit Margin"
					value={stats.totalRevenue > 0 ? (stats.netProfit / stats.totalRevenue) * 100 : 0}
					maxValue={100}
					unit="%"
					color="#10b981"
				/>

				{/* Financial Progress */}
				<ProgressBarsChart
					title="Financial Progress"
					sections={[
						{
							label: "Revenue Collected",
							current: stats.totalRevenue,
							target: stats.totalRevenue * 1.2,
							unit: formatCurrency(0).replace(/[\d.,]/g, '').trim() || '$',
							showTarget: true,
						},
						{
							label: "Expenses Approved",
							current: stats.totalExpenses,
							target: stats.totalExpenses * 1.1,
							unit: formatCurrency(0).replace(/[\d.,]/g, '').trim() || '$',
							showTarget: true,
						},
					]}
				/>
			</div>

			{/* Quick Actions */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:lightning-bold-duotone" size={20} />
							Quick Actions
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-3">
						<Button 
							className="w-full justify-start" 
							variant="outline"
							onClick={() => navigate("/finance/invoices/create")}
						>
							<Icon icon="solar:document-add-bold-duotone" size={18} className="mr-2" />
							Create New Invoice
						</Button>
						<Button 
							className="w-full justify-start" 
							variant="outline"
							onClick={() => navigate("/finance/payments/record")}
						>
							<Icon icon="solar:card-2-bold-duotone" size={18} className="mr-2" />
							Record Payment
						</Button>
						<Button 
							className="w-full justify-start" 
							variant="outline"
							onClick={() => navigate("/finance/expenses/add")}
						>
							<Icon icon="solar:receipt-bold-duotone" size={18} className="mr-2" />
							Add Expense
						</Button>
						<Button 
							className="w-full justify-start" 
							variant="outline"
							onClick={() => navigate("/finance/reports")}
						>
							<Icon icon="solar:chart-square-bold-duotone" size={18} className="mr-2" />
							Generate Report
						</Button>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:bell-bing-bold-duotone" size={20} />
							Recent Activity
						</CardTitle>
					</CardHeader>
					<CardContent>
						<ScrollArea className="h-64">
							<div className="space-y-3">
								{isLoading ? (
									<Text className="text-center text-muted-foreground">Loading activity...</Text>
								) : recentInvoices.length === 0 && recentExpenses.length === 0 ? (
									<Text className="text-center text-muted-foreground">No recent activity</Text>
								) : (
									<>
										{recentInvoices.map((invoice) => (
											<div 
												key={invoice.id || invoice.invoiceId} 
												className="flex items-center gap-3 p-2 rounded-lg bg-green-50 hover:bg-green-100 cursor-pointer"
												onClick={() => navigate(`/finance/invoices`)}
											>
												<Icon 
													icon={invoice.status === "paid" ? "solar:check-circle-bold-duotone" : "solar:document-add-bold-duotone"} 
													size={20} 
													className={invoice.status === "paid" ? "text-green-600" : "text-blue-600"} 
												/>
												<div className="flex-1">
													<Text className="text-sm font-medium">
														{invoice.status === "paid" ? "Payment Received" : "Invoice Created"}
													</Text>
													<Text variant="body2" className="text-gray-500">
														{formatCurrency(invoice.totalAmount || 0)} - {invoice.invoiceNumber}
													</Text>
												</div>
												<Text variant="body2" className="text-gray-400">
													{formatTimeAgo(invoice.createdAt || invoice.invoiceDate)}
												</Text>
											</div>
										))}
										{recentExpenses.map((expense) => (
											<div 
												key={expense.id || expense.dbId} 
												className="flex items-center gap-3 p-2 rounded-lg bg-orange-50 hover:bg-orange-100 cursor-pointer"
												onClick={() => navigate(`/finance/expenses`)}
											>
												<Icon 
													icon={expense.status === "approved" ? "solar:check-circle-bold-duotone" : "solar:clock-circle-bold-duotone"} 
													size={20} 
													className={expense.status === "approved" ? "text-green-600" : "text-orange-600"} 
												/>
												<div className="flex-1">
													<Text className="text-sm font-medium">
														{expense.status === "approved" ? "Expense Approved" : "Expense Pending"}
													</Text>
													<Text variant="body2" className="text-gray-500">
														{formatCurrency(expense.amount || 0)} - {expense.description}
													</Text>
												</div>
												<Text variant="body2" className="text-gray-400">
													{formatTimeAgo(expense.createdAt || expense.expenseDate)}
												</Text>
											</div>
										))}
									</>
								)}
							</div>
						</ScrollArea>
					</CardContent>
				</Card>
			</div>

			{/* Recent Invoices & Expenses */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:document-bold-duotone" size={20} />
								Recent Invoices
							</CardTitle>
							<Button variant="ghost" size="sm" onClick={() => navigate("/finance/invoices")}>
								View All
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<Text className="text-center text-muted-foreground">Loading invoices...</Text>
						) : recentInvoices.length === 0 ? (
							<Text className="text-center text-muted-foreground">No invoices found</Text>
						) : (
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Invoice #</TableHead>
										<TableHead>Client</TableHead>
										<TableHead>Amount</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Date</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{recentInvoices.map((invoice) => (
										<TableRow 
											key={invoice.id || invoice.invoiceId}
											className="cursor-pointer"
											onClick={() => navigate("/finance/invoices")}
										>
											<TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
											<TableCell>{invoice.clientName || invoice.clientCompany || "N/A"}</TableCell>
											<TableCell>{formatCurrency(invoice.totalAmount || 0)}</TableCell>
											<TableCell>
												<Badge variant={getStatusBadgeVariant(invoice.status)}>
													{invoice.status || "draft"}
												</Badge>
											</TableCell>
											<TableCell>{formatDate(invoice.invoiceDate)}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:receipt-bold-duotone" size={20} />
								Recent Expenses
							</CardTitle>
							<Button variant="ghost" size="sm" onClick={() => navigate("/finance/expenses")}>
								View All
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<Text className="text-center text-muted-foreground">Loading expenses...</Text>
						) : recentExpenses.length === 0 ? (
							<Text className="text-center text-muted-foreground">No expenses found</Text>
						) : (
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Description</TableHead>
										<TableHead>Category</TableHead>
										<TableHead>Amount</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Date</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{recentExpenses.map((expense) => (
										<TableRow 
											key={expense.id || expense.dbId}
											className="cursor-pointer"
											onClick={() => navigate("/finance/expenses")}
										>
											<TableCell className="font-medium">{expense.description}</TableCell>
											<TableCell>{expense.category || "N/A"}</TableCell>
											<TableCell>{formatCurrency(expense.amount || 0)}</TableCell>
											<TableCell>
												<Badge variant={getStatusBadgeVariant(expense.status)}>
													{expense.status || "draft"}
												</Badge>
											</TableCell>
											<TableCell>{formatDate(expense.expenseDate)}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

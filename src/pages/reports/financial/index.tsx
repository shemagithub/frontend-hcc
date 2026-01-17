import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Progress } from "@/ui/progress";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import expenseService, { type Expense } from "@/api/services/expenseService";
import budgetService, { type Budget } from "@/api/services/budgetService";
import invoiceService, { type Invoice } from "@/api/services/invoiceService";
import reportService from "@/api/services/reportService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { format, startOfMonth, endOfMonth, subMonths, parseISO } from "date-fns";

const timeRanges = ["This Month", "Last 3 Months", "Last 6 Months", "This Year", "All Time"];

interface FinancialPeriodData {
	id: string;
	period: string;
	totalRevenue: number;
	totalExpenses: number;
	netProfit: number;
	profitMargin: number;
	budget: {
		allocated: number;
		utilized: number;
		remaining: number;
	};
	categories: {
		[key: string]: { budgeted: number; actual: number; variance: number };
	};
}

export default function FinancialReports() {
	const { formatCurrency } = useCurrencyFormat();
	const [searchTerm, setSearchTerm] = useState("");
	const [timeFilter, setTimeFilter] = useState("Last 3 Months");
	const [showDetailedReport, setShowDetailedReport] = useState<string | null>(null);
	const [showTrendAnalysis, setShowTrendAnalysis] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [expenses, setExpenses] = useState<Expense[]>([]);
	const [budgets, setBudgets] = useState<Budget[]>([]);
	const [invoices, setInvoices] = useState<Invoice[]>([]);
	const [financialData, setFinancialData] = useState<FinancialPeriodData[]>([]);

	useEffect(() => {
		loadFinancialData();
	}, [timeFilter]);

	const getDateRange = () => {
		const now = new Date();
		const today = format(now, 'yyyy-MM-dd');
		
		switch (timeFilter) {
			case "This Month":
				return { startDate: format(startOfMonth(now), 'yyyy-MM-dd'), endDate: today };
			case "Last 3 Months":
				return { startDate: format(startOfMonth(subMonths(now, 2)), 'yyyy-MM-dd'), endDate: today };
			case "Last 6 Months":
				return { startDate: format(startOfMonth(subMonths(now, 5)), 'yyyy-MM-dd'), endDate: today };
			case "This Year":
				return { startDate: format(new Date(now.getFullYear(), 0, 1), 'yyyy-MM-dd'), endDate: today };
			default:
				return { startDate: undefined, endDate: undefined };
		}
	};

	const loadFinancialData = async () => {
		try {
			setIsLoading(true);
			const dateRange = getDateRange();
			
			// Load expenses
			const expensesResponse = await expenseService.getExpenses({
				...dateRange,
				limit: 10000,
			});
			
			// Load budgets
			const budgetsResponse = await budgetService.getBudgets({
				limit: 1000,
			});
			
			// Load invoices
			const invoicesResponse = await invoiceService.getInvoices({
				...dateRange,
				limit: 10000,
			});

			if (expensesResponse.success) {
				setExpenses(expensesResponse.data || []);
			}
			
			if (budgetsResponse.success) {
				setBudgets(budgetsResponse.data || []);
			}
			
			if (invoicesResponse.success) {
				setInvoices(invoicesResponse.data || []);
			}

			// Aggregate data by month
			aggregateFinancialData(
				expensesResponse.data || [],
				budgetsResponse.data || [],
				invoicesResponse.data || []
			);
		} catch (error: any) {
			console.error("Error loading financial data:", error);
			toast.error(error.message || "Failed to load financial data");
		} finally {
			setIsLoading(false);
		}
	};

	const aggregateFinancialData = (expenses: Expense[], budgets: Budget[], invoices: Invoice[]) => {
		// Group by month
		const monthlyData: { [key: string]: FinancialPeriodData } = {};

		// Process expenses by month
		expenses.forEach((expense) => {
			if (!expense.expenseDate) return;
			const monthKey = format(parseISO(expense.expenseDate), 'yyyy-MM');
			if (!monthlyData[monthKey]) {
				monthlyData[monthKey] = {
					id: monthKey,
					period: format(parseISO(expense.expenseDate), 'MMMM yyyy'),
					totalRevenue: 0,
					totalExpenses: 0,
					netProfit: 0,
					profitMargin: 0,
					budget: { allocated: 0, utilized: 0, remaining: 0 },
					categories: {},
				};
			}
			monthlyData[monthKey].totalExpenses += expense.amount || 0;
			
			// Categorize expenses
			const category = expense.category || 'Other';
			if (!monthlyData[monthKey].categories[category]) {
				monthlyData[monthKey].categories[category] = { budgeted: 0, actual: 0, variance: 0 };
			}
			monthlyData[monthKey].categories[category].actual += expense.amount || 0;
		});

		// Process invoices (revenue) by month
		invoices.forEach((invoice) => {
			if (!invoice.invoiceDate) return;
			const monthKey = format(parseISO(invoice.invoiceDate), 'yyyy-MM');
			if (!monthlyData[monthKey]) {
				monthlyData[monthKey] = {
					id: monthKey,
					period: format(parseISO(invoice.invoiceDate), 'MMMM yyyy'),
					totalRevenue: 0,
					totalExpenses: 0,
					netProfit: 0,
					profitMargin: 0,
					budget: { allocated: 0, utilized: 0, remaining: 0 },
					categories: {},
				};
			}
			// Only count paid invoices as revenue
			if (invoice.status === 'paid') {
				monthlyData[monthKey].totalRevenue += invoice.totalAmount || 0;
			}
		});

		// Process budgets
		budgets.forEach((budget) => {
			// Find expenses for this project
			const projectExpenses = expenses.filter(e => e.projectId === budget.projectId);
			const monthKeys = Object.keys(monthlyData);
			
			monthKeys.forEach(monthKey => {
				const monthExpenses = projectExpenses.filter(e => {
					if (!e.expenseDate) return false;
					return format(parseISO(e.expenseDate), 'yyyy-MM') === monthKey;
				});
				const utilized = monthExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
				
				monthlyData[monthKey].budget.allocated += budget.approvedBudget || 0;
				monthlyData[monthKey].budget.utilized += utilized;
				
				// Update category budgets (estimate based on total budget)
				Object.keys(monthlyData[monthKey].categories).forEach(cat => {
					if (!monthlyData[monthKey].categories[cat].budgeted) {
						monthlyData[monthKey].categories[cat].budgeted = (budget.approvedBudget || 0) * 0.2; // Estimate 20% per category
					}
				});
			});
		});

		// Calculate net profit, profit margin, and variances
		Object.keys(monthlyData).forEach(monthKey => {
			const data = monthlyData[monthKey];
			data.netProfit = data.totalRevenue - data.totalExpenses;
			data.profitMargin = data.totalRevenue > 0 ? (data.netProfit / data.totalRevenue) * 100 : 0;
			data.budget.remaining = data.budget.allocated - data.budget.utilized;
			
			// Calculate category variances
			Object.keys(data.categories).forEach(cat => {
				const catData = data.categories[cat];
				catData.variance = catData.budgeted - catData.actual;
			});
		});

		// Convert to array and sort by period (newest first)
		const sortedData = Object.values(monthlyData).sort((a, b) => {
			return new Date(b.id).getTime() - new Date(a.id).getTime();
		});

		setFinancialData(sortedData);
	};

	const filteredData = useMemo(() => {
		return financialData.filter((record) => {
			const matchesSearch = record.period.toLowerCase().includes(searchTerm.toLowerCase());
			return matchesSearch;
		});
	}, [financialData, searchTerm]);

	const getTrendColor = (trend: number) => {
		if (trend > 20) return "text-green-600";
		if (trend > 10) return "text-blue-600";
		if (trend > 0) return "text-yellow-600";
		return "text-red-600";
	};

	const getVarianceColor = (variance: number) => {
		if (variance > 0) return "text-green-600";
		return "text-red-600";
	};

	const handleExport = async (format: 'pdf' | 'excel' = 'excel') => {
		try {
			toast.info(`Generating ${format.toUpperCase()} report...`);
			const blob = await reportService.exportFinancialReport(format);
			
			// Create download link
			const url = window.URL.createObjectURL(blob);
			const link = window.document.createElement('a');
			link.href = url;
			link.download = `financial-report-${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
			window.document.body.appendChild(link);
			link.click();
			window.document.body.removeChild(link);
			window.URL.revokeObjectURL(url);
			
			toast.success(`Report exported successfully as ${format.toUpperCase()}`);
		} catch (error: any) {
			console.error("Error exporting report:", error);
			toast.error(error.message || "Failed to export report");
		}
	};

	// Calculate totals
	const totalRevenue = filteredData.reduce((sum, record) => sum + record.totalRevenue, 0);
	const totalExpenses = filteredData.reduce((sum, record) => sum + record.totalExpenses, 0);
	const totalProfit = totalRevenue - totalExpenses;
	const avgProfitMargin =
		filteredData.length > 0
			? (filteredData.reduce((sum, record) => sum + record.profitMargin, 0) / filteredData.length).toFixed(1)
			: 0;
	// Calculate total unique projects from expenses and invoices
	const totalProjects = useMemo(() => {
		const projectIds = new Set<number>();
		expenses.forEach(e => { if (e.projectId) projectIds.add(e.projectId); });
		invoices.forEach(i => { if (i.projectId) projectIds.add(i.projectId); });
		return projectIds.size;
	}, [expenses, invoices]);

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Financial Reports
					</Title>
					<Text className="text-muted-foreground">Comprehensive financial analysis and performance metrics</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowTrendAnalysis(true)} className="flex items-center gap-2">
						<Icon icon="solar:chart-square-bold-duotone" size={20} />
						Trend Analysis
					</Button>
					<Button onClick={() => handleExport('excel')} variant="outline" className="flex items-center gap-2">
						<Icon icon="solar:file-excel-bold-duotone" size={20} />
						Export Excel
					</Button>
					<Button onClick={() => handleExport('pdf')} className="flex items-center gap-2">
						<Icon icon="solar:file-text-bold-duotone" size={20} />
						Export PDF
					</Button>
				</div>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:chart-square-bold-duotone" size={24} className="text-green-500" />
							<div>
								<Text className="text-2xl font-bold">{formatCurrency(totalRevenue)}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Revenue
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:dollar-bold-duotone" size={24} className="text-orange-500" />
							<div>
								<Text className="text-2xl font-bold">{formatCurrency(totalExpenses)}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Expenses
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:wallet-money-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{formatCurrency(totalProfit)}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Net Profit
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:chart-bold-duotone" size={24} className="text-purple-500" />
							<div>
								<Text className="text-2xl font-bold">{avgProfitMargin}%</Text>
								<Text variant="body2" className="text-muted-foreground">
									Avg Profit Margin
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters and Search */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search by period..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={timeFilter} onValueChange={setTimeFilter}>
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Time Range" />
							</SelectTrigger>
							<SelectContent>
								{timeRanges.map((time) => (
									<SelectItem key={time} value={time}>
										{time}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Financial Overview Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-bold-duotone" size={20} />
						Financial Overview ({filteredData.length} periods)
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Period</TableHead>
									<TableHead>Revenue</TableHead>
									<TableHead>Expenses</TableHead>
									<TableHead>Net Profit</TableHead>
									<TableHead>Profit Margin</TableHead>
									<TableHead>Projects</TableHead>
									<TableHead>Budget Utilization</TableHead>
									<TableHead>Trends</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredData.map((record) => (
									<TableRow key={record.id}>
										<TableCell>
											<Text className="font-semibold">{record.period}</Text>
										</TableCell>
										<TableCell>
											<Text className="font-semibold text-green-600">{formatCurrency(record.totalRevenue)}</Text>
										</TableCell>
										<TableCell>
											<Text className="font-semibold text-orange-600">{formatCurrency(record.totalExpenses)}</Text>
										</TableCell>
										<TableCell>
											<Text className={`font-semibold ${record.netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
												{formatCurrency(record.netProfit)}
											</Text>
										</TableCell>
										<TableCell>
											<Text className="font-medium">{record.profitMargin.toFixed(1)}%</Text>
										</TableCell>
										<TableCell>
											<div className="space-y-1">
												<Text className="text-sm font-medium text-muted-foreground">
													{(() => {
														const monthProjectIds = new Set<number>();
														expenses.forEach(e => {
															if (e.projectId && e.expenseDate) {
																const expenseMonth = format(parseISO(e.expenseDate), 'yyyy-MM');
																if (expenseMonth === record.id) {
																	monthProjectIds.add(e.projectId);
																}
															}
														});
														invoices.forEach(i => {
															if (i.projectId && i.invoiceDate) {
																const invoiceMonth = format(parseISO(i.invoiceDate), 'yyyy-MM');
																if (invoiceMonth === record.id) {
																	monthProjectIds.add(i.projectId);
																}
															}
														});
														return monthProjectIds.size;
													})()} projects
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div className="space-y-1">
												<Text className="text-sm font-medium">
													{Math.round((record.budget.utilized / record.budget.allocated) * 100)}%
												</Text>
												<Progress value={(record.budget.utilized / record.budget.allocated) * 100} className="w-20" />
											</div>
										</TableCell>
										<TableCell>
											<div className="space-y-1">
												<Text className="text-xs text-muted-foreground">
													Profit Margin: {record.profitMargin.toFixed(1)}%
												</Text>
												<Text className={`text-xs ${record.netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
													Net: {formatCurrency(record.netProfit)}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Button
													variant="ghost"
													size="sm"
													title="View Details"
													onClick={() => setShowDetailedReport(record.id)}
												>
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="View Charts">
													<Icon icon="solar:chart-square-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Export Period">
													<Icon icon="solar:download-bold-duotone" size={16} />
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</CardContent>
			</Card>

			{/* Detailed Report Modal */}
			{showDetailedReport && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Financial Report Details - February 2024
								<Button variant="ghost" size="sm" onClick={() => setShowDetailedReport(null)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-6">
								{/* Financial Summary */}
								<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Total Revenue</Text>
											<Text className="text-2xl font-bold text-green-600">{formatCurrency(470000)}</Text>
										</CardContent>
									</Card>
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Total Expenses</Text>
											<Text className="text-2xl font-bold text-orange-600">{formatCurrency(320000)}</Text>
										</CardContent>
									</Card>
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Net Profit</Text>
											<Text className="text-2xl font-bold text-blue-600">{formatCurrency(150000)}</Text>
										</CardContent>
									</Card>
								</div>

								{/* Category Breakdown */}
								<div>
									<Text className="text-lg font-semibold mb-4">Expense Category Analysis</Text>
									<div className="space-y-4">
										{Object.entries({
											labor: "Labor",
											materials: "Materials",
											equipment: "Equipment",
											transport: "Transport",
											overhead: "Overhead",
										}).map(([key, label]) => {
											const recordData = financialData.find((r) => r.id === showDetailedReport);
											const category = recordData?.categories[key as keyof typeof recordData.categories];
											if (!category) return null;
											const utilizationPercent =
												category.budgeted > 0 ? (category.actual / category.budgeted) * 100 : 0;
											return (
												<div key={key} className="space-y-2">
													<div className="flex justify-between items-center">
														<Text className="font-medium">{label}</Text>
														<div className="flex items-center gap-4">
															<Text className="text-sm text-muted-foreground">
																{formatCurrency(category.actual)} / {formatCurrency(category.budgeted)}
															</Text>
															<Badge className={getVarianceColor(category.variance)}>
																{category.variance > 0 ? "+" : ""}
																{formatCurrency(category.variance)}
															</Badge>
														</div>
													</div>
													<Progress value={utilizationPercent} className="w-full" />
												</div>
											);
										})}
									</div>
								</div>

								{/* Project Performance */}
								<div>
									<Text className="text-lg font-semibold mb-4">Project Performance</Text>
									<div className="grid grid-cols-3 gap-4">
										<Card>
											<CardContent className="p-4 text-center">
												<Text className="text-2xl font-bold text-blue-600">4</Text>
												<Text className="text-sm text-muted-foreground">Active Projects</Text>
											</CardContent>
										</Card>
										<Card>
											<CardContent className="p-4 text-center">
												<Text className="text-2xl font-bold text-green-600">1</Text>
												<Text className="text-sm text-muted-foreground">Completed</Text>
											</CardContent>
										</Card>
										<Card>
											<CardContent className="p-4 text-center">
												<Text className="text-2xl font-bold text-gray-600">0</Text>
												<Text className="text-sm text-muted-foreground">On Hold</Text>
											</CardContent>
										</Card>
									</div>
								</div>

								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowDetailedReport(null)}>
										Close
									</Button>
									<Button onClick={() => setShowDetailedReport(null)}>Export Report</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Trend Analysis Modal */}
			{showTrendAnalysis && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-6xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Financial Trend Analysis
								<Button variant="ghost" size="sm" onClick={() => setShowTrendAnalysis(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-6">
								{/* Trend Charts Placeholder */}
								<div className="h-96 bg-gray-100 rounded-lg flex items-center justify-center">
									<div className="text-center">
										<Icon icon="solar:chart-square-bold-duotone" size={64} className="text-gray-400 mx-auto mb-4" />
										<Text className="text-lg font-medium text-gray-600">Financial Trend Charts</Text>
										<Text className="text-muted-foreground">
											Revenue, expenses, and profit trends over time would be displayed here
										</Text>
									</div>
								</div>

								{/* Key Metrics */}
								<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Revenue Growth</Text>
											<Text className="text-2xl font-bold text-green-600">+15.2%</Text>
											<Text className="text-sm text-muted-foreground">vs last month</Text>
										</CardContent>
									</Card>
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Expense Growth</Text>
											<Text className="text-2xl font-bold text-orange-600">+8.5%</Text>
											<Text className="text-sm text-muted-foreground">vs last month</Text>
										</CardContent>
									</Card>
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Profit Growth</Text>
											<Text className="text-2xl font-bold text-blue-600">+28.7%</Text>
											<Text className="text-sm text-muted-foreground">vs last month</Text>
										</CardContent>
									</Card>
								</div>

								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowTrendAnalysis(false)}>
										Close
									</Button>
									<Button onClick={() => setShowTrendAnalysis(false)}>Export Analysis</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Progress } from "@/ui/progress";
import { useState } from "react";

// Mock data for financial reports
const financialData = [
	{
		id: "1",
		period: "February 2024",
		totalRevenue: 470000,
		totalExpenses: 320000,
		netProfit: 150000,
		profitMargin: 31.9,
		projects: {
			active: 4,
			completed: 1,
			onHold: 0,
		},
		budget: {
			allocated: 500000,
			utilized: 320000,
			remaining: 180000,
		},
		categories: {
			labor: { budgeted: 200000, actual: 180000, variance: 20000 },
			materials: { budgeted: 150000, actual: 120000, variance: 30000 },
			equipment: { budgeted: 80000, actual: 70000, variance: 10000 },
			transport: { budgeted: 50000, actual: 45000, variance: 5000 },
			overhead: { budgeted: 20000, actual: 15000, variance: 5000 },
		},
		trends: {
			revenue: 15.2,
			expenses: 8.5,
			profit: 28.7,
		},
	},
	{
		id: "2",
		period: "January 2024",
		totalRevenue: 380000,
		totalExpenses: 280000,
		netProfit: 100000,
		profitMargin: 26.3,
		projects: {
			active: 3,
			completed: 2,
			onHold: 1,
		},
		budget: {
			allocated: 450000,
			utilized: 280000,
			remaining: 170000,
		},
		categories: {
			labor: { budgeted: 180000, actual: 160000, variance: 20000 },
			materials: { budgeted: 120000, actual: 100000, variance: 20000 },
			equipment: { budgeted: 70000, actual: 65000, variance: 5000 },
			transport: { budgeted: 45000, actual: 40000, variance: 5000 },
			overhead: { budgeted: 35000, actual: 15000, variance: 20000 },
		},
		trends: {
			revenue: 12.5,
			expenses: 5.2,
			profit: 22.1,
		},
	},
	{
		id: "3",
		period: "December 2023",
		totalRevenue: 320000,
		totalExpenses: 250000,
		netProfit: 70000,
		profitMargin: 21.9,
		projects: {
			active: 2,
			completed: 3,
			onHold: 0,
		},
		budget: {
			allocated: 400000,
			utilized: 250000,
			remaining: 150000,
		},
		categories: {
			labor: { budgeted: 160000, actual: 140000, variance: 20000 },
			materials: { budgeted: 100000, actual: 80000, variance: 20000 },
			equipment: { budgeted: 60000, actual: 55000, variance: 5000 },
			transport: { budgeted: 40000, actual: 35000, variance: 5000 },
			overhead: { budgeted: 40000, actual: 20000, variance: 20000 },
		},
		trends: {
			revenue: 8.3,
			expenses: 2.1,
			profit: 18.7,
		},
	},
];

const timeRanges = ["This Month", "Last 3 Months", "Last 6 Months", "This Year", "Last Year", "Custom Range"];
const projects = [
	"All Projects",
	"Highway Construction Phase 1",
	"Bridge Renovation Project",
	"Road Maintenance Program",
	"New Infrastructure Development",
];
const categories = ["All Categories", "Labor", "Materials", "Equipment", "Transport", "Overhead"];

export default function FinancialReports() {
	const [searchTerm, setSearchTerm] = useState("");
	const [timeFilter, setTimeFilter] = useState("This Month");
	const [projectFilter, setProjectFilter] = useState("All Projects");
	const [categoryFilter, setCategoryFilter] = useState("All Categories");
	const [showDetailedReport, setShowDetailedReport] = useState<string | null>(null);
	const [showTrendAnalysis, setShowTrendAnalysis] = useState(false);

	// Filter data based on search and filters
	const filteredData = financialData.filter((record) => {
		const matchesSearch = record.period.toLowerCase().includes(searchTerm.toLowerCase());
		return matchesSearch;
	});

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

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
			minimumFractionDigits: 0,
		}).format(amount);
	};

	// Calculate totals
	const totalRevenue = filteredData.reduce((sum, record) => sum + record.totalRevenue, 0);
	const totalExpenses = filteredData.reduce((sum, record) => sum + record.totalExpenses, 0);
	const totalProfit = totalRevenue - totalExpenses;
	const avgProfitMargin =
		filteredData.length > 0
			? (filteredData.reduce((sum, record) => sum + record.profitMargin, 0) / filteredData.length).toFixed(1)
			: 0;
	const totalProjects = filteredData.reduce(
		(sum, record) => sum + record.projects.active + record.projects.completed,
		0,
	);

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
					<Button className="flex items-center gap-2">
						<Icon icon="solar:download-bold-duotone" size={20} />
						Export Report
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
						<Select value={projectFilter} onValueChange={setProjectFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Project" />
							</SelectTrigger>
							<SelectContent>
								{projects.map((project) => (
									<SelectItem key={project} value={project}>
										{project}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={categoryFilter} onValueChange={setCategoryFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Category" />
							</SelectTrigger>
							<SelectContent>
								{categories.map((category) => (
									<SelectItem key={category} value={category}>
										{category}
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
												<Text className="text-sm font-medium">
													{record.projects.active + record.projects.completed} total
												</Text>
												<div className="flex gap-1">
													<Badge className="bg-blue-100 text-blue-800 text-xs">{record.projects.active} active</Badge>
													<Badge className="bg-green-100 text-green-800 text-xs">
														{record.projects.completed} done
													</Badge>
												</div>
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
												<Text className={`text-xs ${getTrendColor(record.trends.revenue)}`}>
													Revenue: {record.trends.revenue > 0 ? "+" : ""}
													{record.trends.revenue}%
												</Text>
												<Text className={`text-xs ${getTrendColor(record.trends.profit)}`}>
													Profit: {record.trends.profit > 0 ? "+" : ""}
													{record.trends.profit}%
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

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
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { toast } from "sonner";

// Mock data for profit/loss reports
const profitLossData = [
	{
		id: "1",
		projectName: "Highway Construction Phase 1",
		client: "Johnson Construction Ltd",
		startDate: "2024-01-15",
		endDate: "2024-06-15",
		status: "In Progress",
		budget: 500000,
		actualCosts: 320000,
		revenue: 125000,
		profit: -195000,
		profitMargin: -39.0,
		completionPercentage: 64,
		categories: {
			labor: { budgeted: 200000, actual: 150000, variance: 50000 },
			materials: { budgeted: 100000, actual: 80000, variance: 20000 },
			equipment: { budgeted: 80000, actual: 60000, variance: 20000 },
			transport: { budgeted: 50000, actual: 30000, variance: 20000 },
			overhead: { budgeted: 70000, actual: 0, variance: 70000 },
		},
		lastUpdated: "2024-02-14",
	},
	{
		id: "2",
		projectName: "Bridge Renovation Project",
		client: "Garcia Infrastructure Group",
		startDate: "2023-11-01",
		endDate: "2024-04-01",
		status: "Completed",
		budget: 750000,
		actualCosts: 720000,
		revenue: 750000,
		profit: 30000,
		profitMargin: 4.0,
		completionPercentage: 100,
		categories: {
			labor: { budgeted: 300000, actual: 320000, variance: -20000 },
			materials: { budgeted: 200000, actual: 180000, variance: 20000 },
			equipment: { budgeted: 150000, actual: 140000, variance: 10000 },
			transport: { budgeted: 100000, actual: 80000, variance: 20000 },
			overhead: { budgeted: 0, actual: 0, variance: 0 },
		},
		lastUpdated: "2024-02-01",
	},
	{
		id: "3",
		projectName: "Road Maintenance Program",
		client: "City Council",
		startDate: "2024-02-01",
		endDate: "2024-08-01",
		status: "In Progress",
		budget: 300000,
		actualCosts: 180000,
		revenue: 45000,
		profit: -135000,
		profitMargin: -45.0,
		completionPercentage: 60,
		categories: {
			labor: { budgeted: 120000, actual: 80000, variance: 40000 },
			materials: { budgeted: 60000, actual: 50000, variance: 10000 },
			equipment: { budgeted: 40000, actual: 30000, variance: 10000 },
			transport: { budgeted: 30000, actual: 20000, variance: 10000 },
			overhead: { budgeted: 50000, actual: 0, variance: 50000 },
		},
		lastUpdated: "2024-02-10",
	},
	{
		id: "4",
		projectName: "New Infrastructure Development",
		client: "Williams & Associates",
		startDate: "2024-01-01",
		endDate: "2024-12-31",
		status: "In Progress",
		budget: 1200000,
		actualCosts: 450000,
		revenue: 200000,
		profit: -250000,
		profitMargin: -20.8,
		completionPercentage: 37.5,
		categories: {
			labor: { budgeted: 500000, actual: 200000, variance: 300000 },
			materials: { budgeted: 300000, actual: 120000, variance: 180000 },
			equipment: { budgeted: 200000, actual: 80000, variance: 120000 },
			transport: { budgeted: 150000, actual: 50000, variance: 100000 },
			overhead: { budgeted: 50000, actual: 0, variance: 50000 },
		},
		lastUpdated: "2024-02-13",
	},
	{
		id: "5",
		projectName: "Equipment Maintenance",
		client: "Brown Engineering Solutions",
		startDate: "2024-01-15",
		endDate: "2024-02-15",
		status: "Completed",
		budget: 20000,
		actualCosts: 15000,
		revenue: 15000,
		profit: 0,
		profitMargin: 0.0,
		completionPercentage: 100,
		categories: {
			labor: { budgeted: 8000, actual: 8000, variance: 0 },
			materials: { budgeted: 7000, actual: 7000, variance: 0 },
			equipment: { budgeted: 5000, actual: 0, variance: 5000 },
			transport: { budgeted: 0, actual: 0, variance: 0 },
			overhead: { budgeted: 0, actual: 0, variance: 0 },
		},
		lastUpdated: "2024-02-10",
	},
];

const statusOptions = ["All Status", "In Progress", "Completed", "On Hold", "Cancelled"];
const clients = [
	"All Clients",
	"Johnson Construction Ltd",
	"Garcia Infrastructure Group",
	"City Council",
	"Williams & Associates",
	"Brown Engineering Solutions",
];
const timeRanges = ["All Time", "This Month", "Last 3 Months", "This Year", "Last Year"];

export default function ProfitLossReports() {
	const { formatCurrency } = useCurrencyFormat();
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [clientFilter, setClientFilter] = useState("All Clients");
	const [timeFilter, setTimeFilter] = useState("All Time");
	const [showDetailedReport, setShowDetailedReport] = useState<string | null>(null);

	// Filter data based on search and filters
	const filteredData = profitLossData.filter((project) => {
		const matchesSearch =
			project.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			project.client.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesStatus = statusFilter === "All Status" || project.status === statusFilter;
		const matchesClient = clientFilter === "All Clients" || project.client === clientFilter;

		return matchesSearch && matchesStatus && matchesClient;
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "Completed":
				return "bg-green-100 text-green-800";
			case "In Progress":
				return "bg-blue-100 text-blue-800";
			case "On Hold":
				return "bg-yellow-100 text-yellow-800";
			case "Cancelled":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getProfitColor = (profit: number) => {
		if (profit > 0) return "text-green-600";
		if (profit < 0) return "text-red-600";
		return "text-gray-600";
	};

	const getMarginColor = (margin: number) => {
		if (margin > 10) return "text-green-600";
		if (margin > 0) return "text-blue-600";
		if (margin > -10) return "text-yellow-600";
		return "text-red-600";
	};

	// Calculate totals
	const totalBudget = filteredData.reduce((sum, project) => sum + project.budget, 0);
	const totalActualCosts = filteredData.reduce((sum, project) => sum + project.actualCosts, 0);
	const totalRevenue = filteredData.reduce((sum, project) => sum + project.revenue, 0);
	const totalProfit = totalRevenue - totalActualCosts;
	const overallMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Profit/Loss Reports
					</Title>
					<Text className="text-muted-foreground">Analyze project profitability and financial performance</Text>
				</div>
				<Button 
					className="flex items-center gap-2"
					onClick={() => toast.info("Export feature coming soon. This will allow you to download profit/loss reports in PDF or Excel format.")}
				>
					<Icon icon="solar:download-bold-duotone" size={20} />
					Export Report
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:wallet-money-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{formatCurrency(totalBudget)}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Budget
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
								<Text className="text-2xl font-bold">{formatCurrency(totalActualCosts)}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Actual Costs
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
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
							<Icon
								icon="solar:chart-bold-duotone"
								size={24}
								className={totalProfit >= 0 ? "text-green-500" : "text-red-500"}
							/>
							<div>
								<Text className={`text-2xl font-bold ${totalProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
									{formatCurrency(totalProfit)}
								</Text>
								<Text variant="body2" className="text-muted-foreground">
									Profit ({overallMargin.toFixed(1)}%)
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
								placeholder="Search by project name or client..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								{statusOptions.map((status) => (
									<SelectItem key={status} value={status}>
										{status}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={clientFilter} onValueChange={setClientFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Client" />
							</SelectTrigger>
							<SelectContent>
								{clients.map((client) => (
									<SelectItem key={client} value={client}>
										{client}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={timeFilter} onValueChange={setTimeFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Time" />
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

			{/* Profit/Loss Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-bold-duotone" size={20} />
						Project Profitability ({filteredData.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Project</TableHead>
									<TableHead>Client</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Budget vs Actual</TableHead>
									<TableHead>Revenue</TableHead>
									<TableHead>Profit/Loss</TableHead>
									<TableHead>Margin %</TableHead>
									<TableHead>Progress</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredData.map((project) => (
									<TableRow key={project.id}>
										<TableCell>
											<div>
												<Text className="font-semibold">{project.projectName}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{project.startDate} - {project.endDate}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Text className="font-medium">{project.client}</Text>
										</TableCell>
										<TableCell>
											<Badge className={getStatusColor(project.status)}>{project.status}</Badge>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{formatCurrency(project.actualCosts)}</Text>
												<Text variant="body2" className="text-muted-foreground">
													of {formatCurrency(project.budget)}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Text className="font-semibold text-green-600">{formatCurrency(project.revenue)}</Text>
										</TableCell>
										<TableCell>
											<Text className={`font-semibold ${getProfitColor(project.profit)}`}>
												{formatCurrency(project.profit)}
											</Text>
										</TableCell>
										<TableCell>
											<Text className={`font-medium ${getMarginColor(project.profitMargin)}`}>
												{project.profitMargin.toFixed(1)}%
											</Text>
										</TableCell>
										<TableCell>
											<div className="space-y-1">
												<Text className="text-sm font-medium">{project.completionPercentage}%</Text>
												<Progress value={project.completionPercentage} className="w-20" />
											</div>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Button
													variant="ghost"
													size="sm"
													title="View Details"
													onClick={() => setShowDetailedReport(project.id)}
												>
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
												<Button 
													variant="ghost" 
													size="sm" 
													title="Export Report"
													onClick={() => toast.info("Export feature coming soon.")}
												>
													<Icon icon="solar:download-bold-duotone" size={16} />
												</Button>
												<Button 
													variant="ghost" 
													size="sm" 
													title="View Charts"
													onClick={() => toast.info("Chart visualization coming soon.")}
												>
													<Icon icon="solar:chart-square-bold-duotone" size={16} />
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
								Detailed Profit/Loss Report
								<Button variant="ghost" size="sm" onClick={() => setShowDetailedReport(null)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-6">
								{/* Project Overview */}
								<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Total Budget</Text>
											<Text className="text-2xl font-bold">
												{formatCurrency(
													profitLossData.find((p) => p.id === showDetailedReport)?.budget || 0
												)}
											</Text>
										</CardContent>
									</Card>
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Actual Costs</Text>
											<Text className="text-2xl font-bold text-orange-600">
												{formatCurrency(
													profitLossData.find((p) => p.id === showDetailedReport)?.actualCosts || 0
												)}
											</Text>
										</CardContent>
									</Card>
									<Card>
										<CardContent className="p-4">
											<Text className="font-medium text-muted-foreground">Revenue</Text>
											<Text className="text-2xl font-bold text-green-600">
												{formatCurrency(
													profitLossData.find((p) => p.id === showDetailedReport)?.revenue || 0
												)}
											</Text>
										</CardContent>
									</Card>
								</div>

								{/* Category Breakdown */}
								<div>
									<Text className="text-lg font-semibold mb-4">Cost Category Analysis</Text>
									<div className="space-y-4">
										{Object.entries({
											labor: "Labor",
											materials: "Materials",
											equipment: "Equipment",
											transport: "Transport",
											overhead: "Overhead",
										}).map(([key, label]) => {
											const projectData = profitLossData.find((p) => p.id === showDetailedReport);
											const category = projectData?.categories[key as keyof typeof projectData.categories];
											if (!category) return null;
											const variancePercent = category.budgeted > 0 ? (category.variance / category.budgeted) * 100 : 0;
											return (
												<div key={key} className="space-y-2">
													<div className="flex justify-between items-center">
														<Text className="font-medium">{label}</Text>
														<div className="flex items-center gap-4">
															<Text className="text-sm text-muted-foreground">
																{formatCurrency(category.actual)} / {formatCurrency(category.budgeted)}
															</Text>
															<Badge
																className={
																	variancePercent >= 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
																}
															>
																{variancePercent >= 0 ? "+" : ""}
																{variancePercent.toFixed(1)}%
															</Badge>
														</div>
													</div>
													<Progress
														value={category.budgeted > 0 ? (category.actual / category.budgeted) * 100 : 0}
														className="w-full"
													/>
												</div>
											);
										})}
									</div>
								</div>

								{/* Financial Summary */}
								<div>
									<Text className="text-lg font-semibold mb-4">Financial Summary</Text>
									<div className="bg-gray-50 p-4 rounded-lg">
										<div className="space-y-2">
											{(() => {
												const projectData = profitLossData.find((p) => p.id === showDetailedReport);
												if (!projectData) return null;
												return (
													<>
														<div className="flex justify-between">
															<Text>Total Revenue:</Text>
															<Text className="font-semibold text-green-600">
																{formatCurrency(projectData.revenue)}
															</Text>
														</div>
														<div className="flex justify-between">
															<Text>Total Costs:</Text>
															<Text className="font-semibold text-orange-600">
																{formatCurrency(projectData.actualCosts)}
															</Text>
														</div>
														<div className="flex justify-between border-t pt-2">
															<Text className="font-semibold">Net Profit/Loss:</Text>
															<Text className={`font-semibold ${getProfitColor(projectData.profit)}`}>
																{formatCurrency(projectData.profit)}
															</Text>
														</div>
														<div className="flex justify-between">
															<Text>Profit Margin:</Text>
															<Text className={`font-semibold ${getMarginColor(projectData.profitMargin)}`}>
																{projectData.profitMargin.toFixed(1)}%
															</Text>
														</div>
													</>
												);
											})()}
										</div>
									</div>
								</div>

								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowDetailedReport(null)}>
										Close
									</Button>
									<Button onClick={() => {
										toast.info("Export feature coming soon.");
										setShowDetailedReport(null);
									}}>Export Report</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}


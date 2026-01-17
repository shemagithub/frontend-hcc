import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import financeReportsService from "@/api/services/financeReportsService";
import { useState } from "react";
import { toast } from "sonner";

export default function YearlyReportsPage() {
	const [exporting, setExporting] = useState(false);

	const handleGenerateYearlyReport = async () => {
		try {
			setExporting(true);
			await financeReportsService.exportFinancialReport({
				periodType: "yearly",
				format: "pdf",
			});
			toast.success("Yearly financial report generated successfully.");
		} catch (error: any) {
			console.error("Error exporting yearly report:", error);
			toast.error(error?.message || "Failed to generate yearly report");
		} finally {
			setExporting(false);
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Yearly Reports</h1>
					<Text className="text-gray-600 mt-1">
						Generate and view annual financial reports
					</Text>
				</div>
				<Button onClick={handleGenerateYearlyReport} disabled={exporting}>
					<Icon icon="solar:document-add-bold-duotone" size={18} className="mr-2" />
					{exporting ? "Generating..." : "Generate Report"}
				</Button>
			</div>

			{/* Annual Summary */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">2024 Revenue</CardTitle>
						<Icon icon="solar:trend-up-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$485,200</div>
						<Text variant="body2" className="text-green-600">
							+12.8% from 2023
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">2024 Expenses</CardTitle>
						<Icon icon="solar:trend-down-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$312,800</div>
						<Text variant="body2" className="text-red-600">
							+8.5% from 2023
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">2024 Net Profit</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$172,400</div>
						<Text variant="body2" className="text-blue-600">
							+20.3% from 2023
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">2024 Margin</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">35.5%</div>
						<Text variant="body2" className="text-purple-600">
							+2.1% from 2023
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Annual Reports */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:calendar-add-bold-duotone" size={20} />
						Annual Reports
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[
							{ year: '2024', revenue: 485200, expenses: 312800, profit: 172400, margin: 35.5, growth: 20.3 },
							{ year: '2023', revenue: 430100, expenses: 288200, profit: 141900, margin: 33.0, growth: 15.2 },
							{ year: '2022', revenue: 373200, expenses: 265400, profit: 107800, margin: 28.9, growth: 8.7 },
							{ year: '2021', revenue: 343500, expenses: 248900, profit: 94600, margin: 27.5, growth: 5.4 },
						].map((year, index) => (
							<div key={index} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:calendar-add-bold-duotone" size={20} className="text-blue-600" />
									</div>
									<div>
										<Text className="font-semibold">{year.year} Annual Report</Text>
										<Text variant="body2" className="text-gray-500">
											Revenue: ${year.revenue.toLocaleString()} • Expenses: ${year.expenses.toLocaleString()}
										</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold text-green-600">${year.profit.toLocaleString()}</Text>
										<Text variant="body2" className="text-gray-500">
											{year.margin.toFixed(1)}% margin • +{year.growth}% growth
										</Text>
									</div>
									<Badge variant={year.margin > 35 ? "default" : year.margin > 30 ? "secondary" : "destructive"}>
										{year.margin > 35 ? "Excellent" : year.margin > 30 ? "Good" : "Needs Improvement"}
									</Badge>
									<div className="flex gap-2">
										<Button variant="outline" size="sm">
											<Icon icon="solar:eye-bold-duotone" size={16} />
										</Button>
										<Button variant="outline" size="sm">
											<Icon icon="solar:download-bold-duotone" size={16} />
										</Button>
									</div>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Year-over-Year Analysis */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-square-bold-duotone" size={20} />
						Year-over-Year Analysis
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Revenue Growth</Text>
							<div className="space-y-3">
								{[
									{ year: '2024', revenue: 485200, growth: 12.8, trend: 'up' },
									{ year: '2023', revenue: 430100, growth: 15.2, trend: 'up' },
									{ year: '2022', revenue: 373200, growth: 8.7, trend: 'up' },
									{ year: '2021', revenue: 343500, growth: 5.4, trend: 'up' },
								].map((item, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{item.year}</Text>
											<Text variant="body2" className="text-gray-500">
												${item.revenue.toLocaleString()}
											</Text>
										</div>
										<Badge variant="default" className="bg-green-100 text-green-800">
											+{item.growth}%
										</Badge>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Profitability Trends</Text>
							<div className="space-y-3">
								{[
									{ year: '2024', profit: 172400, margin: 35.5, efficiency: 'Excellent' },
									{ year: '2023', profit: 141900, margin: 33.0, efficiency: 'Good' },
									{ year: '2022', profit: 107800, margin: 28.9, efficiency: 'Good' },
									{ year: '2021', profit: 94600, margin: 27.5, efficiency: 'Fair' },
								].map((item, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{item.year}</Text>
											<Text variant="body2" className="text-gray-500">
												${item.profit.toLocaleString()} profit
											</Text>
										</div>
										<div className="text-right">
											<Badge variant={item.margin > 35 ? "default" : item.margin > 30 ? "secondary" : "destructive"}>
												{item.margin}%
											</Badge>
											<Text variant="body2" className="text-gray-500 text-xs">
												{item.efficiency}
											</Text>
										</div>
									</div>
								))}
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Key Performance Indicators */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-2-bold-duotone" size={20} />
						Key Performance Indicators
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="space-y-3">
							<Text className="font-semibold">Financial Health</Text>
							<div className="space-y-2">
								<div className="flex justify-between">
									<Text variant="body2">Current Ratio:</Text>
									<Text variant="body2" className="font-semibold">2.4</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Debt-to-Equity:</Text>
									<Text variant="body2" className="font-semibold">0.3</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">ROI:</Text>
									<Text variant="body2" className="font-semibold">18.5%</Text>
								</div>
							</div>
						</div>
						
						<div className="space-y-3">
							<Text className="font-semibold">Growth Metrics</Text>
							<div className="space-y-2">
								<div className="flex justify-between">
									<Text variant="body2">Revenue Growth:</Text>
									<Text variant="body2" className="font-semibold text-green-600">+12.8%</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Profit Growth:</Text>
									<Text variant="body2" className="font-semibold text-green-600">+20.3%</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Market Share:</Text>
									<Text variant="body2" className="font-semibold">8.2%</Text>
								</div>
							</div>
						</div>
						
						<div className="space-y-3">
							<Text className="font-semibold">Efficiency</Text>
							<div className="space-y-2">
								<div className="flex justify-between">
									<Text variant="body2">Asset Turnover:</Text>
									<Text variant="body2" className="font-semibold">1.8</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Inventory Turnover:</Text>
									<Text variant="body2" className="font-semibold">6.2</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Days Sales Outstanding:</Text>
									<Text variant="body2" className="font-semibold">28</Text>
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

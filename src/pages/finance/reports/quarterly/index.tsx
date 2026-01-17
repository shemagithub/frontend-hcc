import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import financeReportsService from "@/api/services/financeReportsService";
import { useState } from "react";
import { toast } from "sonner";

export default function QuarterlyReportsPage() {
	const [exporting, setExporting] = useState(false);

	const handleGenerateQuarterlyReport = async () => {
		try {
			setExporting(true);
			await financeReportsService.exportFinancialReport({
				periodType: "quarterly",
				format: "pdf",
			});
			toast.success("Quarterly financial report generated successfully.");
		} catch (error: any) {
			console.error("Error exporting quarterly report:", error);
			toast.error(error?.message || "Failed to generate quarterly report");
		} finally {
			setExporting(false);
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Quarterly Reports</h1>
					<Text className="text-gray-600 mt-1">
						Generate and view quarterly financial reports
					</Text>
				</div>
				<Button onClick={handleGenerateQuarterlyReport} disabled={exporting}>
					<Icon icon="solar:document-add-bold-duotone" size={18} className="mr-2" />
					{exporting ? "Generating..." : "Generate Report"}
				</Button>
			</div>

			{/* Quarterly Summary */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Q1 Revenue</CardTitle>
						<Icon icon="solar:trend-up-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$125,450</div>
						<Text variant="body2" className="text-green-600">
							+8.5% from Q4
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Q1 Expenses</CardTitle>
						<Icon icon="solar:trend-down-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$78,230</div>
						<Text variant="body2" className="text-red-600">
							+5.2% from Q4
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Q1 Net Profit</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$47,220</div>
						<Text variant="body2" className="text-blue-600">
							+14.3% from Q4
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Q1 Margin</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">37.6%</div>
						<Text variant="body2" className="text-purple-600">
							+2.8% from Q4
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Quarterly Reports */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:calendar-mark-bold-duotone" size={20} />
						Quarterly Reports
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[
							{ quarter: 'Q1 2024', revenue: 125450, expenses: 78230, profit: 47220, margin: 37.6 },
							{ quarter: 'Q4 2023', revenue: 115600, expenses: 74300, profit: 41300, margin: 35.7 },
							{ quarter: 'Q3 2023', revenue: 108900, expenses: 71200, profit: 37700, margin: 34.6 },
							{ quarter: 'Q2 2023', revenue: 102300, expenses: 68500, profit: 33800, margin: 33.0 },
						].map((q, index) => (
							<div key={index} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:calendar-mark-bold-duotone" size={20} className="text-blue-600" />
									</div>
									<div>
										<Text className="font-semibold">{q.quarter}</Text>
										<Text variant="body2" className="text-gray-500">
											Revenue: ${q.revenue.toLocaleString()} • Expenses: ${q.expenses.toLocaleString()}
										</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold text-green-600">${q.profit.toLocaleString()}</Text>
										<Text variant="body2" className="text-gray-500">
											{q.margin.toFixed(1)}% margin
										</Text>
									</div>
									<Badge variant={q.margin > 35 ? "default" : q.margin > 30 ? "secondary" : "destructive"}>
										{q.margin > 35 ? "Excellent" : q.margin > 30 ? "Good" : "Needs Improvement"}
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

			{/* Quarterly Analysis */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-square-bold-duotone" size={20} />
						Quarterly Analysis
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Revenue Growth</Text>
							<div className="space-y-3">
								{[
									{ quarter: 'Q1 2024', growth: 8.5, trend: 'up' },
									{ quarter: 'Q4 2023', growth: 6.2, trend: 'up' },
									{ quarter: 'Q3 2023', growth: 6.5, trend: 'up' },
									{ quarter: 'Q2 2023', growth: 4.8, trend: 'up' },
								].map((item, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<Text className="font-semibold">{item.quarter}</Text>
										<Badge variant="default" className="bg-green-100 text-green-800">
											+{item.growth}%
										</Badge>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Expense Management</Text>
							<div className="space-y-3">
								{[
									{ category: 'Operations', q1: 28500, q4: 27200, change: 4.8 },
									{ category: 'Marketing', q1: 18200, q4: 17500, change: 4.0 },
									{ category: 'Personnel', q1: 20100, q4: 19800, change: 1.5 },
									{ category: 'Technology', q1: 11430, q4: 9800, change: 16.6 },
								].map((item, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{item.category}</Text>
											<Text variant="body2" className="text-gray-500">
												Q1: ${item.q1.toLocaleString()}
											</Text>
										</div>
										<Badge variant={item.change > 10 ? "destructive" : item.change > 5 ? "secondary" : "default"}>
											{item.change > 0 ? '+' : ''}{item.change}%
										</Badge>
									</div>
								))}
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

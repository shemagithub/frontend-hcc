import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import financeReportsService from "@/api/services/financeReportsService";
import { useState } from "react";
import { toast } from "sonner";

export default function MonthlyReportsPage() {
	const [exporting, setExporting] = useState(false);

	const handleGenerateMonthlyReport = async () => {
		try {
			setExporting(true);
			await financeReportsService.exportFinancialReport({
				periodType: "monthly",
				format: "pdf",
			});
			toast.success("Monthly financial report generated successfully.");
		} catch (error: any) {
			console.error("Error exporting monthly report:", error);
			toast.error(error?.message || "Failed to generate monthly report");
		} finally {
			setExporting(false);
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Monthly Reports</h1>
					<Text className="text-gray-600 mt-1">
						Generate and view monthly financial reports
					</Text>
				</div>
				<Button onClick={handleGenerateMonthlyReport} disabled={exporting}>
					<Icon icon="solar:document-add-bold-duotone" size={18} className="mr-2" />
					{exporting ? "Generating..." : "Generate Report"}
				</Button>
			</div>

			{/* Monthly Summary */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">This Month Revenue</CardTitle>
						<Icon icon="solar:trend-up-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$45,230</div>
						<Text variant="body2" className="text-green-600">
							+12.5% from last month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">This Month Expenses</CardTitle>
						<Icon icon="solar:trend-down-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$28,450</div>
						<Text variant="body2" className="text-red-600">
							+8.2% from last month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Net Profit</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$16,780</div>
						<Text variant="body2" className="text-blue-600">
							+18.7% from last month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">37.1%</div>
						<Text variant="body2" className="text-purple-600">
							+2.1% from last month
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Recent Monthly Reports */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:calendar-bold-duotone" size={20} />
						Recent Monthly Reports
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5, 6].map((item) => {
							const month = new Date(Date.now() - item * 30 * 24 * 60 * 60 * 1000);
							const revenue = Math.random() * 50000 + 20000;
							const expenses = Math.random() * 30000 + 15000;
							const profit = revenue - expenses;
							const margin = (profit / revenue) * 100;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:calendar-bold-duotone" size={20} className="text-blue-600" />
										</div>
										<div>
											<Text className="font-semibold">
												{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
											</Text>
											<Text variant="body2" className="text-gray-500">
												Revenue: ${revenue.toFixed(0)} • Expenses: ${expenses.toFixed(0)}
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className="font-semibold text-green-600">${profit.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">
												{margin.toFixed(1)}% margin
											</Text>
										</div>
										<Badge variant={margin > 30 ? "default" : margin > 20 ? "secondary" : "destructive"}>
											{margin > 30 ? "Excellent" : margin > 20 ? "Good" : "Poor"}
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
							);
						})}
					</div>
				</CardContent>
			</Card>

			{/* Monthly Trends */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-square-bold-duotone" size={20} />
						Monthly Trends
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Revenue Trend</Text>
							<div className="space-y-3">
								{[
									{ month: 'Jan', amount: 42000, change: 5.2 },
									{ month: 'Feb', amount: 43500, change: 3.6 },
									{ month: 'Mar', amount: 41000, change: -5.7 },
									{ month: 'Apr', amount: 45230, change: 10.3 },
								].map((item, index) => (
									<div key={index} className="flex justify-between items-center">
										<Text variant="body2">{item.month}</Text>
										<div className="flex items-center gap-2">
											<Text variant="body2" className="font-semibold">${item.amount.toLocaleString()}</Text>
											<Badge variant={item.change > 0 ? "default" : "destructive"} className="text-xs">
												{item.change > 0 ? '+' : ''}{item.change}%
											</Badge>
										</div>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Expense Trend</Text>
							<div className="space-y-3">
								{[
									{ month: 'Jan', amount: 26500, change: 2.1 },
									{ month: 'Feb', amount: 27200, change: 2.6 },
									{ month: 'Mar', amount: 25800, change: -5.1 },
									{ month: 'Apr', amount: 28450, change: 10.3 },
								].map((item, index) => (
									<div key={index} className="flex justify-between items-center">
										<Text variant="body2">{item.month}</Text>
										<div className="flex items-center gap-2">
											<Text variant="body2" className="font-semibold">${item.amount.toLocaleString()}</Text>
											<Badge variant={item.change > 0 ? "destructive" : "default"} className="text-xs">
												{item.change > 0 ? '+' : ''}{item.change}%
											</Badge>
										</div>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Profit Trend</Text>
							<div className="space-y-3">
								{[
									{ month: 'Jan', amount: 15500, change: 8.3 },
									{ month: 'Feb', amount: 16300, change: 5.2 },
									{ month: 'Mar', amount: 15200, change: -6.7 },
									{ month: 'Apr', amount: 16780, change: 10.4 },
								].map((item, index) => (
									<div key={index} className="flex justify-between items-center">
										<Text variant="body2">{item.month}</Text>
										<div className="flex items-center gap-2">
											<Text variant="body2" className="font-semibold">${item.amount.toLocaleString()}</Text>
											<Badge variant={item.change > 0 ? "default" : "destructive"} className="text-xs">
												{item.change > 0 ? '+' : ''}{item.change}%
											</Badge>
										</div>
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

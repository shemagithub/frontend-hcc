import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { toast } from "sonner";

export default function BudgetAnalysisPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Budget Analysis</h1>
					<Text className="text-gray-600 mt-1">
						Analyze budget performance and trends
					</Text>
				</div>
				<Button onClick={() => toast.info("Export feature coming soon. This will allow you to download budget analysis reports in PDF or Excel format.")}>
					<Icon icon="solar:download-bold-duotone" size={18} className="mr-2" />
					Export Analysis
				</Button>
			</div>

			{/* Analysis Overview */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Budget Efficiency</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">87.3%</div>
						<Text variant="body2" className="text-green-600">
							Average efficiency
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Cost Variance</CardTitle>
						<Icon icon="solar:trend-up-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">+5.2%</div>
						<Text variant="body2" className="text-orange-600">
							Above budget
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Savings</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$12,450</div>
						<Text variant="body2" className="text-blue-600">
							Total savings
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">ROI</CardTitle>
						<Icon icon="solar:chart-square-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">23.8%</div>
						<Text variant="body2" className="text-purple-600">
							Return on investment
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Budget Performance Analysis */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-bold-duotone" size={20} />
						Budget Performance Analysis
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-6">
						{[
							{ category: 'Project Budgets', budgeted: 250000, actual: 235000, variance: -15000, efficiency: 94.0 },
							{ category: 'Department Budgets', budgeted: 180000, actual: 165420, variance: -14580, efficiency: 91.9 },
							{ category: 'Operational Costs', budgeted: 120000, actual: 128500, variance: 8500, efficiency: 93.1 },
							{ category: 'Capital Expenditure', budgeted: 80000, actual: 75000, variance: -5000, efficiency: 93.8 },
						].map((item, index) => (
							<div key={index} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:chart-bold-duotone" size={20} className="text-blue-600" />
									</div>
									<div>
										<Text className="font-semibold">{item.category}</Text>
										<Text variant="body2" className="text-gray-500">
											Budgeted: ${item.budgeted.toLocaleString()} • Actual: ${item.actual.toLocaleString()}
										</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className={`font-semibold ${item.variance < 0 ? 'text-green-600' : 'text-red-600'}`}>
											{item.variance < 0 ? '-' : '+'}${Math.abs(item.variance).toLocaleString()}
										</Text>
										<Text variant="body2" className="text-gray-500">
											Variance
										</Text>
									</div>
									<Badge variant={item.efficiency > 90 ? "default" : item.efficiency > 80 ? "secondary" : "destructive"}>
										{item.efficiency.toFixed(1)}% Efficiency
									</Badge>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Budget Trends */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-square-bold-duotone" size={20} />
						Budget Trends
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Monthly Budget Utilization</Text>
							<div className="space-y-3">
								{[
									{ month: 'January', budget: 45000, spent: 42000, percentage: 93.3 },
									{ month: 'February', budget: 45000, spent: 43500, percentage: 96.7 },
									{ month: 'March', budget: 45000, spent: 41000, percentage: 91.1 },
									{ month: 'April', budget: 45000, spent: 44500, percentage: 98.9 },
								].map((month, index) => (
									<div key={index} className="flex justify-between items-center">
										<Text variant="body2">{month.month}</Text>
										<div className="flex items-center gap-2">
											<div className="w-20 h-2 bg-gray-200 rounded-full">
												<div 
													className="h-2 bg-blue-600 rounded-full" 
													style={{ width: `${month.percentage}%` }}
												></div>
											</div>
											<Text variant="body2" className="font-semibold">{month.percentage}%</Text>
										</div>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Top Performing Categories</Text>
							<div className="space-y-3">
								{[
									{ category: 'Marketing', efficiency: 95.2, savings: 2400 },
									{ category: 'Operations', efficiency: 93.8, savings: 1800 },
									{ category: 'HR', efficiency: 92.1, savings: 1200 },
									{ category: 'IT', efficiency: 89.5, savings: 800 },
								].map((item, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{item.category}</Text>
											<Text variant="body2" className="text-gray-500">
												${item.savings.toLocaleString()} saved
											</Text>
										</div>
										<Badge variant="default" className="bg-green-100 text-green-800">
											{item.efficiency}%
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

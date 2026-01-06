import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function ProjectProfitsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Profits</h1>
					<Text className="text-gray-600 mt-1">
						Track project profitability and ROI
					</Text>
				</div>
				<Button>
					<Icon icon="solar:chart-add-bold-duotone" size={18} className="mr-2" />
					Calculate ROI
				</Button>
			</div>

			{/* Profit Overview */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Profit</CardTitle>
						<Icon icon="solar:trend-up-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$45,000</div>
						<Text variant="body2" className="text-green-600">
							Across all projects
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average ROI</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">18.2%</div>
						<Text variant="body2" className="text-blue-600">
							Return on investment
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">22.5%</div>
						<Text variant="body2" className="text-purple-600">
							Average margin
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Profitable Projects</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">10/12</div>
						<Text variant="body2" className="text-green-600">
							83.3% success rate
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Project Profits List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:trend-up-bold-duotone" size={20} />
						Project Profitability
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const revenue = Math.random() * 50000 + 20000;
							const expenses = Math.random() * 30000 + 15000;
							const profit = revenue - expenses;
							const margin = (profit / revenue) * 100;
							const roi = (profit / expenses) * 100;
							const isProfitable = profit > 0;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isProfitable ? 'bg-green-100' : 'bg-red-100'}`}>
											<Icon icon={isProfitable ? "solar:trend-up-bold-duotone" : "solar:trend-down-bold-duotone"} size={20} className={isProfitable ? "text-green-600" : "text-red-600"} />
										</div>
										<div>
											<Text className="font-semibold">Project {item}</Text>
											<Text variant="body2" className="text-gray-500">
												Revenue: ${revenue.toFixed(0)} • Expenses: ${expenses.toFixed(0)}
											</Text>
											<Text variant="body2" className="text-gray-500">
												Margin: {margin.toFixed(1)}% • ROI: {roi.toFixed(1)}%
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className={`font-semibold ${isProfitable ? 'text-green-600' : 'text-red-600'}`}>
												${profit.toFixed(0)}
											</Text>
											<Text variant="body2" className="text-gray-500">
												{isProfitable ? 'Profit' : 'Loss'}
											</Text>
										</div>
										<Badge variant={isProfitable ? "default" : "destructive"}>
											{isProfitable ? "Profitable" : "Loss"}
										</Badge>
										<Button variant="outline" size="sm">
											<Icon icon="solar:eye-bold-duotone" size={16} />
										</Button>
									</div>
								</div>
							);
						})}
					</div>
				</CardContent>
			</Card>

			{/* Profit Analysis */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-square-bold-duotone" size={20} />
						Profit Analysis
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Top Performing Projects</Text>
							<div className="space-y-3">
								{[
									{ name: 'Project Alpha', profit: 12500, margin: 28.5, roi: 22.3 },
									{ name: 'Project Beta', profit: 11200, margin: 26.8, roi: 20.1 },
									{ name: 'Project Gamma', profit: 9800, margin: 24.2, roi: 18.7 },
									{ name: 'Project Delta', profit: 8500, margin: 22.1, roi: 16.9 },
								].map((project, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{project.name}</Text>
											<Text variant="body2" className="text-gray-500">
												${project.profit.toLocaleString()} profit
											</Text>
										</div>
										<div className="text-right">
											<Badge variant="default" className="bg-green-100 text-green-800">
												{project.margin}% margin
											</Badge>
											<Text variant="body2" className="text-gray-500 text-xs">
												{project.roi}% ROI
											</Text>
										</div>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Profit Trends</Text>
							<div className="space-y-3">
								{[
									{ month: 'January', profit: 8500, change: 12.5 },
									{ month: 'February', profit: 9200, change: 8.2 },
									{ month: 'March', profit: 11200, change: 21.7 },
									{ month: 'April', profit: 12500, change: 11.6 },
								].map((month, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{month.month}</Text>
											<Text variant="body2" className="text-gray-500">
												${month.profit.toLocaleString()} profit
											</Text>
										</div>
										<Badge variant="default" className="bg-green-100 text-green-800">
											+{month.change}%
										</Badge>
									</div>
								))}
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* ROI Summary */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-2-bold-duotone" size={20} />
						ROI Summary
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="space-y-3">
							<Text className="font-semibold">Investment Returns</Text>
							<div className="space-y-2">
								<div className="flex justify-between">
									<Text variant="body2">Total Investment:</Text>
									<Text variant="body2" className="font-semibold">$200,000</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Total Returns:</Text>
									<Text variant="body2" className="font-semibold text-green-600">$245,000</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Net Profit:</Text>
									<Text variant="body2" className="font-semibold text-green-600">$45,000</Text>
								</div>
							</div>
						</div>
						
						<div className="space-y-3">
							<Text className="font-semibold">Performance Metrics</Text>
							<div className="space-y-2">
								<div className="flex justify-between">
									<Text variant="body2">Average ROI:</Text>
									<Text variant="body2" className="font-semibold text-blue-600">18.2%</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Best ROI:</Text>
									<Text variant="body2" className="font-semibold text-green-600">28.5%</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Worst ROI:</Text>
									<Text variant="body2" className="font-semibold text-red-600">-5.2%</Text>
								</div>
							</div>
						</div>
						
						<div className="space-y-3">
							<Text className="font-semibold">Success Rate</Text>
							<div className="space-y-2">
								<div className="flex justify-between">
									<Text variant="body2">Profitable Projects:</Text>
									<Text variant="body2" className="font-semibold text-green-600">10/12</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Success Rate:</Text>
									<Text variant="body2" className="font-semibold text-green-600">83.3%</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Break-even:</Text>
									<Text variant="body2" className="font-semibold">1/12</Text>
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

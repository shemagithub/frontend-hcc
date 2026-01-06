import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Progress } from "@/ui/progress";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function ProjectFinancialsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Financials</h1>
					<Text className="text-gray-600 mt-1">
						Track project funding, expenses, and profits
					</Text>
				</div>
				<Button>
					<Icon icon="solar:folder-add-bold-duotone" size={18} className="mr-2" />
					New Project
				</Button>
			</div>

			{/* Project Summary */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Projects</CardTitle>
						<Icon icon="solar:folder-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">12</div>
						<Text variant="body2" className="text-green-600">
							+2 this month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Budget</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$250,000</div>
						<Text variant="body2" className="text-green-600">
							Allocated funding
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Spent</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$89,210</div>
						<Text variant="body2" className="text-red-600">
							35.7% of budget
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Expected Profit</CardTitle>
						<Icon icon="solar:trend-up-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$45,000</div>
						<Text variant="body2" className="text-purple-600">
							18% margin
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Projects List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:folder-bold-duotone" size={20} />
						Active Projects
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const budget = Math.random() * 50000 + 10000;
							const spent = Math.random() * budget;
							const progress = (spent / budget) * 100;
							const profit = budget * 0.2; // 20% expected profit
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:folder-bold-duotone" size={20} className="text-blue-600" />
										</div>
										<div>
											<Text className="font-semibold">Project {item}</Text>
											<Text variant="body2" className="text-gray-500">
												Budget: ${budget.toFixed(0)} • Spent: ${spent.toFixed(0)}
											</Text>
											<div className="w-48 mt-2">
												<Progress value={progress} className="h-2" />
											</div>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className="font-semibold text-green-600">${profit.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">Expected Profit</Text>
										</div>
										<Badge variant={progress > 80 ? "destructive" : progress > 60 ? "secondary" : "default"}>
											{progress.toFixed(1)}%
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
		</div>
	);
}
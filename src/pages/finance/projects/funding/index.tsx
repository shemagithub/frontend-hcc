import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Progress } from "@/ui/progress";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function ProjectFundingPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Funding</h1>
					<Text className="text-gray-600 mt-1">
						Track project funding and allocation
					</Text>
				</div>
				<Button>
					<Icon icon="solar:wallet-money-bold-duotone" size={18} className="mr-2" />
					Allocate Funding
				</Button>
			</div>

			{/* Funding Overview */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Funding</CardTitle>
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
						<CardTitle className="text-sm font-medium">Utilized</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$89,210</div>
						<Text variant="body2" className="text-blue-600">
							35.7% utilized
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Available</CardTitle>
						<Icon icon="solar:wallet-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$160,790</div>
						<Text variant="body2" className="text-purple-600">
							Remaining funding
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Projects</CardTitle>
						<Icon icon="solar:folder-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">12</div>
						<Text variant="body2" className="text-orange-600">
							Funded projects
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Project Funding List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:wallet-money-bold-duotone" size={20} />
						Project Funding Details
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const totalFunding = Math.random() * 50000 + 10000;
							const utilized = Math.random() * totalFunding;
							const progress = (utilized / totalFunding) * 100;
							const remaining = totalFunding - utilized;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
										</div>
										<div>
											<Text className="font-semibold">Project {item}</Text>
											<Text variant="body2" className="text-gray-500">
												Total Funding: ${totalFunding.toFixed(0)} • Utilized: ${utilized.toFixed(0)}
											</Text>
											<div className="w-48 mt-2">
												<Progress value={progress} className="h-2" />
											</div>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className="font-semibold text-green-600">${remaining.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">
												Available
											</Text>
											<Text variant="body2" className="text-gray-500">
												{progress.toFixed(1)}% used
											</Text>
										</div>
										<Badge variant={progress > 80 ? "destructive" : progress > 60 ? "secondary" : "default"}>
											{progress > 80 ? "High Usage" : progress > 60 ? "Moderate" : "Low Usage"}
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

			{/* Funding Sources */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:buildings-bold-duotone" size={20} />
						Funding Sources
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Internal Funding</Text>
							<div className="space-y-3">
								{[
									{ source: 'Company Budget', amount: 150000, percentage: 60.0 },
									{ source: 'Department Reserves', amount: 50000, percentage: 20.0 },
									{ source: 'Emergency Fund', amount: 30000, percentage: 12.0 },
									{ source: 'Contingency', amount: 20000, percentage: 8.0 },
								].map((source, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{source.source}</Text>
											<Text variant="body2" className="text-gray-500">
												${source.amount.toLocaleString()}
											</Text>
										</div>
										<Badge variant="outline" className="text-blue-600 border-blue-200">
											{source.percentage}%
										</Badge>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">External Funding</Text>
							<div className="space-y-3">
								{[
									{ source: 'Client Payments', amount: 80000, percentage: 32.0 },
									{ source: 'Investor Funding', amount: 60000, percentage: 24.0 },
									{ source: 'Grant Money', amount: 40000, percentage: 16.0 },
									{ source: 'Partnership', amount: 30000, percentage: 12.0 },
								].map((source, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{source.source}</Text>
											<Text variant="body2" className="text-gray-500">
												${source.amount.toLocaleString()}
											</Text>
										</div>
										<Badge variant="outline" className="text-green-600 border-green-200">
											{source.percentage}%
										</Badge>
									</div>
								))}
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Funding Timeline */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:calendar-bold-duotone" size={20} />
						Funding Timeline
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[
							{ month: 'January', allocated: 25000, utilized: 18500, remaining: 6500 },
							{ month: 'February', allocated: 30000, utilized: 22100, remaining: 7900 },
							{ month: 'March', allocated: 35000, utilized: 28900, remaining: 6100 },
							{ month: 'April', allocated: 40000, utilized: 19610, remaining: 20390 },
						].map((month, index) => (
							<div key={index} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:calendar-bold-duotone" size={20} className="text-blue-600" />
									</div>
									<div>
										<Text className="font-semibold">{month.month} 2024</Text>
										<Text variant="body2" className="text-gray-500">
											Allocated: ${month.allocated.toLocaleString()} • Utilized: ${month.utilized.toLocaleString()}
										</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold text-green-600">${month.remaining.toLocaleString()}</Text>
										<Text variant="body2" className="text-gray-500">
											Remaining
										</Text>
									</div>
									<Badge variant="default" className="bg-green-100 text-green-800">
										{((month.utilized / month.allocated) * 100).toFixed(1)}% Used
									</Badge>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

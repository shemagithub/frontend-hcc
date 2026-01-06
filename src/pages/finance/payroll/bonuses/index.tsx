import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function BonusesPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Staff Bonuses</h1>
					<Text className="text-gray-600 mt-1">
						Manage performance bonuses and incentives
					</Text>
				</div>
				<Button>
					<Icon icon="solar:gift-bold-duotone" size={18} className="mr-2" />
					Add Bonus
				</Button>
			</div>

			{/* Bonus Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Bonuses</CardTitle>
						<Icon icon="solar:gift-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$3,200</div>
						<Text variant="body2" className="text-green-600">
							This month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Performance</CardTitle>
						<Icon icon="solar:star-bold-duotone" size={20} className="text-yellow-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">$1,800</div>
						<Text variant="body2" className="text-yellow-600">
							Performance bonuses
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Holiday</CardTitle>
						<Icon icon="solar:calendar-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$800</div>
						<Text variant="body2" className="text-blue-600">
							Holiday bonuses
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Other</CardTitle>
						<Icon icon="solar:settings-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$600</div>
						<Text variant="body2" className="text-purple-600">
							Other incentives
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Bonuses List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:gift-bold-duotone" size={20} />
						Recent Bonuses
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const bonusAmount = Math.random() * 1000 + 200;
							const bonusType = ['Performance', 'Holiday', 'Project', 'Retention', 'Referral'][item % 5];
							const status = Math.random() > 0.2 ? 'paid' : 'pending';
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:gift-bold-duotone" size={20} className="text-green-600" />
										</div>
										<div>
											<Text className="font-semibold">Staff Member {item}</Text>
											<Text variant="body2" className="text-gray-500">
												{bonusType} Bonus
											</Text>
											<Text variant="body2" className="text-gray-500">
												Date: {new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className="font-semibold text-green-600">${bonusAmount.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">
												Bonus Amount
											</Text>
										</div>
										<Badge variant={status === 'paid' ? "default" : "secondary"}>
											{status === 'paid' ? "Paid" : "Pending"}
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

			{/* Bonus Categories */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:folder-bold-duotone" size={20} />
						Bonus Categories
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{[
							{ name: 'Performance', amount: 1800, count: 8, color: 'yellow' },
							{ name: 'Holiday', amount: 800, count: 12, color: 'blue' },
							{ name: 'Project', amount: 1200, count: 5, color: 'green' },
							{ name: 'Retention', amount: 600, count: 3, color: 'purple' },
							{ name: 'Referral', amount: 400, count: 2, color: 'orange' },
							{ name: 'Other', amount: 200, count: 1, color: 'red' },
						].map((category, index) => (
							<div key={index} className="p-4 border rounded-lg">
								<div className="flex items-center justify-between mb-3">
									<Badge variant="outline" className={`text-${category.color}-600 border-${category.color}-200`}>
										{category.name}
									</Badge>
									<Text variant="body2" className="text-gray-500">{category.count} bonuses</Text>
								</div>
								<div className="space-y-2">
									<div className="flex justify-between">
										<Text variant="body2" className="text-gray-600">Total Amount:</Text>
										<Text className="font-semibold text-green-600">${category.amount.toLocaleString()}</Text>
									</div>
									<div className="flex justify-between">
										<Text variant="body2" className="text-gray-600">Average:</Text>
										<Text className="font-semibold">
											${(category.amount / category.count).toFixed(0)}
										</Text>
									</div>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

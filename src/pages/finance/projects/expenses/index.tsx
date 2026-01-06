import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function ProjectExpensesPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Expenses</h1>
					<Text className="text-gray-600 mt-1">
						Track expenses by project
					</Text>
				</div>
				<Button>
					<Icon icon="solar:receipt-add-bold-duotone" size={18} className="mr-2" />
					Add Expense
				</Button>
			</div>

			{/* Project Expense Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
						<Icon icon="solar:receipt-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$89,210</div>
						<Text variant="body2" className="text-red-600">
							Across all projects
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">This Month</CardTitle>
						<Icon icon="solar:calendar-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$12,450</div>
						<Text variant="body2" className="text-blue-600">
							Current month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$7,434</div>
						<Text variant="body2" className="text-purple-600">
							Per project
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Categories</CardTitle>
						<Icon icon="solar:folder-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">8</div>
						<Text variant="body2" className="text-green-600">
							Expense categories
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Project Expenses List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:receipt-bold-duotone" size={20} />
						Project Expenses
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const totalExpenses = Math.random() * 15000 + 5000;
							const thisMonth = Math.random() * 3000 + 1000;
							const categories = ['Development', 'Marketing', 'Operations', 'Equipment', 'Travel'];
							const category = categories[item % categories.length];
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:receipt-bold-duotone" size={20} className="text-red-600" />
										</div>
										<div>
											<Text className="font-semibold">Project {item}</Text>
											<Text variant="body2" className="text-gray-500">
												Total: ${totalExpenses.toFixed(0)} • This Month: ${thisMonth.toFixed(0)}
											</Text>
											<Text variant="body2" className="text-gray-500">
												Top Category: {category}
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className="font-semibold text-red-600">${totalExpenses.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">
												Total Expenses
											</Text>
										</div>
										<Badge variant="outline" className="text-red-600 border-red-200">
											{category}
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

			{/* Expense Categories */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:folder-bold-duotone" size={20} />
						Expense Categories
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{[
							{ name: 'Development', amount: 28500, count: 45, color: 'blue' },
							{ name: 'Marketing', amount: 18200, count: 23, color: 'green' },
							{ name: 'Operations', amount: 15200, count: 18, color: 'purple' },
							{ name: 'Equipment', amount: 12800, count: 12, color: 'orange' },
							{ name: 'Travel', amount: 8900, count: 8, color: 'red' },
							{ name: 'Training', amount: 5610, count: 6, color: 'indigo' },
						].map((category, index) => (
							<div key={index} className="p-4 border rounded-lg">
								<div className="flex items-center justify-between mb-3">
									<Badge variant="outline" className={`text-${category.color}-600 border-${category.color}-200`}>
										{category.name}
									</Badge>
									<Text variant="body2" className="text-gray-500">{category.count} items</Text>
								</div>
								<div className="space-y-2">
									<div className="flex justify-between">
										<Text variant="body2" className="text-gray-600">Total Amount:</Text>
										<Text className="font-semibold text-red-600">${category.amount.toLocaleString()}</Text>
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

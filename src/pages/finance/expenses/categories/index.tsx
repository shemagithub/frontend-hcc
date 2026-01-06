import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function ExpenseCategoriesPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Expense Categories</h1>
					<Text className="text-gray-600 mt-1">
						Manage and organize expense categories
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input placeholder="Search categories..." className="w-64" />
					<Button>
						<Icon icon="solar:folder-add-bold-duotone" size={18} className="mr-2" />
						Add Category
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Categories</CardTitle>
						<Icon icon="solar:folder-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">8</div>
						<Text variant="body2" className="text-green-600">
							Active categories
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Most Used</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">Office Supplies</div>
						<Text variant="body2" className="text-green-600">
							45 transactions
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Spent</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$89,210</div>
						<Text variant="body2" className="text-red-600">
							Across all categories
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Categories Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{[
					{ name: 'Office Supplies', amount: '$3,200', count: 45, color: 'blue' },
					{ name: 'Travel', amount: '$2,800', count: 23, color: 'green' },
					{ name: 'Marketing', amount: '$2,100', count: 18, color: 'purple' },
					{ name: 'Utilities', amount: '$1,900', count: 12, color: 'orange' },
					{ name: 'Equipment', amount: '$1,450', count: 8, color: 'red' },
					{ name: 'Software', amount: '$1,200', count: 15, color: 'indigo' },
					{ name: 'Training', amount: '$800', count: 6, color: 'pink' },
					{ name: 'Other', amount: '$760', count: 9, color: 'gray' },
				].map((category, index) => (
					<Card key={index} className="hover:shadow-md transition-shadow">
						<CardHeader className="pb-3">
							<div className="flex items-center justify-between">
								<CardTitle className="text-lg">{category.name}</CardTitle>
								<Badge variant="outline" className={`text-${category.color}-600 border-${category.color}-200`}>
									{category.count} items
								</Badge>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								<div className="flex justify-between items-center">
									<Text variant="body2" className="text-gray-600">Total Amount:</Text>
									<Text className="font-semibold text-lg">{category.amount}</Text>
								</div>
								<div className="flex justify-between items-center">
									<Text variant="body2" className="text-gray-600">Transactions:</Text>
									<Text className="font-semibold">{category.count}</Text>
								</div>
								<div className="flex justify-between items-center">
									<Text variant="body2" className="text-gray-600">Average:</Text>
									<Text className="font-semibold">
										${(parseFloat(category.amount.replace('$', '').replace(',', '')) / category.count).toFixed(2)}
									</Text>
								</div>
								<div className="flex gap-2 pt-2">
									<Button variant="outline" size="sm" className="flex-1">
										<Icon icon="solar:eye-bold-duotone" size={16} className="mr-1" />
										View
									</Button>
									<Button variant="outline" size="sm" className="flex-1">
										<Icon icon="solar:pen-bold-duotone" size={16} className="mr-1" />
										Edit
									</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>
		</div>
	);
}
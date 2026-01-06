import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function VendorsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Vendors</h1>
					<Text className="text-gray-600 mt-1">
						Manage vendor relationships and payments
					</Text>
				</div>
				<Button>
					<Icon icon="solar:buildings-add-bold-duotone" size={18} className="mr-2" />
					Add Vendor
				</Button>
			</div>

			{/* Vendor Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
						<Icon icon="solar:buildings-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">18</div>
						<Text variant="body2" className="text-green-600">
							Active vendors
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Spent</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$312,800</div>
						<Text variant="body2" className="text-red-600">
							This year
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">$8,450</div>
						<Text variant="body2" className="text-orange-600">
							To vendors
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Payment</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$17,378</div>
						<Text variant="body2" className="text-purple-600">
							Per vendor
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Vendors List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:buildings-bold-duotone" size={20} />
						Vendor List
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const totalPaid = Math.random() * 30000 + 5000;
							const pending = Math.random() * 2000 + 500;
							const lastPayment = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
							const isPreferred = Math.random() > 0.7;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:buildings-bold-duotone" size={20} className="text-green-600" />
										</div>
										<div>
											<Text className="font-semibold">Vendor {item}</Text>
											<Text variant="body2" className="text-gray-500">
												XYZ Supplies {item}
											</Text>
											<Text variant="body2" className="text-gray-500">
												Contact: vendor{item}@example.com
											</Text>
											<Text variant="body2" className="text-gray-500">
												Last Payment: {lastPayment.toLocaleDateString()}
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className="font-semibold">${totalPaid.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">
												Total Paid
											</Text>
											<Text variant="body2" className="text-orange-600">
												${pending.toFixed(0)} Pending
											</Text>
										</div>
										<Badge variant={isPreferred ? "default" : "secondary"}>
											{isPreferred ? "Preferred" : "Standard"}
										</Badge>
										<div className="flex gap-2">
											<Button variant="outline" size="sm">
												<Icon icon="solar:eye-bold-duotone" size={16} />
											</Button>
											<Button variant="outline" size="sm">
												<Icon icon="solar:pen-bold-duotone" size={16} />
											</Button>
										</div>
									</div>
								</div>
							);
						})}
					</div>
				</CardContent>
			</Card>

			{/* Vendor Categories */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:folder-bold-duotone" size={20} />
						Vendor Categories
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{[
							{ name: 'Office Supplies', count: 5, spent: 45000, color: 'blue' },
							{ name: 'Technology', count: 4, spent: 125000, color: 'green' },
							{ name: 'Marketing', count: 3, spent: 68000, color: 'purple' },
							{ name: 'Professional Services', count: 3, spent: 42000, color: 'orange' },
							{ name: 'Equipment', count: 2, spent: 25000, color: 'red' },
							{ name: 'Other', count: 1, spent: 7800, color: 'indigo' },
						].map((category, index) => (
							<div key={index} className="p-4 border rounded-lg">
								<div className="flex items-center justify-between mb-3">
									<Badge variant="outline" className={`text-${category.color}-600 border-${category.color}-200`}>
										{category.name}
									</Badge>
									<Text variant="body2" className="text-gray-500">{category.count} vendors</Text>
								</div>
								<div className="space-y-2">
									<div className="flex justify-between">
										<Text variant="body2" className="text-gray-600">Total Spent:</Text>
										<Text className="font-semibold text-red-600">${category.spent.toLocaleString()}</Text>
									</div>
									<div className="flex justify-between">
										<Text variant="body2" className="text-gray-600">Average:</Text>
										<Text className="font-semibold">
											${(category.spent / category.count).toFixed(0)}
										</Text>
									</div>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Vendor Performance */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-bold-duotone" size={20} />
						Vendor Performance
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Top Spending Vendors</Text>
							<div className="space-y-3">
								{[
									{ name: 'Tech Solutions Inc', spent: 85000, growth: 15.2 },
									{ name: 'Office Depot', spent: 72000, growth: 12.8 },
									{ name: 'Marketing Pro', spent: 68000, growth: 18.5 },
									{ name: 'Equipment Co', spent: 55000, growth: 8.9 },
								].map((vendor, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{vendor.name}</Text>
											<Text variant="body2" className="text-gray-500">
												${vendor.spent.toLocaleString()} spent
											</Text>
										</div>
										<Badge variant="default" className="bg-red-100 text-red-800">
											+{vendor.growth}%
										</Badge>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Payment Status</Text>
							<div className="space-y-3">
								{[
									{ status: 'Current', count: 12, amount: 0, color: 'green' },
									{ status: '30 Days Past Due', count: 4, amount: 3500, color: 'orange' },
									{ status: '60 Days Past Due', count: 2, amount: 4950, color: 'red' },
								].map((status, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{status.status}</Text>
											<Text variant="body2" className="text-gray-500">
												{status.count} vendors
											</Text>
										</div>
										<div className="text-right">
											<Badge variant={status.color === 'green' ? "default" : status.color === 'orange' ? "secondary" : "destructive"}>
												{status.amount > 0 ? `$${status.amount.toLocaleString()}` : 'Current'}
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

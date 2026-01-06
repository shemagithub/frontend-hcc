import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function ClientsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Clients</h1>
					<Text className="text-gray-600 mt-1">
						Manage client relationships and billing
					</Text>
				</div>
				<Button>
					<Icon icon="solar:user-plus-bold-duotone" size={18} className="mr-2" />
					Add Client
				</Button>
			</div>

			{/* Client Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Clients</CardTitle>
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">24</div>
						<Text variant="body2" className="text-green-600">
							Active clients
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$485,200</div>
						<Text variant="body2" className="text-green-600">
							This year
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Outstanding</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">$15,780</div>
						<Text variant="body2" className="text-orange-600">
							Pending payments
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Value</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$20,217</div>
						<Text variant="body2" className="text-purple-600">
							Per client
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Clients List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} />
						Client List
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const totalBilled = Math.random() * 50000 + 10000;
							const outstanding = Math.random() * 5000 + 500;
							const lastPayment = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
							const isActive = Math.random() > 0.2;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:user-bold-duotone" size={20} className="text-blue-600" />
										</div>
										<div>
											<Text className="font-semibold">Client {item}</Text>
											<Text variant="body2" className="text-gray-500">
												ABC Corporation {item}
											</Text>
											<Text variant="body2" className="text-gray-500">
												Contact: client{item}@example.com
											</Text>
											<Text variant="body2" className="text-gray-500">
												Last Payment: {lastPayment.toLocaleDateString()}
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className="font-semibold">${totalBilled.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">
												Total Billed
											</Text>
											<Text variant="body2" className="text-orange-600">
												${outstanding.toFixed(0)} Outstanding
											</Text>
										</div>
										<Badge variant={isActive ? "default" : "secondary"}>
											{isActive ? "Active" : "Inactive"}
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

			{/* Client Categories */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:folder-bold-duotone" size={20} />
						Client Categories
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{[
							{ name: 'Enterprise', count: 8, revenue: 285000, color: 'blue' },
							{ name: 'Mid-Market', count: 12, revenue: 156000, color: 'green' },
							{ name: 'Small Business', count: 4, revenue: 44200, color: 'purple' },
						].map((category, index) => (
							<div key={index} className="p-4 border rounded-lg">
								<div className="flex items-center justify-between mb-3">
									<Badge variant="outline" className={`text-${category.color}-600 border-${category.color}-200`}>
										{category.name}
									</Badge>
									<Text variant="body2" className="text-gray-500">{category.count} clients</Text>
								</div>
								<div className="space-y-2">
									<div className="flex justify-between">
										<Text variant="body2" className="text-gray-600">Total Revenue:</Text>
										<Text className="font-semibold text-green-600">${category.revenue.toLocaleString()}</Text>
									</div>
									<div className="flex justify-between">
										<Text variant="body2" className="text-gray-600">Average:</Text>
										<Text className="font-semibold">
											${(category.revenue / category.count).toFixed(0)}
										</Text>
									</div>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Client Performance */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-bold-duotone" size={20} />
						Client Performance
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Top Revenue Clients</Text>
							<div className="space-y-3">
								{[
									{ name: 'ABC Corporation', revenue: 85000, growth: 15.2 },
									{ name: 'XYZ Ltd', revenue: 72000, growth: 12.8 },
									{ name: 'Tech Solutions', revenue: 68000, growth: 18.5 },
									{ name: 'Global Inc', revenue: 55000, growth: 8.9 },
								].map((client, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{client.name}</Text>
											<Text variant="body2" className="text-gray-500">
												${client.revenue.toLocaleString()} revenue
											</Text>
										</div>
										<Badge variant="default" className="bg-green-100 text-green-800">
											+{client.growth}%
										</Badge>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Payment Status</Text>
							<div className="space-y-3">
								{[
									{ status: 'Current', count: 18, amount: 0, color: 'green' },
									{ status: '30 Days Past Due', count: 4, amount: 8500, color: 'orange' },
									{ status: '60 Days Past Due', count: 2, amount: 7280, color: 'red' },
								].map((status, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{status.status}</Text>
											<Text variant="body2" className="text-gray-500">
												{status.count} clients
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

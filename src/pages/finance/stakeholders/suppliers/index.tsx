import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function SuppliersPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Suppliers</h1>
					<Text className="text-gray-600 mt-1">
						Manage supplier relationships and procurement
					</Text>
				</div>
				<Button>
					<Icon icon="solar:buildings-add-bold-duotone" size={18} className="mr-2" />
					Add Supplier
				</Button>
			</div>

			{/* Supplier Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Suppliers</CardTitle>
						<Icon icon="solar:buildings-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">15</div>
						<Text variant="body2" className="text-green-600">
							Active suppliers
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Spent</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$245,600</div>
						<Text variant="body2" className="text-red-600">
							This year
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">$12,800</div>
						<Text variant="body2" className="text-orange-600">
							In progress
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Order</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$16,373</div>
						<Text variant="body2" className="text-purple-600">
							Per supplier
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Suppliers List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:buildings-bold-duotone" size={20} />
						Supplier List
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const totalSpent = Math.random() * 25000 + 5000;
							const pending = Math.random() * 2000 + 500;
							const lastOrder = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
							const isPreferred = Math.random() > 0.6;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:buildings-bold-duotone" size={20} className="text-green-600" />
										</div>
										<div>
											<Text className="font-semibold">Supplier {item}</Text>
											<Text variant="body2" className="text-gray-500">
												ABC Supplies {item}
											</Text>
											<Text variant="body2" className="text-gray-500">
												Contact: supplier{item}@example.com
											</Text>
											<Text variant="body2" className="text-gray-500">
												Last Order: {lastOrder.toLocaleDateString()}
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className="font-semibold">${totalSpent.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">
												Total Spent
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
		</div>
	);
}

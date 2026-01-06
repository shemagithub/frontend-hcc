import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function StakeholdersPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Clients & Vendors</h1>
					<Text className="text-gray-600 mt-1">
						Manage client billing and supplier payments
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input placeholder="Search stakeholders..." className="w-64" />
					<Button>
						<Icon icon="solar:user-plus-bold-duotone" size={18} className="mr-2" />
						Add Stakeholder
					</Button>
				</div>
			</div>

			{/* Stakeholder Summary */}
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
						<CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
						<Icon icon="solar:buildings-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">18</div>
						<Text variant="body2" className="text-green-600">
							Active suppliers
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Outstanding Invoices</CardTitle>
						<Icon icon="solar:document-text-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">$15,780</div>
						<Text variant="body2" className="text-orange-600">
							From clients
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$8,450</div>
						<Text variant="body2" className="text-red-600">
							To vendors
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Clients Section */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} />
						Clients
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => (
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
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold">${(Math.random() * 10000 + 1000).toFixed(0)}</Text>
										<Text variant="body2" className="text-gray-500">
											Outstanding
										</Text>
									</div>
									<Badge variant="outline" className="text-blue-600 border-blue-200">
										Active
									</Badge>
									<Button variant="outline" size="sm">
										<Icon icon="solar:eye-bold-duotone" size={16} />
									</Button>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Vendors Section */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:buildings-bold-duotone" size={20} />
						Vendors & Suppliers
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => (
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
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold text-red-600">${(Math.random() * 5000 + 500).toFixed(0)}</Text>
										<Text variant="body2" className="text-gray-500">
											Pending Payment
										</Text>
									</div>
									<Badge variant="outline" className="text-green-600 border-green-200">
										Active
									</Badge>
									<Button variant="outline" size="sm">
										<Icon icon="solar:eye-bold-duotone" size={16} />
									</Button>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
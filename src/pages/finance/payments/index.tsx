import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function PaymentsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Payment History</h1>
					<Text className="text-gray-600 mt-1">
						View all payment transactions and history
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input placeholder="Search payments..." className="w-64" />
					<Button>
						<Icon icon="solar:card-add-bold-duotone" size={18} className="mr-2" />
						Record Payment
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Payments</CardTitle>
						<Icon icon="solar:card-2-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">156</div>
						<Text variant="body2" className="text-green-600">
							+12% from last month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Amount Received</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$89,450</div>
						<Text variant="body2" className="text-green-600">
							+8.5% from last month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
						<Icon icon="solar:shield-check-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">3</div>
						<Text variant="body2" className="text-orange-600">
							Awaiting approval
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Payment</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$573</div>
						<Text variant="body2" className="text-purple-600">
							Per transaction
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Recent Payments */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:history-bold-duotone" size={20} />
						Recent Payments
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => (
							<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:card-2-bold-duotone" size={20} className="text-green-600" />
									</div>
									<div>
										<Text className="font-semibold">Payment #{item.toString().padStart(4, '0')}</Text>
										<Text variant="body2" className="text-gray-500">Invoice #INV-2024-{item.toString().padStart(3, '0')}</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold">${(Math.random() * 5000 + 1000).toFixed(2)}</Text>
										<Text variant="body2" className="text-gray-500">
											{new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
										</Text>
									</div>
									<Badge variant="default" className="bg-green-100 text-green-800">
										Verified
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
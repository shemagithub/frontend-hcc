import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function PaymentVerificationPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Payment Verification</h1>
					<Text className="text-gray-600 mt-1">
						Verify and approve pending payments
					</Text>
				</div>
				<Button variant="outline">
					<Icon icon="solar:check-circle-bold-duotone" size={18} className="mr-2" />
					Approve All
				</Button>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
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
						<CardTitle className="text-sm font-medium">Verified Today</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">12</div>
						<Text variant="body2" className="text-green-600">
							Payments verified
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Amount</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$8,450</div>
						<Text variant="body2" className="text-blue-600">
							Pending verification
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Pending Payments */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:shield-check-bold-duotone" size={20} />
						Pending Verification
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3].map((item) => (
							<div key={item} className="flex items-center justify-between p-4 border rounded-lg bg-orange-50">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
									</div>
									<div>
										<Text className="font-semibold">Payment #{item.toString().padStart(4, '0')}</Text>
										<Text variant="body2" className="text-gray-500">Invoice #INV-2024-{item.toString().padStart(3, '0')}</Text>
										<Text variant="body2" className="text-gray-500">
											Method: Bank Transfer • Ref: TXN{item.toString().padStart(6, '0')}
										</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold">${(Math.random() * 5000 + 1000).toFixed(2)}</Text>
										<Text variant="body2" className="text-gray-500">
											Received: {new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
										</Text>
									</div>
									<Badge variant="secondary" className="bg-orange-100 text-orange-800">
										Pending
									</Badge>
									<div className="flex gap-2">
										<Button variant="outline" size="sm">
											<Icon icon="solar:eye-bold-duotone" size={16} />
										</Button>
										<Button size="sm" className="bg-green-600 hover:bg-green-700">
											<Icon icon="solar:check-circle-bold-duotone" size={16} className="mr-1" />
											Approve
										</Button>
										<Button variant="destructive" size="sm">
											<Icon icon="solar:close-circle-bold-duotone" size={16} className="mr-1" />
											Reject
										</Button>
									</div>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Recently Verified */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:check-circle-bold-duotone" size={20} />
						Recently Verified
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3].map((item) => (
							<div key={item} className="flex items-center justify-between p-4 border rounded-lg bg-green-50">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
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
											Verified: {new Date(Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000).toLocaleDateString()}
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
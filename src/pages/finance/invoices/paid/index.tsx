import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function PaidInvoicesPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Paid Invoices</h1>
					<Text className="text-gray-600 mt-1">
						View all paid invoices and payment details
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input placeholder="Search paid invoices..." className="w-64" />
					<Button variant="outline">
						<Icon icon="solar:export-bold-duotone" size={18} className="mr-2" />
						Export
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Paid</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">128</div>
						<Text variant="body2" className="text-green-600">
							Invoices paid this month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Amount</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$89,450</div>
						<Text variant="body2" className="text-blue-600">
							Amount received this month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Payment</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$698</div>
						<Text variant="body2" className="text-purple-600">
							Average per invoice
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Paid Invoices Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:check-circle-bold-duotone" size={20} />
						Paid Invoices
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => (
							<div key={item} className="flex items-center justify-between p-4 border rounded-lg bg-green-50">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
									</div>
									<div>
										<Text className="font-semibold">Invoice #INV-2024-{item.toString().padStart(3, '0')}</Text>
										<Text variant="body2" className="text-gray-500">Client Name {item}</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold">${(Math.random() * 5000 + 1000).toFixed(2)}</Text>
										<Text variant="body2" className="text-gray-500">
											Paid: {new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
										</Text>
									</div>
									<Badge variant="default" className="bg-green-100 text-green-800">
										<Icon icon="solar:check-circle-bold-duotone" size={12} className="mr-1" />
										Paid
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
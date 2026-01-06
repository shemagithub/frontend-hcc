import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function UnpaidInvoicesPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Unpaid Invoices</h1>
					<Text className="text-gray-600 mt-1">
						Track pending and overdue invoices
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input placeholder="Search unpaid invoices..." className="w-64" />
					<Button variant="outline">
						<Icon icon="solar:send-bold-duotone" size={18} className="mr-2" />
						Send Reminders
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">18</div>
						<Text variant="body2" className="text-orange-600">
							Awaiting payment
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Overdue Invoices</CardTitle>
						<Icon icon="solar:exclamation-circle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">5</div>
						<Text variant="body2" className="text-red-600">
							Past due date
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$15,780</div>
						<Text variant="body2" className="text-purple-600">
							Amount pending
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Unpaid Invoices Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:clock-circle-bold-duotone" size={20} />
						Unpaid Invoices
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const isOverdue = item % 3 === 0;
							return (
								<div key={item} className={`flex items-center justify-between p-4 border rounded-lg ${isOverdue ? 'bg-red-50' : 'bg-orange-50'}`}>
									<div className="flex items-center gap-4">
										<div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isOverdue ? 'bg-red-100' : 'bg-orange-100'}`}>
											<Icon icon={isOverdue ? "solar:exclamation-circle-bold-duotone" : "solar:clock-circle-bold-duotone"} size={20} className={isOverdue ? "text-red-600" : "text-orange-600"} />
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
												Due: {new Date(Date.now() + (isOverdue ? -Math.random() * 10 : Math.random() * 30) * 24 * 60 * 60 * 1000).toLocaleDateString()}
											</Text>
										</div>
										<Badge variant={isOverdue ? "destructive" : "secondary"}>
											{isOverdue ? "Overdue" : "Pending"}
										</Badge>
										<div className="flex gap-2">
											<Button variant="outline" size="sm">
												<Icon icon="solar:send-bold-duotone" size={16} />
											</Button>
											<Button variant="outline" size="sm">
												<Icon icon="solar:eye-bold-duotone" size={16} />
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
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function InvoicesPage() {
	const navigate = useNavigate();
	
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Invoices</h1>
					<Text className="text-gray-600 mt-1">
						Manage all your invoices and billing
					</Text>
				</div>
				<Button onClick={() => navigate("/finance/invoices/create")}>
					<Icon icon="solar:document-add-bold-duotone" size={18} className="mr-2" />
					Create Invoice
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
						<Icon icon="solar:document-bold-duotone" size={20} className="text-blue-600" />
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
						<CardTitle className="text-sm font-medium">Paid Invoices</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">128</div>
						<Text variant="body2" className="text-green-600">
							82% paid rate
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">23</div>
						<Text variant="body2" className="text-orange-600">
							5 overdue
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Amount</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">$89,450</div>
						<Text variant="body2" className="text-green-600">
							+8.5% from last month
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Recent Invoices */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:document-text-bold-duotone" size={20} />
						Recent Invoices
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{/* Sample Invoice Items */}
						{[1, 2, 3, 4, 5].map((item) => (
							<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:document-bold-duotone" size={20} className="text-blue-600" />
									</div>
									<div>
										<Text className="font-semibold">Invoice #INV-2024-{item.toString().padStart(3, '0')}</Text>
										<Text variant="body2" className="text-gray-500">Client Name {item}</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold">${(Math.random() * 5000 + 1000).toFixed(2)}</Text>
										<Text variant="body2" className="text-gray-500">Due: {new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</Text>
									</div>
									<Badge variant={item % 3 === 0 ? "destructive" : item % 3 === 1 ? "default" : "secondary"}>
										{item % 3 === 0 ? "Overdue" : item % 3 === 1 ? "Paid" : "Pending"}
									</Badge>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
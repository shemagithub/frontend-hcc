import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function TaxesPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Payroll Taxes</h1>
					<Text className="text-gray-600 mt-1">
						Manage tax calculations and compliance
					</Text>
				</div>
				<Button>
					<Icon icon="solar:receipt-bold-duotone" size={18} className="mr-2" />
					Calculate Taxes
				</Button>
			</div>

			{/* Tax Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Taxes</CardTitle>
						<Icon icon="solar:receipt-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$5,200</div>
						<Text variant="body2" className="text-red-600">
							This month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Federal Tax</CardTitle>
						<Icon icon="solar:flag-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$3,200</div>
						<Text variant="body2" className="text-blue-600">
							Federal income tax
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">State Tax</CardTitle>
						<Icon icon="solar:buildings-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$1,200</div>
						<Text variant="body2" className="text-green-600">
							State income tax
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Social Security</CardTitle>
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$800</div>
						<Text variant="body2" className="text-purple-600">
							SS & Medicare
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Tax Breakdown */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:receipt-bold-duotone" size={20} />
						Tax Breakdown
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[
							{ name: 'Federal Income Tax', amount: 3200, percentage: 7.1, status: 'paid' },
							{ name: 'State Income Tax', amount: 1200, percentage: 2.7, status: 'paid' },
							{ name: 'Social Security (6.2%)', amount: 1800, percentage: 4.0, status: 'paid' },
							{ name: 'Medicare (1.45%)', amount: 300, percentage: 0.7, status: 'paid' },
							{ name: 'Additional Medicare (0.9%)', amount: 150, percentage: 0.3, status: 'paid' },
							{ name: 'Unemployment Tax (FUTA)', amount: 200, percentage: 0.4, status: 'pending' },
							{ name: 'State Unemployment (SUTA)', amount: 450, percentage: 1.0, status: 'pending' },
						].map((tax, index) => (
							<div key={index} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:receipt-bold-duotone" size={20} className="text-red-600" />
									</div>
									<div>
										<Text className="font-semibold">{tax.name}</Text>
										<Text variant="body2" className="text-gray-500">
											{tax.percentage}% of gross payroll
										</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold text-red-600">${tax.amount.toLocaleString()}</Text>
										<Text variant="body2" className="text-gray-500">
											Monthly amount
										</Text>
									</div>
									<Badge variant={tax.status === 'paid' ? "default" : "secondary"}>
										{tax.status === 'paid' ? "Paid" : "Pending"}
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

			{/* Tax Compliance */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:shield-check-bold-duotone" size={20} />
						Tax Compliance
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Filing Status</Text>
							<div className="space-y-3">
								{[
									{ form: 'Form 941 (Quarterly)', status: 'filed', due: '2024-04-30', color: 'green' },
									{ form: 'Form 940 (Annual)', status: 'filed', due: '2024-01-31', color: 'green' },
									{ form: 'State Tax Return', status: 'pending', due: '2024-05-15', color: 'orange' },
									{ form: 'W-2 Forms', status: 'filed', due: '2024-01-31', color: 'green' },
								].map((filing, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{filing.form}</Text>
											<Text variant="body2" className="text-gray-500">
												Due: {new Date(filing.due).toLocaleDateString()}
											</Text>
										</div>
										<Badge variant={filing.color === 'green' ? "default" : "secondary"}>
											{filing.status}
										</Badge>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Tax Year Summary</Text>
							<div className="space-y-3">
								{[
									{ year: '2024', total: 52000, paid: 15600, remaining: 36400 },
									{ year: '2023', total: 48500, paid: 48500, remaining: 0 },
									{ year: '2022', total: 42000, paid: 42000, remaining: 0 },
								].map((year, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{year.year}</Text>
											<Text variant="body2" className="text-gray-500">
												Total: ${year.total.toLocaleString()}
											</Text>
										</div>
										<div className="text-right">
											<Text className="font-semibold text-green-600">${year.paid.toLocaleString()}</Text>
											<Text variant="body2" className="text-gray-500">
												Paid
											</Text>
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

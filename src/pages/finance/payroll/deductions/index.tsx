import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function DeductionsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Payroll Deductions</h1>
					<Text className="text-gray-600 mt-1">
						Manage salary deductions and benefits
					</Text>
				</div>
				<Button>
					<Icon icon="solar:minus-circle-bold-duotone" size={18} className="mr-2" />
					Add Deduction
				</Button>
			</div>

			{/* Deduction Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Deductions</CardTitle>
						<Icon icon="solar:minus-circle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$8,450</div>
						<Text variant="body2" className="text-red-600">
							This month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Tax Deductions</CardTitle>
						<Icon icon="solar:receipt-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$5,200</div>
						<Text variant="body2" className="text-blue-600">
							Income tax
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Benefits</CardTitle>
						<Icon icon="solar:heart-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$2,100</div>
						<Text variant="body2" className="text-green-600">
							Health insurance
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Other</CardTitle>
						<Icon icon="solar:settings-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$1,150</div>
						<Text variant="body2" className="text-purple-600">
							Miscellaneous
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Deductions List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:minus-circle-bold-duotone" size={20} />
						Current Deductions
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[
							{ name: 'Federal Income Tax', amount: 3200, type: 'tax', percentage: 7.1 },
							{ name: 'State Income Tax', amount: 2000, type: 'tax', percentage: 4.4 },
							{ name: 'Social Security', amount: 1800, type: 'social', percentage: 4.0 },
							{ name: 'Medicare', amount: 300, type: 'social', percentage: 0.7 },
							{ name: 'Health Insurance', amount: 2100, type: 'benefit', percentage: 4.6 },
							{ name: 'Dental Insurance', amount: 450, type: 'benefit', percentage: 1.0 },
							{ name: '401(k) Contribution', amount: 1200, type: 'retirement', percentage: 2.7 },
							{ name: 'Life Insurance', amount: 200, type: 'benefit', percentage: 0.4 },
						].map((deduction, index) => (
							<div key={index} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
										deduction.type === 'tax' ? 'bg-red-100' :
										deduction.type === 'social' ? 'bg-blue-100' :
										deduction.type === 'benefit' ? 'bg-green-100' : 'bg-purple-100'
									}`}>
										<Icon 
											icon={
												deduction.type === 'tax' ? "solar:receipt-bold-duotone" :
												deduction.type === 'social' ? "solar:users-group-rounded-bold-duotone" :
												deduction.type === 'benefit' ? "solar:heart-bold-duotone" : "solar:wallet-bold-duotone"
											} 
											size={20} 
											className={
												deduction.type === 'tax' ? "text-red-600" :
												deduction.type === 'social' ? "text-blue-600" :
												deduction.type === 'benefit' ? "text-green-600" : "text-purple-600"
											} 
										/>
									</div>
									<div>
										<Text className="font-semibold">{deduction.name}</Text>
										<Text variant="body2" className="text-gray-500">
											{deduction.percentage}% of gross salary
										</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold text-red-600">${deduction.amount.toLocaleString()}</Text>
										<Text variant="body2" className="text-gray-500">
											Monthly deduction
										</Text>
									</div>
									<Badge variant="outline" className="text-red-600 border-red-200">
										{deduction.type}
									</Badge>
									<Button variant="outline" size="sm">
										<Icon icon="solar:pen-bold-duotone" size={16} />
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

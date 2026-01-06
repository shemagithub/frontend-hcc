import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function StaffPayrollPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Staff Payroll</h1>
					<Text className="text-gray-600 mt-1">
						Manage salary payments, deductions, and bonuses
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input placeholder="Search staff..." className="w-64" />
					<Button>
						<Icon icon="solar:wallet-money-bold-duotone" size={18} className="mr-2" />
						Process Payroll
					</Button>
				</div>
			</div>

			{/* Payroll Summary */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Staff</CardTitle>
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">24</div>
						<Text variant="body2" className="text-green-600">
							Active employees
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Monthly Payroll</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$45,200</div>
						<Text variant="body2" className="text-green-600">
							Total salaries
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Deductions</CardTitle>
						<Icon icon="solar:minus-circle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$8,450</div>
						<Text variant="body2" className="text-red-600">
							Taxes & benefits
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Net Pay</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$36,750</div>
						<Text variant="body2" className="text-purple-600">
							After deductions
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Staff Payroll List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} />
						Staff Payroll
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const baseSalary = Math.random() * 5000 + 2000;
							const bonus = Math.random() * 1000;
							const deductions = baseSalary * 0.15; // 15% for taxes and benefits
							const netPay = baseSalary + bonus - deductions;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:user-bold-duotone" size={20} className="text-blue-600" />
										</div>
										<div>
											<Text className="font-semibold">Staff Member {item}</Text>
											<Text variant="body2" className="text-gray-500">
												Department: Finance • Role: {item % 2 === 0 ? 'Manager' : 'Analyst'}
											</Text>
											<Text variant="body2" className="text-gray-500">
												Base: ${baseSalary.toFixed(0)} • Bonus: ${bonus.toFixed(0)}
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className="font-semibold text-green-600">${netPay.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">
												Net Pay
											</Text>
											<Text variant="body2" className="text-red-600">
												Deductions: ${deductions.toFixed(0)}
											</Text>
										</div>
										<Badge variant="default" className="bg-green-100 text-green-800">
											Paid
										</Badge>
										<Button variant="outline" size="sm">
											<Icon icon="solar:eye-bold-duotone" size={16} />
										</Button>
									</div>
								</div>
							);
						})}
					</div>
				</CardContent>
			</Card>

			{/* Payroll Summary */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:chart-bold-duotone" size={20} />
						Payroll Summary
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="space-y-3">
							<Text className="font-semibold">Salary Breakdown</Text>
							<div className="space-y-2">
								<div className="flex justify-between">
									<Text variant="body2">Base Salaries:</Text>
									<Text variant="body2" className="font-semibold">$45,200</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Bonuses:</Text>
									<Text variant="body2" className="font-semibold">$3,200</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Overtime:</Text>
									<Text variant="body2" className="font-semibold">$1,800</Text>
								</div>
							</div>
						</div>
						
						<div className="space-y-3">
							<Text className="font-semibold">Deductions</Text>
							<div className="space-y-2">
								<div className="flex justify-between">
									<Text variant="body2">Income Tax:</Text>
									<Text variant="body2" className="font-semibold">$5,200</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Social Security:</Text>
									<Text variant="body2" className="font-semibold">$2,100</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Health Insurance:</Text>
									<Text variant="body2" className="font-semibold">$1,150</Text>
								</div>
							</div>
						</div>
						
						<div className="space-y-3">
							<Text className="font-semibold">Net Payments</Text>
							<div className="space-y-2">
								<div className="flex justify-between">
									<Text variant="body2">Total Gross:</Text>
									<Text variant="body2" className="font-semibold">$50,200</Text>
								</div>
								<div className="flex justify-between">
									<Text variant="body2">Total Deductions:</Text>
									<Text variant="body2" className="font-semibold text-red-600">$8,450</Text>
								</div>
								<div className="flex justify-between border-t pt-2">
									<Text className="font-bold">Net Pay:</Text>
									<Text className="font-bold text-green-600">$41,750</Text>
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
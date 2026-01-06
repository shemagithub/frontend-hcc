import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function SalariesPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Staff Salaries</h1>
					<Text className="text-gray-600 mt-1">
						Manage staff salary payments and adjustments
					</Text>
				</div>
				<Button>
					<Icon icon="solar:wallet-money-bold-duotone" size={18} className="mr-2" />
					Process Salaries
				</Button>
			</div>

			{/* Salary Stats */}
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
						<CardTitle className="text-sm font-medium">Average Salary</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$1,883</div>
						<Text variant="body2" className="text-purple-600">
							Per employee
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">3</div>
						<Text variant="body2" className="text-orange-600">
							Approvals needed
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Salary List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} />
						Staff Salaries
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const baseSalary = Math.random() * 4000 + 2000;
							const bonus = Math.random() * 1000;
							const total = baseSalary + bonus;
							const status = Math.random() > 0.8 ? 'pending' : 'paid';
							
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
											<Text className="font-semibold text-green-600">${total.toFixed(0)}</Text>
											<Text variant="body2" className="text-gray-500">
												Total Salary
											</Text>
										</div>
										<Badge variant={status === 'paid' ? "default" : "secondary"}>
											{status === 'paid' ? "Paid" : "Pending"}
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
		</div>
	);
}

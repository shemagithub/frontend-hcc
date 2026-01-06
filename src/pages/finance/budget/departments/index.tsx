import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Progress } from "@/ui/progress";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { toast } from "sonner";

export default function BudgetDepartmentsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Department Budgets</h1>
					<Text className="text-gray-600 mt-1">
						Manage budgets by department
					</Text>
				</div>
				<Button onClick={() => toast.info("Create Department Budget feature coming soon. Department budgets are managed through the department settings.")}>
					<Icon icon="solar:buildings-add-bold-duotone" size={18} className="mr-2" />
					Create Department Budget
				</Button>
			</div>

			{/* Department Budget Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Departments</CardTitle>
						<Icon icon="solar:buildings-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">8</div>
						<Text variant="body2" className="text-green-600">
							Active departments
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Budget</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$180,000</div>
						<Text variant="body2" className="text-green-600">
							Allocated
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Spent</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$65,420</div>
						<Text variant="body2" className="text-red-600">
							36.3% utilized
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Over Budget</CardTitle>
						<Icon icon="solar:exclamation-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">1</div>
						<Text variant="body2" className="text-orange-600">
							Department
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Department Budgets List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:buildings-bold-duotone" size={20} />
						Department Budgets
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[
							{ name: 'Engineering', budget: 45000, spent: 18200, color: 'blue' },
							{ name: 'Marketing', budget: 25000, spent: 15200, color: 'green' },
							{ name: 'Sales', budget: 30000, spent: 12800, color: 'purple' },
							{ name: 'HR', budget: 20000, spent: 8900, color: 'orange' },
							{ name: 'Finance', budget: 15000, spent: 6200, color: 'red' },
							{ name: 'Operations', budget: 35000, spent: 4120, color: 'indigo' },
						].map((dept, index) => {
							const progress = (dept.spent / dept.budget) * 100;
							const isOverBudget = progress > 100;
							
							return (
								<div key={index} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className={`w-10 h-10 bg-${dept.color}-100 rounded-lg flex items-center justify-center`}>
											<Icon icon="solar:buildings-bold-duotone" size={20} className={`text-${dept.color}-600`} />
										</div>
										<div>
											<Text className="font-semibold">{dept.name}</Text>
											<Text variant="body2" className="text-gray-500">
												Budget: ${dept.budget.toLocaleString()} • Spent: ${dept.spent.toLocaleString()}
											</Text>
											<div className="w-48 mt-2">
												<Progress value={Math.min(progress, 100)} className="h-2" />
											</div>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className={`font-semibold ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
												${(dept.budget - dept.spent).toLocaleString()}
											</Text>
											<Text variant="body2" className="text-gray-500">
												{isOverBudget ? 'Over Budget' : 'Remaining'}
											</Text>
										</div>
										<Badge variant={isOverBudget ? "destructive" : progress > 80 ? "secondary" : "default"}>
											{progress.toFixed(1)}%
										</Badge>
										<Button 
											variant="outline" 
											size="sm"
											title="View Department Budget Details"
											onClick={() => toast.info("Department budget details view coming soon. This will show detailed budget breakdown for the department.")}
										>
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

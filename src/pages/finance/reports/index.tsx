import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function FinancialReportsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Financial Reports</h1>
					<Text className="text-gray-600 mt-1">
						Generate and view financial reports
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Select>
						<SelectTrigger className="w-48">
							<SelectValue placeholder="Select period" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="monthly">Monthly</SelectItem>
							<SelectItem value="quarterly">Quarterly</SelectItem>
							<SelectItem value="yearly">Yearly</SelectItem>
							<SelectItem value="custom">Custom Range</SelectItem>
						</SelectContent>
					</Select>
					<Button>
						<Icon icon="solar:download-bold-duotone" size={18} className="mr-2" />
						Export Report
					</Button>
				</div>
			</div>

			{/* Report Summary */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
						<Icon icon="solar:trend-up-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$125,450</div>
						<Text variant="body2" className="text-green-600">
							+12.5% from last month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
						<Icon icon="solar:trend-down-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">$89,210</div>
						<Text variant="body2" className="text-red-600">
							+8.2% from last month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Net Profit</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">$36,240</div>
						<Text variant="body2" className="text-blue-600">
							+18.7% from last month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">28.9%</div>
						<Text variant="body2" className="text-purple-600">
							+2.1% from last month
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Report Types */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				<Card className="hover:shadow-md transition-shadow cursor-pointer">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:calendar-bold-duotone" size={20} className="text-blue-600" />
							Monthly Report
						</CardTitle>
					</CardHeader>
					<CardContent>
						<Text variant="body2" className="text-gray-600 mb-4">
							Generate comprehensive monthly financial reports including revenue, expenses, and profit analysis.
						</Text>
						<Button className="w-full">
							<Icon icon="solar:file-text-bold-duotone" size={16} className="mr-2" />
							Generate Report
						</Button>
					</CardContent>
				</Card>

				<Card className="hover:shadow-md transition-shadow cursor-pointer">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:chart-2-bold-duotone" size={20} className="text-green-600" />
							Quarterly Report
						</CardTitle>
					</CardHeader>
					<CardContent>
						<Text variant="body2" className="text-gray-600 mb-4">
							Quarterly financial analysis with trends, comparisons, and performance metrics.
						</Text>
						<Button className="w-full">
							<Icon icon="solar:file-text-bold-duotone" size={16} className="mr-2" />
							Generate Report
						</Button>
					</CardContent>
				</Card>

				<Card className="hover:shadow-md transition-shadow cursor-pointer">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:chart-square-bold-duotone" size={20} className="text-purple-600" />
							Yearly Report
						</CardTitle>
					</CardHeader>
					<CardContent>
						<Text variant="body2" className="text-gray-600 mb-4">
							Annual financial summary with year-over-year comparisons and growth analysis.
						</Text>
						<Button className="w-full">
							<Icon icon="solar:file-text-bold-duotone" size={16} className="mr-2" />
							Generate Report
						</Button>
					</CardContent>
				</Card>

				<Card className="hover:shadow-md transition-shadow cursor-pointer">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-orange-600" />
							Cash Flow Report
						</CardTitle>
					</CardHeader>
					<CardContent>
						<Text variant="body2" className="text-gray-600 mb-4">
							Track cash inflows and outflows to monitor liquidity and financial health.
						</Text>
						<Button className="w-full">
							<Icon icon="solar:file-text-bold-duotone" size={16} className="mr-2" />
							Generate Report
						</Button>
					</CardContent>
				</Card>

				<Card className="hover:shadow-md transition-shadow cursor-pointer">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:receipt-bold-duotone" size={20} className="text-red-600" />
							Expense Report
						</CardTitle>
					</CardHeader>
					<CardContent>
						<Text variant="body2" className="text-gray-600 mb-4">
							Detailed expense analysis by category, department, and time period.
						</Text>
						<Button className="w-full">
							<Icon icon="solar:file-text-bold-duotone" size={16} className="mr-2" />
							Generate Report
						</Button>
					</CardContent>
				</Card>

				<Card className="hover:shadow-md transition-shadow cursor-pointer">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:chart-bold-duotone" size={20} className="text-indigo-600" />
							Custom Report
						</CardTitle>
					</CardHeader>
					<CardContent>
						<Text variant="body2" className="text-gray-600 mb-4">
							Create custom reports with specific date ranges and metrics.
						</Text>
						<Button className="w-full">
							<Icon icon="solar:file-text-bold-duotone" size={16} className="mr-2" />
							Generate Report
						</Button>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
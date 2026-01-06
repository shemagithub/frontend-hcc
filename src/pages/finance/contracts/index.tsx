import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function ContractManagementPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Contract Management</h1>
					<Text className="text-gray-600 mt-1">
						View contracts and payment schedules
					</Text>
				</div>
				<Button>
					<Icon icon="solar:document-add-bold-duotone" size={18} className="mr-2" />
					New Contract
				</Button>
			</div>

			{/* Contract Summary */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Contracts</CardTitle>
						<Icon icon="solar:document-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">8</div>
						<Text variant="body2" className="text-green-600">
							In progress
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Value</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">$450,000</div>
						<Text variant="body2" className="text-green-600">
							Contract value
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Due Soon</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">3</div>
						<Text variant="body2" className="text-orange-600">
							Next 30 days
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Renewals</CardTitle>
						<Icon icon="solar:refresh-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">2</div>
						<Text variant="body2" className="text-purple-600">
							This quarter
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Contracts List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:document-bold-duotone" size={20} />
						Active Contracts
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const value = Math.random() * 100000 + 20000;
							const daysLeft = Math.floor(Math.random() * 90) + 1;
							const isDueSoon = daysLeft <= 30;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
											<Icon icon="solar:document-bold-duotone" size={20} className="text-blue-600" />
										</div>
										<div>
											<Text className="font-semibold">Contract #{item.toString().padStart(3, '0')}</Text>
											<Text variant="body2" className="text-gray-500">
												Client: ABC Corporation {item}
											</Text>
											<Text variant="body2" className="text-gray-500">
												Value: ${value.toFixed(0)} • Duration: 12 months
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className={`font-semibold ${isDueSoon ? 'text-orange-600' : 'text-gray-900'}`}>
												{daysLeft} days left
											</Text>
											<Text variant="body2" className="text-gray-500">
												Next payment: ${(value / 12).toFixed(0)}
											</Text>
										</div>
										<Badge variant={isDueSoon ? "secondary" : "default"}>
											{isDueSoon ? "Due Soon" : "Active"}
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
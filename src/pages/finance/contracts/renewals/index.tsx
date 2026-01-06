import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function ContractRenewalsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Contract Renewals</h1>
					<Text className="text-gray-600 mt-1">
						Manage contract renewals and expiration alerts
					</Text>
				</div>
				<Button>
					<Icon icon="solar:refresh-bold-duotone" size={18} className="mr-2" />
					Renew Contract
				</Button>
			</div>

			{/* Renewal Overview */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
						<Icon icon="solar:exclamation-circle-bold-duotone" size={20} className="text-orange-600" />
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
						<CardTitle className="text-sm font-medium">This Quarter</CardTitle>
						<Icon icon="solar:calendar-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">5</div>
						<Text variant="body2" className="text-blue-600">
							Contracts expiring
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Renewed</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">2</div>
						<Text variant="body2" className="text-green-600">
							This month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Value</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">$180,000</div>
						<Text variant="body2" className="text-purple-600">
							At risk
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Expiring Contracts */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:exclamation-circle-bold-duotone" size={20} />
						Expiring Contracts
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => {
							const daysLeft = Math.floor(Math.random() * 60) + 1;
							const contractValue = Math.random() * 50000 + 10000;
							const isUrgent = daysLeft <= 30;
							const isCritical = daysLeft <= 7;
							
							return (
								<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
									<div className="flex items-center gap-4">
										<div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isCritical ? 'bg-red-100' : isUrgent ? 'bg-orange-100' : 'bg-blue-100'}`}>
											<Icon icon={isCritical ? "solar:exclamation-circle-bold-duotone" : "solar:clock-circle-bold-duotone"} size={20} className={isCritical ? "text-red-600" : isUrgent ? "text-orange-600" : "text-blue-600"} />
										</div>
										<div>
											<Text className="font-semibold">Contract #{item.toString().padStart(3, '0')}</Text>
											<Text variant="body2" className="text-gray-500">
												Client: ABC Corporation {item}
											</Text>
											<Text variant="body2" className="text-gray-500">
												Value: ${contractValue.toFixed(0)} • Expires: {new Date(Date.now() + daysLeft * 24 * 60 * 60 * 1000).toLocaleDateString()}
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-4">
										<div className="text-right">
											<Text className={`font-semibold ${isCritical ? 'text-red-600' : isUrgent ? 'text-orange-600' : 'text-gray-900'}`}>
												{daysLeft} days left
											</Text>
											<Text variant="body2" className="text-gray-500">
												${contractValue.toFixed(0)} at risk
											</Text>
										</div>
										<Badge variant={isCritical ? "destructive" : isUrgent ? "secondary" : "default"}>
											{isCritical ? "Critical" : isUrgent ? "Urgent" : "Normal"}
										</Badge>
										<div className="flex gap-2">
											<Button variant="outline" size="sm">
												<Icon icon="solar:refresh-bold-duotone" size={16} />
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

			{/* Renewal History */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:history-bold-duotone" size={20} />
						Renewal History
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[
							{ contract: 'Contract #001', client: 'ABC Corp', renewed: '2024-04-15', value: 25000, status: 'renewed' },
							{ contract: 'Contract #002', client: 'XYZ Ltd', renewed: '2024-04-10', value: 18000, status: 'renewed' },
							{ contract: 'Contract #003', client: 'Tech Solutions', renewed: '2024-03-28', value: 32000, status: 'renewed' },
							{ contract: 'Contract #004', client: 'Global Inc', renewed: '2024-03-15', value: 45000, status: 'renewed' },
							{ contract: 'Contract #005', client: 'Innovation Co', renewed: '2024-02-20', value: 28000, status: 'renewed' },
						].map((renewal, index) => (
							<div key={index} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
									</div>
									<div>
										<Text className="font-semibold">{renewal.contract}</Text>
										<Text variant="body2" className="text-gray-500">
											{renewal.client}
										</Text>
										<Text variant="body2" className="text-gray-500">
											Renewed: {new Date(renewal.renewed).toLocaleDateString()}
										</Text>
									</div>
								</div>
								<div className="flex items-center gap-4">
									<div className="text-right">
										<Text className="font-semibold text-green-600">${renewal.value.toLocaleString()}</Text>
										<Text variant="body2" className="text-gray-500">
											Contract value
										</Text>
									</div>
									<Badge variant="default" className="bg-green-100 text-green-800">
										Renewed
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

			{/* Renewal Alerts */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:bell-bing-bold-duotone" size={20} />
						Renewal Alerts
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Upcoming Renewals</Text>
							<div className="space-y-3">
								{[
									{ contract: 'Contract #006', days: 15, value: 35000, priority: 'high' },
									{ contract: 'Contract #007', days: 22, value: 28000, priority: 'medium' },
									{ contract: 'Contract #008', days: 35, value: 42000, priority: 'medium' },
									{ contract: 'Contract #009', days: 45, value: 19000, priority: 'low' },
								].map((alert, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{alert.contract}</Text>
											<Text variant="body2" className="text-gray-500">
												{alert.days} days until expiration
											</Text>
										</div>
										<div className="text-right">
											<Badge variant={alert.priority === 'high' ? "destructive" : alert.priority === 'medium' ? "secondary" : "default"}>
												{alert.priority}
											</Badge>
											<Text variant="body2" className="text-gray-500 text-xs">
												${alert.value.toLocaleString()}
											</Text>
										</div>
									</div>
								))}
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Renewal Statistics</Text>
							<div className="space-y-3">
								{[
									{ metric: 'Average Renewal Time', value: '45 days', trend: 'up' },
									{ metric: 'Renewal Success Rate', value: '85%', trend: 'up' },
									{ metric: 'Average Contract Value', value: '$28,500', trend: 'up' },
									{ metric: 'Renewal Revenue', value: '$180,000', trend: 'up' },
								].map((stat, index) => (
									<div key={index} className="flex justify-between items-center p-3 border rounded-lg">
										<div>
											<Text className="font-semibold">{stat.metric}</Text>
											<Text variant="body2" className="text-gray-500">
												{stat.value}
											</Text>
										</div>
										<Badge variant="default" className="bg-green-100 text-green-800">
											+{stat.trend}
										</Badge>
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

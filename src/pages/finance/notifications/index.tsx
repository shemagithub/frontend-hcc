import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function FinanceNotificationsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
					<Text className="text-gray-600 mt-1">
						Financial alerts and notifications
					</Text>
				</div>
				<Button variant="outline">
					<Icon icon="solar:check-read-bold-duotone" size={18} className="mr-2" />
					Mark All Read
				</Button>
			</div>

			{/* Notification Summary */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Unread</CardTitle>
						<Icon icon="solar:bell-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">8</div>
						<Text variant="body2" className="text-orange-600">
							New notifications
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Overdue Invoices</CardTitle>
						<Icon icon="solar:exclamation-circle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">3</div>
						<Text variant="body2" className="text-red-600">
							Require attention
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Budget Alerts</CardTitle>
						<Icon icon="solar:warning-circle-bold-duotone" size={20} className="text-yellow-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">2</div>
						<Text variant="body2" className="text-yellow-600">
							Budget limits
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Payment Reminders</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">5</div>
						<Text variant="body2" className="text-blue-600">
							Due soon
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Notifications List */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:bell-bold-duotone" size={20} />
						Recent Notifications
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5, 6, 7, 8].map((item) => {
							const types = [
								{ type: 'overdue', icon: 'solar:exclamation-circle-bold-duotone', color: 'red', bg: 'bg-red-50' },
								{ type: 'budget', icon: 'solar:warning-circle-bold-duotone', color: 'yellow', bg: 'bg-yellow-50' },
								{ type: 'payment', icon: 'solar:clock-circle-bold-duotone', color: 'blue', bg: 'bg-blue-50' },
								{ type: 'success', icon: 'solar:check-circle-bold-duotone', color: 'green', bg: 'bg-green-50' }
							];
							const notification = types[item % types.length];
							const isUnread = item <= 3;
							
							return (
								<div key={item} className={`flex items-center justify-between p-4 border rounded-lg ${isUnread ? notification.bg : 'bg-white'}`}>
									<div className="flex items-center gap-4">
										<div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isUnread ? `bg-${notification.color}-100` : 'bg-gray-100'}`}>
											<Icon icon={notification.icon} size={20} className={`text-${notification.color}-600`} />
										</div>
										<div>
											<Text className="font-semibold">
												{notification.type === 'overdue' && 'Overdue Invoice'}
												{notification.type === 'budget' && 'Budget Alert'}
												{notification.type === 'payment' && 'Payment Reminder'}
												{notification.type === 'success' && 'Payment Received'}
											</Text>
											<Text variant="body2" className="text-gray-500">
												{notification.type === 'overdue' && 'Invoice #INV-2024-001 is 5 days overdue'}
												{notification.type === 'budget' && 'Project Alpha has reached 85% of its budget'}
												{notification.type === 'payment' && 'Payment of $2,500 is due in 3 days'}
												{notification.type === 'success' && 'Payment of $1,200 has been received'}
											</Text>
											<Text variant="body2" className="text-gray-500">
												{new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
											</Text>
										</div>
									</div>
									<div className="flex items-center gap-2">
										{isUnread && <Badge variant="destructive" className="bg-red-100 text-red-800">New</Badge>}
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
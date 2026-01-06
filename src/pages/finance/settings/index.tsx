import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Switch } from "@/ui/switch";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function FinanceSettingsPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Finance Settings</h1>
					<Text className="text-gray-600 mt-1">
						Configure financial preferences and settings
					</Text>
				</div>
				<Button>
					<Icon icon="solar:floppy-disk-bold-duotone" size={18} className="mr-2" />
					Save Settings
				</Button>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Currency & Tax Settings */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:dollar-bold-duotone" size={20} />
							Currency & Tax
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-6">
						<div>
							<Label htmlFor="currency">Default Currency</Label>
							<Select defaultValue="usd">
								<SelectTrigger>
									<SelectValue placeholder="Select currency" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="usd">USD - US Dollar</SelectItem>
									<SelectItem value="eur">EUR - Euro</SelectItem>
									<SelectItem value="gbp">GBP - British Pound</SelectItem>
									<SelectItem value="jpy">JPY - Japanese Yen</SelectItem>
									<SelectItem value="cad">CAD - Canadian Dollar</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div>
							<Label htmlFor="tax-rate">Default Tax Rate (%)</Label>
							<Input id="tax-rate" type="number" placeholder="10" defaultValue="10" />
						</div>

						<div>
							<Label htmlFor="tax-id">Tax ID / VAT Number</Label>
							<Input id="tax-id" placeholder="Enter tax identification number" />
						</div>

						<div>
							<Label htmlFor="fiscal-year">Fiscal Year Start</Label>
							<Select defaultValue="january">
								<SelectTrigger>
									<SelectValue placeholder="Select month" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="january">January</SelectItem>
									<SelectItem value="april">April</SelectItem>
									<SelectItem value="july">July</SelectItem>
									<SelectItem value="october">October</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</CardContent>
				</Card>

				{/* Bank & Payment Settings */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:card-bold-duotone" size={20} />
							Bank & Payment
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-6">
						<div>
							<Label htmlFor="bank-name">Bank Name</Label>
							<Input id="bank-name" placeholder="Enter bank name" />
						</div>

						<div>
							<Label htmlFor="account-number">Account Number</Label>
							<Input id="account-number" placeholder="Enter account number" />
						</div>

						<div>
							<Label htmlFor="routing-number">Routing Number</Label>
							<Input id="routing-number" placeholder="Enter routing number" />
						</div>

						<div>
							<Label htmlFor="swift-code">SWIFT Code</Label>
							<Input id="swift-code" placeholder="Enter SWIFT code" />
						</div>
					</CardContent>
				</Card>

				{/* Notification Settings */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:bell-bold-duotone" size={20} />
							Notifications
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-6">
						<div className="flex items-center justify-between">
							<div>
								<Label>Overdue Invoice Alerts</Label>
								<Text variant="body2" className="text-gray-500">
									Get notified when invoices become overdue
								</Text>
							</div>
							<Switch defaultChecked />
						</div>

						<div className="flex items-center justify-between">
							<div>
								<Label>Budget Limit Alerts</Label>
								<Text variant="body2" className="text-gray-500">
									Alert when projects approach budget limits
								</Text>
							</div>
							<Switch defaultChecked />
						</div>

						<div className="flex items-center justify-between">
							<div>
								<Label>Payment Reminders</Label>
								<Text variant="body2" className="text-gray-500">
									Remind about upcoming payment due dates
								</Text>
							</div>
							<Switch defaultChecked />
						</div>

						<div className="flex items-center justify-between">
							<div>
								<Label>Monthly Reports</Label>
								<Text variant="body2" className="text-gray-500">
									Receive monthly financial reports
								</Text>
							</div>
							<Switch />
						</div>
					</CardContent>
				</Card>

				{/* Display Settings */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:settings-bold-duotone" size={20} />
							Display & Theme
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-6">
						<div>
							<Label htmlFor="date-format">Date Format</Label>
							<Select defaultValue="mm-dd-yyyy">
								<SelectTrigger>
									<SelectValue placeholder="Select date format" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="mm-dd-yyyy">MM/DD/YYYY</SelectItem>
									<SelectItem value="dd-mm-yyyy">DD/MM/YYYY</SelectItem>
									<SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div>
							<Label htmlFor="number-format">Number Format</Label>
							<Select defaultValue="us">
								<SelectTrigger>
									<SelectValue placeholder="Select number format" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="us">1,234.56 (US)</SelectItem>
									<SelectItem value="eu">1.234,56 (EU)</SelectItem>
									<SelectItem value="space">1 234,56 (Space)</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div>
							<Label htmlFor="theme">Theme</Label>
							<Select defaultValue="light">
								<SelectTrigger>
									<SelectValue placeholder="Select theme" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="light">Light</SelectItem>
									<SelectItem value="dark">Dark</SelectItem>
									<SelectItem value="auto">Auto</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className="flex items-center justify-between">
							<div>
								<Label>Compact View</Label>
								<Text variant="body2" className="text-gray-500">
									Use compact layout for tables and lists
								</Text>
							</div>
							<Switch />
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";

export default function RecordPaymentPage() {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Record Payment</h1>
					<Text className="text-gray-600 mt-1">
						Record a new payment received from a client
					</Text>
				</div>
				<Button variant="outline">
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Payments
				</Button>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Payment Form */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:card-add-bold-duotone" size={20} />
							Payment Details
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-6">
						<div>
							<Label htmlFor="invoice">Invoice</Label>
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Select invoice" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="inv1">INV-2024-001 - ABC Corporation</SelectItem>
									<SelectItem value="inv2">INV-2024-002 - XYZ Ltd</SelectItem>
									<SelectItem value="inv3">INV-2024-003 - Tech Solutions Inc</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="payment-amount">Payment Amount</Label>
								<Input id="payment-amount" type="number" placeholder="0.00" />
							</div>
							<div>
								<Label htmlFor="payment-date">Payment Date</Label>
								<Input id="payment-date" type="date" />
							</div>
						</div>

						<div>
							<Label htmlFor="payment-method">Payment Method</Label>
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Select payment method" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="bank-transfer">Bank Transfer</SelectItem>
									<SelectItem value="credit-card">Credit Card</SelectItem>
									<SelectItem value="check">Check</SelectItem>
									<SelectItem value="cash">Cash</SelectItem>
									<SelectItem value="paypal">PayPal</SelectItem>
									<SelectItem value="other">Other</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div>
							<Label htmlFor="reference">Reference/Transaction ID</Label>
							<Input id="reference" placeholder="Enter reference number or transaction ID" />
						</div>

						<div>
							<Label htmlFor="notes">Notes</Label>
							<Textarea id="notes" placeholder="Additional notes about this payment..." />
						</div>

						<div className="flex justify-end gap-3">
							<Button variant="outline">Cancel</Button>
							<Button>Record Payment</Button>
						</div>
					</CardContent>
				</Card>

				{/* Payment Summary */}
				<Card>
					<CardHeader>
						<CardTitle>Payment Summary</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="p-4 bg-gray-50 rounded-lg">
							<Text className="font-semibold mb-2">Selected Invoice</Text>
							<Text variant="body2" className="text-gray-600">No invoice selected</Text>
						</div>

						<div className="space-y-3">
							<div className="flex justify-between">
								<Text>Invoice Amount:</Text>
								<Text className="font-semibold">$0.00</Text>
							</div>
							<div className="flex justify-between">
								<Text>Payment Amount:</Text>
								<Text className="font-semibold">$0.00</Text>
							</div>
							<div className="flex justify-between">
								<Text>Remaining Balance:</Text>
								<Text className="font-semibold">$0.00</Text>
							</div>
						</div>

						<div className="border-t pt-4">
							<div className="flex justify-between">
								<Text className="font-bold">Status:</Text>
								<Text className="font-bold text-green-600">Payment Recorded</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
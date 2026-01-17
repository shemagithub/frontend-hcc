import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import vendorPaymentService, {
  type VendorPayment,
} from "@/api/services/vendorPaymentService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function PaymentsPage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();

	const [payments, setPayments] = useState<VendorPayment[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [search, setSearch] = useState("");

	useEffect(() => {
		void loadPayments();
	}, []);

	const loadPayments = async () => {
		try {
			setIsLoading(true);
			const response = await vendorPaymentService.getVendorPayments({ limit: 100 });
			if (response.success && Array.isArray(response.data)) {
				setPayments(response.data);
			} else {
				setPayments([]);
			}
		} catch (error: any) {
			console.error("Error loading vendor payments:", error);
			toast.error(error.message || "Failed to load payments");
			setPayments([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredPayments = useMemo(() => {
		if (!search.trim()) return payments;
		const term = search.toLowerCase();
		return payments.filter((p) => {
			return (
				(p.vendorName && p.vendorName.toLowerCase().includes(term)) ||
				(p.projectName && p.projectName.toLowerCase().includes(term)) ||
				(p.invoiceNumber && p.invoiceNumber.toLowerCase().includes(term))
			);
		});
	}, [payments, search]);

	const stats = useMemo(() => {
		const total = payments.length;
		const totalAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
		const verified = payments.filter((p) => p.status === "paid" || p.status === "approved").length;
		const pending = payments.filter(
			(p) => p.status === "pending" || p.status === "pending_approval",
		).length;

		const avgPayment = total > 0 ? totalAmount / total : 0;

		return {
			total,
			totalAmount,
			verified,
			pending,
			avgPayment,
		};
	}, [payments]);

	const getStatusVariant = (status?: string) => {
		switch (status) {
			case "paid":
			case "approved":
				return "default";
			case "pending":
			case "pending_approval":
				return "secondary";
			case "rejected":
			case "overdue":
				return "destructive";
			default:
				return "outline";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Payment History</h1>
					<Text className="text-gray-600 mt-1">
						View all vendor payments and payment history
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input
						placeholder="Search payments..."
						className="w-64"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
					<Button onClick={() => navigate("/finance/payments/record")}>
						<Icon icon="solar:card-add-bold-duotone" size={18} className="mr-2" />
						Record Payment
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Payments</CardTitle>
						<Icon icon="solar:card-2-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.total}</div>
						<Text variant="body2" className="text-muted-foreground">
							All vendor payments
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Amount Paid</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{formatCurrency(stats.totalAmount || 0)}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Total outgoing payments
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
						<Icon icon="solar:shield-check-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting approval or processing
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Payment</CardTitle>
						<Icon icon="solar:chart-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">
							{formatCurrency(stats.avgPayment || 0)}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Average per transaction
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Recent Payments */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:history-bold-duotone" size={20} />
						Recent Payments
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="flex items-center justify-center py-8">
							<Text>Loading payments...</Text>
						</div>
					) : filteredPayments.length === 0 ? (
						<div className="flex items-center justify-center py-8">
							<Text className="text-muted-foreground">No payments found</Text>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Vendor</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Invoice</TableHead>
									<TableHead>Amount</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Date</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredPayments.map((p) => (
									<TableRow key={p.id || p.paymentId}>
										<TableCell>
											<div className="flex flex-col">
												<Text className="font-semibold">{p.vendorName || "Unknown"}</Text>
											</div>
										</TableCell>
										<TableCell>
											<Text>{p.projectName || "—"}</Text>
										</TableCell>
										<TableCell>
											<Text>{p.invoiceNumber || "—"}</Text>
										</TableCell>
										<TableCell>
											<Text className="font-semibold">
												{formatCurrency(p.amount || 0)}
											</Text>
										</TableCell>
										<TableCell>
											<Badge variant={getStatusVariant(p.status)}>
												{p.status || "—"}
											</Badge>
										</TableCell>
										<TableCell>
											<Text>
												{p.paymentDate
													? new Date(p.paymentDate).toLocaleDateString()
													: p.dueDate
														? new Date(p.dueDate).toLocaleDateString()
														: "—"}
											</Text>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
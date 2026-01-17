import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Input } from "@/ui/input";
import { toast } from "sonner";
import vendorPaymentService, {
	type VendorPayment,
} from "@/api/services/vendorPaymentService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function PaymentVerificationPage() {
	const [payments, setPayments] = useState<VendorPayment[]>([]);
	const [recentVerified, setRecentVerified] = useState<VendorPayment[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [search, setSearch] = useState("");
	const { formatCurrency } = useCurrencyFormat();

	useEffect(() => {
		void loadPayments();
	}, []);

	const loadPayments = async () => {
		try {
			setIsLoading(true);
			const response = await vendorPaymentService.getVendorPayments({ limit: 200 });
			if (response.success && Array.isArray(response.data)) {
				const pendingList = response.data.filter(
					(p) => p.status === "pending" || p.status === "pending_approval",
				);
				const verifiedList = response.data
					.filter((p) => p.status === "paid" || p.status === "approved")
					.sort((a, b) => {
						const aDate = new Date(a.paymentDate || a.updatedAt || "").getTime();
						const bDate = new Date(b.paymentDate || b.updatedAt || "").getTime();
						return bDate - aDate;
					})
					.slice(0, 5);

				setPayments(pendingList);
				setRecentVerified(verifiedList);
			} else {
				setPayments([]);
				setRecentVerified([]);
			}
		} catch (error: any) {
			console.error("Error loading payments for verification:", error);
			toast.error(error.message || "Failed to load payments for verification");
			setPayments([]);
			setRecentVerified([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredPending = useMemo(() => {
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
		const pending = payments.length;
		const verifiedToday = recentVerified.length;
		const totalPendingAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

		return {
			pending,
			verifiedToday,
			totalPendingAmount,
		};
	}, [payments, recentVerified]);

	const handleApprove = async (payment: VendorPayment) => {
		if (!payment.id && !payment.paymentId) return;
		try {
			await vendorPaymentService.updateVendorPayment(payment.id ?? payment.paymentId!, {
				status: "approved",
			});
			toast.success("Payment approved");
			void loadPayments();
		} catch (error: any) {
			console.error("Error approving payment:", error);
			toast.error(error.message || "Failed to approve payment");
		}
	};

	const handleReject = async (payment: VendorPayment) => {
		if (!payment.id && !payment.paymentId) return;
		try {
			await vendorPaymentService.updateVendorPayment(payment.id ?? payment.paymentId!, {
				status: "rejected",
			});
			toast.success("Payment rejected");
			void loadPayments();
		} catch (error: any) {
			console.error("Error rejecting payment:", error);
			toast.error(error.message || "Failed to reject payment");
		}
	};

	const handleApproveAll = async () => {
		if (payments.length === 0) return;
		try {
			await Promise.all(
				payments.map((p) =>
					p.id || p.paymentId
						? vendorPaymentService.updateVendorPayment(p.id ?? p.paymentId!, {
								status: "approved",
						  })
						: Promise.resolve(null),
				),
			);
			toast.success("All pending payments approved");
			void loadPayments();
		} catch (error: any) {
			console.error("Error approving all payments:", error);
			toast.error(error.message || "Failed to approve all payments");
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Payment Verification</h1>
					<Text className="text-gray-600 mt-1">
						Verify and approve pending vendor payments
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input
						placeholder="Search pending payments..."
						className="w-64"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
					<Button variant="outline" onClick={handleApproveAll} disabled={payments.length === 0}>
						<Icon icon="solar:check-circle-bold-duotone" size={18} className="mr-2" />
						Approve All
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting approval
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Verified Recently</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{stats.verifiedToday}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Payments verified
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Amount</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							{formatCurrency(stats.totalPendingAmount || 0)}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Amount pending verification
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Pending Payments */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:shield-check-bold-duotone" size={20} />
						Pending Verification
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="flex items-center justify-center py-8">
							<Text>Loading pending payments...</Text>
						</div>
					) : filteredPending.length === 0 ? (
						<div className="flex items-center justify-center py-8">
							<Text className="text-muted-foreground">No pending payments to verify</Text>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Vendor</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Invoice</TableHead>
									<TableHead>Amount</TableHead>
									<TableHead>Method</TableHead>
									<TableHead>Date</TableHead>
									<TableHead className="w-0 text-right">Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredPending.map((p) => (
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
											<Text>{p.method || "—"}</Text>
										</TableCell>
										<TableCell>
											<Text>
												{p.paymentDate
													? new Date(p.paymentDate).toLocaleDateString()
													: "—"}
											</Text>
										</TableCell>
										<TableCell className="text-right">
											<div className="flex justify-end gap-2">
												<Button
													size="sm"
													className="bg-green-600 hover:bg-green-700"
													onClick={() => handleApprove(p)}
												>
													<Icon
														icon="solar:check-circle-bold-duotone"
														size={16}
														className="mr-1"
													/>
													Approve
												</Button>
												<Button
													variant="destructive"
													size="sm"
													onClick={() => handleReject(p)}
												>
													<Icon
														icon="solar:close-circle-bold-duotone"
														size={16}
														className="mr-1"
													/>
													Reject
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>

			{/* Recently Verified */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:check-circle-bold-duotone" size={20} />
						Recently Verified
					</CardTitle>
				</CardHeader>
				<CardContent>
					{recentVerified.length === 0 ? (
						<div className="flex items-center justify-center py-8">
							<Text className="text-muted-foreground">No recently verified payments</Text>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Vendor</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Invoice</TableHead>
									<TableHead>Amount</TableHead>
									<TableHead>Date</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{recentVerified.map((p) => (
									<TableRow key={p.id || p.paymentId}>
										<TableCell>
											<Text>{p.vendorName || "Unknown"}</Text>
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
											<Text>
												{p.paymentDate
													? new Date(p.paymentDate).toLocaleDateString()
													: "—"}
											</Text>
										</TableCell>
										<TableCell>
											<Badge variant="default" className="bg-green-100 text-green-800">
												Verified
											</Badge>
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
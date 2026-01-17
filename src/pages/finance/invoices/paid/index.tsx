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
import invoiceService, { type Invoice } from "@/api/services/invoiceService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function PaidInvoicesPage() {
	const navigate = useNavigate();
	const [invoices, setInvoices] = useState<Invoice[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [search, setSearch] = useState("");
	const { formatCurrency } = useCurrencyFormat();

	useEffect(() => {
		void loadInvoices();
	}, []);

	const loadInvoices = async () => {
		try {
			setIsLoading(true);
			const response = await invoiceService.getInvoices({ status: "paid", limit: 100 });
			if (response.success && Array.isArray(response.data)) {
				setInvoices(response.data);
			} else {
				setInvoices([]);
			}
		} catch (error: any) {
			console.error("Error loading paid invoices:", error);
			toast.error(error.message || "Failed to load paid invoices");
		} finally {
			setIsLoading(false);
		}
	};

	const filteredInvoices = useMemo(() => {
		if (!search.trim()) return invoices;
		const term = search.toLowerCase();
		return invoices.filter((inv) => {
			return (
				inv.invoiceNumber.toLowerCase().includes(term) ||
				(inv.clientName && inv.clientName.toLowerCase().includes(term)) ||
				(inv.projectName && inv.projectName.toLowerCase().includes(term))
			);
		});
	}, [invoices, search]);

	const stats = useMemo(() => {
		const totalPaid = invoices.length;
		const totalAmount = invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
		const avgPayment = totalPaid > 0 ? totalAmount / totalPaid : 0;

		return {
			totalPaid,
			totalAmount,
			avgPayment,
		};
	}, [invoices]);

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Paid Invoices</h1>
					<Text className="text-gray-600 mt-1">
						View all paid invoices and payment details across departments
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input
						placeholder="Search paid invoices..."
						className="w-64"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
					<Button variant="outline">
						<Icon icon="solar:export-bold-duotone" size={18} className="mr-2" />
						Export
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Paid</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">{stats.totalPaid}</div>
						<Text variant="body2" className="text-muted-foreground">
							Invoices marked as paid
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
							{formatCurrency(stats.totalAmount || 0)}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Amount received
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
							Average per invoice
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Paid Invoices Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:check-circle-bold-duotone" size={20} />
						Paid Invoices
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="flex items-center justify-center py-8">
							<Text>Loading paid invoices...</Text>
						</div>
					) : filteredInvoices.length === 0 ? (
						<div className="flex items-center justify-center py-8">
							<Text className="text-muted-foreground">No paid invoices found</Text>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Invoice</TableHead>
									<TableHead>Client</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Amount</TableHead>
									<TableHead>Paid Date</TableHead>
									<TableHead className="w-0 text-right">Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredInvoices.map((inv) => (
									<TableRow key={inv.id || inv.invoiceId}>
										<TableCell>
											<div className="flex flex-col">
												<Text className="font-semibold">{inv.invoiceNumber}</Text>
												<Text variant="body2" className="text-muted-foreground">
													Created {new Date(inv.invoiceDate).toLocaleDateString()}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Text>{inv.clientName || "—"}</Text>
										</TableCell>
										<TableCell>
											<Text>{inv.projectName || "—"}</Text>
										</TableCell>
										<TableCell>
											<Text className="font-semibold">
												{formatCurrency(inv.totalAmount || 0)}
											</Text>
										</TableCell>
										<TableCell>
											<Text>
												{inv.paidDate
													? new Date(inv.paidDate).toLocaleDateString()
													: "—"}
											</Text>
										</TableCell>
										<TableCell className="text-right">
											<Button
												variant="outline"
												size="icon"
												onClick={() => navigate(`/finance/invoices/${inv.id ?? inv.invoiceId}`)}
											>
												<Icon icon="solar:eye-bold-duotone" size={16} />
											</Button>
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
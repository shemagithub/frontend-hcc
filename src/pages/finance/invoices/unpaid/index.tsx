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

export default function UnpaidInvoicesPage() {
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
			// Load all invoices, then filter to pending / overdue on the client
			const response = await invoiceService.getInvoices({ limit: 200 });
			if (response.success && Array.isArray(response.data)) {
				setInvoices(response.data);
			} else {
				setInvoices([]);
			}
		} catch (error: any) {
			console.error("Error loading unpaid invoices:", error);
			toast.error(error.message || "Failed to load unpaid invoices");
		} finally {
			setIsLoading(false);
		}
	};

	const unpaidInvoices = useMemo(
		() =>
			invoices.filter(
				(inv) => inv.status === "draft" || inv.status === "sent" || inv.status === "overdue",
			),
		[invoices],
	);

	const filteredInvoices = useMemo(() => {
		if (!search.trim()) return unpaidInvoices;
		const term = search.toLowerCase();
		return unpaidInvoices.filter((inv) => {
			return (
				inv.invoiceNumber.toLowerCase().includes(term) ||
				(inv.clientName && inv.clientName.toLowerCase().includes(term)) ||
				(inv.projectName && inv.projectName.toLowerCase().includes(term))
			);
		});
	}, [unpaidInvoices, search]);

	const stats = useMemo(() => {
		const pending = unpaidInvoices.filter((inv) => inv.status === "draft" || inv.status === "sent")
			.length;
		const overdue = unpaidInvoices.filter((inv) => inv.status === "overdue").length;
		const totalOutstanding = unpaidInvoices.reduce(
			(sum, inv) => sum + (inv.totalAmount || 0),
			0,
		);

		return {
			pending,
			overdue,
			totalOutstanding,
		};
	}, [unpaidInvoices]);

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Unpaid Invoices</h1>
					<Text className="text-gray-600 mt-1">
						Track all pending and overdue invoices across departments
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input
						placeholder="Search unpaid invoices..."
						className="w-64"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
					<Button variant="outline">
						<Icon icon="solar:send-bold-duotone" size={18} className="mr-2" />
						Send Reminders
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting payment
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Overdue Invoices</CardTitle>
						<Icon
							icon="solar:exclamation-circle-bold-duotone"
							size={20}
							className="text-red-600"
						/>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
						<Text variant="body2" className="text-muted-foreground">
							Past due date
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">
							{formatCurrency(stats.totalOutstanding || 0)}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Amount pending
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Unpaid Invoices Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:clock-circle-bold-duotone" size={20} />
						Unpaid Invoices
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="flex items-center justify-center py-8">
							<Text>Loading unpaid invoices...</Text>
						</div>
					) : filteredInvoices.length === 0 ? (
						<div className="flex items-center justify-center py-8">
							<Text className="text-muted-foreground">No unpaid invoices found</Text>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Invoice</TableHead>
									<TableHead>Client</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Amount</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Due Date</TableHead>
									<TableHead className="w-0 text-right">Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredInvoices.map((inv) => {
									const isOverdue = inv.status === "overdue";
									return (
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
												<Badge variant={isOverdue ? "destructive" : "secondary"}>
													{isOverdue ? "Overdue" : "Pending"}
												</Badge>
											</TableCell>
											<TableCell>
												<Text>{new Date(inv.dueDate).toLocaleDateString()}</Text>
											</TableCell>
											<TableCell className="text-right">
												<Button
													variant="outline"
													size="icon"
													onClick={() =>
														navigate(`/finance/invoices/${inv.id ?? inv.invoiceId}`)
													}
												>
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
											</TableCell>
										</TableRow>
									);
								})}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
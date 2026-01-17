import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Input } from "@/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import invoiceService, { type Invoice } from "@/api/services/invoiceService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function InvoicesPage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();

	const [invoices, setInvoices] = useState<Invoice[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [search, setSearch] = useState("");

	useEffect(() => {
		void loadInvoices();
	}, []);

	const loadInvoices = async () => {
		try {
			setIsLoading(true);
			// Load all invoices across departments; backend already supports department filters if needed
			const response = await invoiceService.getInvoices({ limit: 100 });
			if (response.success && Array.isArray(response.data)) {
				setInvoices(response.data);
			} else {
				setInvoices([]);
			}
		} catch (error: any) {
			console.error("Error loading invoices:", error);
			toast.error(error.message || "Failed to load invoices");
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
		const total = invoices.length;
		const paid = invoices.filter((inv) => inv.status === "paid").length;
		const pending = invoices.filter((inv) => inv.status === "draft" || inv.status === "sent").length;
		const overdue = invoices.filter((inv) => inv.status === "overdue").length;
		const totalAmount = invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);

		return {
			total,
			paid,
			pending,
			overdue,
			totalAmount,
		};
	}, [invoices]);

	const recentInvoices = useMemo(
		() =>
			[...invoices]
				.sort((a, b) => {
					const aDate = new Date(a.createdAt || a.invoiceDate || "").getTime();
					const bDate = new Date(b.createdAt || b.invoiceDate || "").getTime();
					return bDate - aDate;
				})
				.slice(0, 5),
		[invoices],
	);
	
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Invoices</h1>
					<Text className="text-gray-600 mt-1">
						Manage all invoices across departments and projects
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Input
						placeholder="Search invoices..."
						className="w-64"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
					/>
				<Button onClick={() => navigate("/finance/invoices/create")}>
					<Icon icon="solar:document-add-bold-duotone" size={18} className="mr-2" />
					Create Invoice
				</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
						<Icon icon="solar:document-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.total}</div>
						<Text variant="body2" className="text-muted-foreground">
							Across all departments
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Paid Invoices</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">{stats.paid}</div>
						<Text variant="body2" className="text-muted-foreground">
							Marked as paid
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending / Overdue</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{stats.pending + stats.overdue}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							{stats.overdue} overdue
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Amount</CardTitle>
						<Icon icon="solar:wallet-money-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">
							{formatCurrency(stats.totalAmount || 0)}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Gross invoice value
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Recent Invoices */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:document-text-bold-duotone" size={20} />
						Recent Invoices
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="flex items-center justify-center py-8">
							<Text>Loading invoices...</Text>
									</div>
					) : recentInvoices.length === 0 ? (
						<div className="flex items-center justify-center py-8">
							<Text className="text-muted-foreground">No invoices found</Text>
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
								{recentInvoices.map((inv) => (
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
											<Badge
												variant={
													inv.status === "paid"
														? "default"
														: inv.status === "overdue"
															? "destructive"
															: "secondary"
												}
											>
												{inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
									</Badge>
										</TableCell>
										<TableCell>
											<Text>{new Date(inv.dueDate).toLocaleDateString()}</Text>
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
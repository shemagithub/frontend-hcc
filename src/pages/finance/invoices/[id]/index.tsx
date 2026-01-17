import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { toast } from "sonner";
import invoiceService, { type Invoice } from "@/api/services/invoiceService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function InvoiceDetailsPage() {
	const navigate = useNavigate();
	const params = useParams();
	const { formatCurrency } = useCurrencyFormat();

	const [invoice, setInvoice] = useState<Invoice | null>(null);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		const id = params.id;
		if (!id) {
			toast.error("Missing invoice id");
			navigate("/finance/invoices");
			return;
		}
		void loadInvoice(id);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [params.id]);

	const loadInvoice = async (id: string) => {
		try {
			setIsLoading(true);
			const response = await invoiceService.getInvoiceById(id);
			if (response.success && response.data) {
				setInvoice(response.data);
			} else {
				toast.error("Invoice not found");
				navigate("/finance/invoices");
			}
		} catch (error: any) {
			console.error("Error loading invoice:", error);
			toast.error(error.message || "Failed to load invoice details");
			navigate("/finance/invoices");
		} finally {
			setIsLoading(false);
		}
	};

	if (isLoading || !invoice) {
		return (
			<div className="flex items-center justify-center h-64">
				<Text>{isLoading ? "Loading invoice..." : "Invoice not found"}</Text>
			</div>
		);
	}

	const statusVariant =
		invoice.status === "paid"
			? "default"
			: invoice.status === "overdue"
				? "destructive"
				: "secondary";

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Invoice {invoice.invoiceNumber}</h1>
					<Text className="text-gray-600 mt-1">
						View full invoice information, status, and payment details
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Badge variant={statusVariant}>
						{invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
					</Badge>
					<Button variant="outline" onClick={() => navigate("/finance/invoices")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Invoices
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Main details */}
				<Card className="lg:col-span-2">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:document-text-bold-duotone" size={20} />
							Invoice Details
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Text className="text-xs font-medium text-gray-500 uppercase">Invoice Number</Text>
								<Text className="text-base font-semibold">{invoice.invoiceNumber}</Text>
							</div>
							<div>
								<Text className="text-xs font-medium text-gray-500 uppercase">Invoice ID</Text>
								<Text className="text-base">{invoice.invoiceId || "—"}</Text>
							</div>
							<div>
								<Text className="text-xs font-medium text-gray-500 uppercase">Invoice Date</Text>
								<Text className="text-base">
									{new Date(invoice.invoiceDate).toLocaleDateString()}
								</Text>
							</div>
							<div>
								<Text className="text-xs font-medium text-gray-500 uppercase">Due Date</Text>
								<Text className="text-base">
									{new Date(invoice.dueDate).toLocaleDateString()}
								</Text>
							</div>
							{invoice.sentDate && (
								<div>
									<Text className="text-xs font-medium text-gray-500 uppercase">Sent Date</Text>
									<Text className="text-base">
										{new Date(invoice.sentDate).toLocaleDateString()}
									</Text>
								</div>
							)}
							{invoice.paidDate && (
								<div>
									<Text className="text-xs font-medium text-gray-500 uppercase">Paid Date</Text>
									<Text className="text-base">
										{new Date(invoice.paidDate).toLocaleDateString()}
									</Text>
								</div>
							)}
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
							<div>
								<Text className="text-xs font-medium text-gray-500 uppercase">
									Client
								</Text>
								<Text className="text-base font-semibold">
									{invoice.clientName || invoice.clientCompany || "—"}
								</Text>
								{invoice.clientEmail && (
									<Text className="text-sm text-gray-500">{invoice.clientEmail}</Text>
								)}
							</div>
							<div>
								<Text className="text-xs font-medium text-gray-500 uppercase">
									Project
								</Text>
								<Text className="text-base font-semibold">
									{invoice.projectName || "—"}
								</Text>
								{invoice.projectCode && (
									<Text className="text-sm text-gray-500">Code: {invoice.projectCode}</Text>
								)}
							</div>
						</div>

						<div className="pt-2 border-t">
							<Text className="text-xs font-medium text-gray-500 uppercase">
								Description
							</Text>
							<Text className="text-sm text-gray-700 mt-1">
								{invoice.description || "No description provided."}
							</Text>
						</div>
					</CardContent>
				</Card>

				{/* Amounts and meta */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:wallet-money-bold-duotone" size={20} />
							Billing Summary
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-3">
						<div className="flex items-center justify-between">
							<Text className="text-sm text-gray-600">Subtotal</Text>
							<Text className="font-semibold">
								{formatCurrency(invoice.subtotal || 0)}
							</Text>
						</div>
						<div className="flex items-center justify-between">
							<Text className="text-sm text-gray-600">
								Tax ({invoice.taxRate || 0}%)
							</Text>
							<Text className="font-semibold">
								{formatCurrency(invoice.taxAmount || 0)}
							</Text>
						</div>
						<div className="flex items-center justify-between">
							<Text className="text-sm text-gray-600">Discount</Text>
							<Text className="font-semibold">
								-{formatCurrency(invoice.discount || 0)}
							</Text>
						</div>
						<div className="flex items-center justify-between pt-2 border-t">
							<Text className="text-sm font-semibold text-gray-700">Total Amount</Text>
							<Text className="text-xl font-bold text-primary">
								{formatCurrency(invoice.totalAmount || 0)}
							</Text>
						</div>
						{invoice.currency && (
							<Text className="text-xs text-gray-500">
								Currency: {invoice.currency}
							</Text>
						)}
						{invoice.paymentMethod && (
							<Text className="text-xs text-gray-500">
								Payment method: {invoice.paymentMethod.replace("_", " ")}
							</Text>
						)}
						{invoice.createdByName && (
							<Text className="text-xs text-gray-500">
								Created by: {invoice.createdByName}
							</Text>
						)}
					</CardContent>
				</Card>
			</div>

			{invoice.items && invoice.items.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:list-bold-duotone" size={20} />
							Invoice Items
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-2">
							{invoice.items.map((item, index) => (
								<div
									key={index}
									className="flex items-center justify-between p-3 border rounded-lg"
								>
									<div>
										<Text className="font-semibold">
											{"description" in item ? item.description : ""}
										</Text>
										<Text className="text-xs text-gray-500">
											Qty: {"quantity" in item ? item.quantity : 0} ×{" "}
											{formatCurrency("rate" in item ? item.rate : 0)}
										</Text>
									</div>
									<Text className="font-semibold">
										{formatCurrency("amount" in item ? item.amount : 0)}
									</Text>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}


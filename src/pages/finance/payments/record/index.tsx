import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { toast } from "sonner";
import vendorPaymentService from "@/api/services/vendorPaymentService";
import supplierInvoiceService, {
	type SupplierInvoice,
} from "@/api/services/supplierInvoiceService";
import projectService from "@/api/services/projectService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

interface RecordPaymentForm {
	invoiceId: string;
	projectId: string;
	amount: string;
	date: string;
	method: string;
	reference: string;
	notes: string;
}

export default function RecordPaymentPage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isLoadingInvoices, setIsLoadingInvoices] = useState(false);
	const [isLoadingProjects, setIsLoadingProjects] = useState(false);
	const [invoices, setInvoices] = useState<SupplierInvoice[]>([]);
	const [projects, setProjects] = useState<any[]>([]);
	const [form, setForm] = useState<RecordPaymentForm>({
		invoiceId: "",
		projectId: "",
		amount: "",
		date: new Date().toISOString().split("T")[0],
		method: "",
		reference: "",
		notes: "",
	});

	useEffect(() => {
		void loadInvoices();
		void loadProjects();
	}, []);

	const loadInvoices = async () => {
		try {
			setIsLoadingInvoices(true);
			const response = await supplierInvoiceService.getSupplierInvoices({
				limit: 100,
				status: "pending",
			});
			setInvoices(response?.data || []);
		} catch (error: any) {
			console.error("Error loading supplier invoices:", error);
			toast.error(error.message || "Failed to load supplier invoices");
			setInvoices([]);
		} finally {
			setIsLoadingInvoices(false);
		}
	};

	const loadProjects = async () => {
		try {
			setIsLoadingProjects(true);
			const response = await projectService.getProjects({ limit: 100 });
			if (response?.success && Array.isArray(response?.data)) {
				setProjects(response.data);
			} else if (Array.isArray(response)) {
				setProjects(response);
			} else {
				setProjects([]);
			}
		} catch (error) {
			console.error("Error loading projects:", error);
			setProjects([]);
		} finally {
			setIsLoadingProjects(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!form.invoiceId || !form.amount || !form.date || !form.method) {
			toast.error("Please fill in all required fields");
			return;
		}

		const amountValue = parseFloat(form.amount);
		if (Number.isNaN(amountValue) || amountValue <= 0) {
			toast.error("Payment amount must be greater than 0");
			return;
		}

		try {
			setIsSubmitting(true);

			const selectedInvoice = invoices.find(
				(inv) => String(inv.id) === form.invoiceId || String(inv.dbId) === form.invoiceId,
			);

			const paymentPayload = {
				vendorId: selectedInvoice?.supplierId ?? null,
				vendorName: selectedInvoice?.supplierName ?? selectedInvoice?.supplier ?? undefined,
				projectId: form.projectId ? parseInt(form.projectId) : selectedInvoice?.projectId ?? null,
				amount: amountValue,
				currency: selectedInvoice?.currency ?? "USD",
				status: "paid",
				invoiceNumber: selectedInvoice?.invoiceNumber ?? null,
				paymentDate: form.date,
				dueDate: selectedInvoice?.dueDate ?? null,
				method: form.method,
				reference: form.reference || null,
				notes: form.notes || null,
				category: selectedInvoice?.category ?? null,
			};

			await vendorPaymentService.createVendorPayment(paymentPayload);
			toast.success("Payment recorded successfully");
			navigate("/finance/payments");
		} catch (error: any) {
			console.error("Error recording payment:", error);
			toast.error(error.message || "Failed to record payment");
		} finally {
			setIsSubmitting(false);
		}
	};

	const selectedInvoice = invoices.find(
		(inv) => String(inv.id) === form.invoiceId || String(inv.dbId) === form.invoiceId,
	);
	const invoiceAmount = selectedInvoice?.amount ?? 0;

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Record Payment</h1>
					<Text className="text-gray-600 mt-1">
						Record a new vendor payment against a supplier invoice
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/finance/payments")}>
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
						<form onSubmit={handleSubmit} className="space-y-6">
							<div>
								<Label htmlFor="invoice">Supplier Invoice</Label>
								<Select
									value={form.invoiceId}
									onValueChange={(value) => setForm((prev) => ({ ...prev, invoiceId: value }))}
								>
									<SelectTrigger id="invoice">
										<SelectValue
											placeholder={
												isLoadingInvoices ? "Loading invoices..." : "Select invoice"
											}
										/>
									</SelectTrigger>
									<SelectContent>
										{invoices.map((inv) => (
											<SelectItem
												key={inv.id || inv.dbId}
												value={String(inv.id || inv.dbId)}
											>
												{inv.invoiceNumber} - {inv.supplierName || inv.supplier || "Supplier"} (
												{formatCurrency(inv.amount || 0)})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<Label htmlFor="project">Project</Label>
									<Select
										value={form.projectId}
										onValueChange={(value) =>
											setForm((prev) => ({ ...prev, projectId: value }))
										}
									>
										<SelectTrigger id="project">
											<SelectValue
												placeholder={
													isLoadingProjects ? "Loading projects..." : "Select project"
												}
											/>
										</SelectTrigger>
										<SelectContent>
											{projects.map((project) => {
												const id = project.id || project.dbId;
												if (!id) return null;
												return (
													<SelectItem key={id} value={String(id)}>
														{project.name}
													</SelectItem>
												);
											})}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Label htmlFor="payment-amount">
										Payment Amount <span className="text-destructive">*</span>
									</Label>
									<Input
										id="payment-amount"
										type="number"
										min="0"
										step="0.01"
										placeholder="0.00"
										value={form.amount}
										onChange={(e) =>
											setForm((prev) => ({ ...prev, amount: e.target.value }))
										}
									/>
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<Label htmlFor="payment-date">
										Payment Date <span className="text-destructive">*</span>
									</Label>
									<Input
										id="payment-date"
										type="date"
										value={form.date}
										onChange={(e) =>
											setForm((prev) => ({ ...prev, date: e.target.value }))
										}
									/>
								</div>
								<div>
									<Label htmlFor="payment-method">
										Payment Method <span className="text-destructive">*</span>
									</Label>
									<Select
										value={form.method}
										onValueChange={(value) =>
											setForm((prev) => ({ ...prev, method: value }))
										}
									>
										<SelectTrigger id="payment-method">
											<SelectValue placeholder="Select payment method" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="bank_transfer">Bank Transfer</SelectItem>
											<SelectItem value="credit_card">Credit Card</SelectItem>
											<SelectItem value="check">Check</SelectItem>
											<SelectItem value="cash">Cash</SelectItem>
											<SelectItem value="other">Other</SelectItem>
										</SelectContent>
									</Select>
								</div>
							</div>

							<div>
								<Label htmlFor="reference">Reference / Transaction ID</Label>
								<Input
									id="reference"
									placeholder="Enter reference number or transaction ID"
									value={form.reference}
									onChange={(e) =>
										setForm((prev) => ({ ...prev, reference: e.target.value }))
									}
								/>
							</div>

							<div>
								<Label htmlFor="notes">Notes</Label>
								<Textarea
									id="notes"
									placeholder="Additional notes about this payment..."
									value={form.notes}
									onChange={(e) =>
										setForm((prev) => ({ ...prev, notes: e.target.value }))
									}
								/>
							</div>

							<div className="flex justify-end gap-3">
								<Button
									type="button"
									variant="outline"
									onClick={() => navigate("/finance/payments")}
								>
									Cancel
								</Button>
								<Button type="submit" disabled={isSubmitting}>
									{isSubmitting ? "Recording..." : "Record Payment"}
								</Button>
							</div>
						</form>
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
							{selectedInvoice ? (
								<>
									<Text className="font-semibold">
										{selectedInvoice.invoiceNumber} -{" "}
										{selectedInvoice.supplierName || selectedInvoice.supplier || "Supplier"}
									</Text>
									<Text variant="body2" className="text-gray-600 mt-1">
										Amount: {formatCurrency(selectedInvoice.amount || 0)}
									</Text>
								</>
							) : (
								<Text variant="body2" className="text-gray-600">
									No invoice selected
								</Text>
							)}
						</div>

						<div className="space-y-3">
							<div className="flex justify-between">
								<Text>Invoice Amount:</Text>
								<Text className="font-semibold">
									{formatCurrency(invoiceAmount || 0)}
								</Text>
							</div>
							<div className="flex justify-between">
								<Text>Payment Amount:</Text>
								<Text className="font-semibold">
									{formatCurrency(parseFloat(form.amount || "0") || 0)}
								</Text>
							</div>
							<div className="flex justify-between">
								<Text>Remaining Balance:</Text>
								<Text className="font-semibold">
									{formatCurrency(
										Math.max(0, (invoiceAmount || 0) - (parseFloat(form.amount || "0") || 0)),
									)}
								</Text>
							</div>
						</div>

						<div className="border-t pt-4">
							<div className="flex justify-between">
								<Text className="font-bold">Status:</Text>
								<Text className="font-bold text-green-600">
									{form.amount ? "Ready to record" : "Waiting for details"}
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
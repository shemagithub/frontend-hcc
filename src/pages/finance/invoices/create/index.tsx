import { useState, useEffect } from "react";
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
import invoiceService, { type CreateInvoiceRequest, type InvoiceItem } from "@/api/services/invoiceService";
import clientService from "@/api/services/clientService";
import projectService from "@/api/services/projectService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function CreateInvoicePage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isLoadingClients, setIsLoadingClients] = useState(false);
	const [isLoadingProjects, setIsLoadingProjects] = useState(false);
	const [clients, setClients] = useState<any[]>([]);
	const [projects, setProjects] = useState<any[]>([]);

	const [formData, setFormData] = useState<CreateInvoiceRequest>({
		invoiceNumber: "",
		invoiceDate: new Date().toISOString().split('T')[0],
		dueDate: "",
		status: "draft",
		clientId: null,
		projectId: null,
		subtotal: 0,
		taxRate: 0,
		taxAmount: 0,
		discount: 0,
		totalAmount: 0,
		currency: "USD",
		description: "",
		items: [],
		notes: "",
	});

	const [items, setItems] = useState<InvoiceItem[]>([
		{ description: "", quantity: 1, rate: 0, amount: 0 }
	]);

	useEffect(() => {
		loadClients();
		loadProjects();
	}, []);

	useEffect(() => {
		calculateTotals();
	}, [items, formData.taxRate, formData.discount]);

	const loadClients = async () => {
		try {
			setIsLoadingClients(true);
			const response = await clientService.getClients({ limit: 1000 });
			if (response.success && response.data) {
				setClients(response.data);
			}
		} catch (error: any) {
			console.error("Error loading clients:", error);
			toast.error("Failed to load clients");
		} finally {
			setIsLoadingClients(false);
		}
	};

	const loadProjects = async () => {
		try {
			setIsLoadingProjects(true);
			const response = await projectService.getProjects({ limit: 1000 });
			if (response.success && response.data) {
				setProjects(response.data);
			}
		} catch (error: any) {
			console.error("Error loading projects:", error);
		} finally {
			setIsLoadingProjects(false);
		}
	};

	const calculateTotals = () => {
		const subtotal = items.reduce((sum, item) => sum + (item.amount || 0), 0);
		const taxAmount = subtotal * (formData.taxRate || 0) / 100;
		const totalAmount = subtotal + taxAmount - (formData.discount || 0);

		setFormData(prev => ({
			...prev,
			subtotal,
			taxAmount,
			totalAmount: Math.max(0, totalAmount)
		}));
	};

	const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
		const updatedItems = [...items];
		updatedItems[index] = {
			...updatedItems[index],
			[field]: value
		};

		// Calculate amount for this item
		if (field === 'quantity' || field === 'rate') {
			const quantity = field === 'quantity' ? parseFloat(value) || 0 : updatedItems[index].quantity || 0;
			const rate = field === 'rate' ? parseFloat(value) || 0 : updatedItems[index].rate || 0;
			updatedItems[index].amount = quantity * rate;
		}

		setItems(updatedItems);
	};

	const handleAddItem = () => {
		setItems([...items, { description: "", quantity: 1, rate: 0, amount: 0 }]);
	};

	const handleRemoveItem = (index: number) => {
		if (items.length > 1) {
			setItems(items.filter((_, i) => i !== index));
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Validation
		if (!formData.invoiceNumber || !formData.invoiceDate || !formData.dueDate) {
			toast.error("Please fill in all required fields");
			return;
		}

		if (new Date(formData.invoiceDate) > new Date(formData.dueDate)) {
			toast.error("Due date must be after invoice date");
			return;
		}

		// Filter out empty items
		const validItems = items.filter(item => item.description.trim() && item.quantity > 0 && item.rate > 0);

		if (validItems.length === 0) {
			toast.error("Please add at least one invoice item");
			return;
		}

		try {
			setIsSubmitting(true);
			const submitData: CreateInvoiceRequest = {
				...formData,
				items: validItems,
			};
			const response = await invoiceService.createInvoice(submitData);
			toast.success("Invoice created successfully");
			const created = response.data;
			if (created?.id || created?.invoiceId) {
				navigate(`/finance/invoices/${created.id ?? created.invoiceId}`);
			} else {
				navigate("/finance/invoices");
			}
		} catch (error: any) {
			console.error("Error creating invoice:", error);
			toast.error(error.message || "Failed to create invoice");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Create Invoice</h1>
					<Text className="text-gray-600 mt-1">
						Generate a new invoice for your client
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/finance/invoices")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Invoices
				</Button>
			</div>

			<form onSubmit={handleSubmit}>
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Invoice Form */}
					<div className="lg:col-span-2">
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:document-add-bold-duotone" size={20} />
									Invoice Details
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-6">
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<Label htmlFor="invoice-number">Invoice Number <span className="text-destructive">*</span></Label>
										<Input
											id="invoice-number"
											placeholder="INV-2024-001"
											value={formData.invoiceNumber}
											onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
											required
										/>
									</div>
									<div>
										<Label htmlFor="invoice-date">Invoice Date <span className="text-destructive">*</span></Label>
										<Input
											id="invoice-date"
											type="date"
											value={formData.invoiceDate}
											onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
											required
										/>
									</div>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<Label htmlFor="due-date">Due Date <span className="text-destructive">*</span></Label>
										<Input
											id="due-date"
											type="date"
											value={formData.dueDate}
											onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
											required
										/>
									</div>
									<div>
										<Label htmlFor="status">Status</Label>
										<Select
											value={formData.status}
											onValueChange={(value: any) => setFormData({ ...formData, status: value })}
										>
											<SelectTrigger id="status">
												<SelectValue placeholder="Select status" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="draft">Draft</SelectItem>
												<SelectItem value="sent">Sent</SelectItem>
												<SelectItem value="paid">Paid</SelectItem>
												<SelectItem value="overdue">Overdue</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<Label htmlFor="client">Client</Label>
										<Select
											value={formData.clientId?.toString() || "none"}
											onValueChange={(value) => setFormData({ ...formData, clientId: value === "none" ? null : parseInt(value) })}
										>
											<SelectTrigger id="client">
												<SelectValue placeholder="Select client" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="none">None</SelectItem>
												{clients.map((client) => {
													const clientId = client.id || client.dbId;
													if (!clientId) return null;
													return (
														<SelectItem key={clientId} value={clientId.toString()}>
															{client.name} {client.company ? `- ${client.company}` : ""}
														</SelectItem>
													);
												})}
											</SelectContent>
										</Select>
									</div>
									<div>
										<Label htmlFor="project">Project</Label>
										<Select
											value={formData.projectId?.toString() || "none"}
											onValueChange={(value) => setFormData({ ...formData, projectId: value === "none" ? null : parseInt(value) })}
										>
											<SelectTrigger id="project">
												<SelectValue placeholder="Select project" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="none">None</SelectItem>
												{projects.map((project) => {
													const projectId = project.id || project.dbId;
													if (!projectId) return null;
													return (
														<SelectItem key={projectId} value={projectId.toString()}>
															{project.name}
														</SelectItem>
													);
												})}
											</SelectContent>
										</Select>
									</div>
								</div>

								<div>
									<Label htmlFor="description">Description</Label>
									<Textarea
										id="description"
										placeholder="Enter invoice description..."
										value={formData.description || ""}
										onChange={(e) => setFormData({ ...formData, description: e.target.value })}
									/>
								</div>

								{/* Invoice Items */}
								<div>
									<Label>Invoice Items</Label>
									<div className="space-y-4 mt-2">
										{items.map((item, index) => (
											<div key={index} className="grid grid-cols-12 gap-4 items-end">
												<div className="col-span-5">
													<Label htmlFor={`item-${index}`}>Item Description</Label>
													<Input
														id={`item-${index}`}
														placeholder="Service or product description"
														value={item.description}
														onChange={(e) => handleItemChange(index, 'description', e.target.value)}
													/>
												</div>
												<div className="col-span-2">
													<Label htmlFor={`qty-${index}`}>Quantity</Label>
													<Input
														id={`qty-${index}`}
														type="number"
														placeholder="1"
														min="0"
														step="0.01"
														value={item.quantity}
														onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
													/>
												</div>
												<div className="col-span-2">
													<Label htmlFor={`rate-${index}`}>Rate</Label>
													<Input
														id={`rate-${index}`}
														type="number"
														placeholder="0.00"
														min="0"
														step="0.01"
														value={item.rate}
														onChange={(e) => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)}
													/>
												</div>
												<div className="col-span-2">
													<Label htmlFor={`amount-${index}`}>Amount</Label>
													<Input
														id={`amount-${index}`}
														type="number"
														placeholder="0.00"
														readOnly
														value={item.amount.toFixed(2)}
													/>
												</div>
												<div className="col-span-1">
													<Button
														type="button"
														variant="outline"
														size="sm"
														onClick={() => handleRemoveItem(index)}
														disabled={items.length === 1}
													>
														<Icon icon="solar:trash-bin-trash-bold-duotone" size={16} />
													</Button>
												</div>
											</div>
										))}
									</div>
									<Button
										type="button"
										variant="outline"
										className="mt-2"
										onClick={handleAddItem}
									>
										<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
										Add Item
									</Button>
								</div>

								<div className="flex justify-end gap-3">
									<Button
										type="button"
										variant="outline"
										onClick={() => navigate("/finance/invoices")}
									>
										Cancel
									</Button>
									<Button type="submit" disabled={isSubmitting}>
										{isSubmitting ? "Creating..." : "Create Invoice"}
									</Button>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Invoice Summary */}
					<div>
						<Card>
							<CardHeader>
								<CardTitle>Invoice Summary</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="space-y-4">
									<div>
										<Label htmlFor="tax-rate">Tax Rate (%)</Label>
										<Input
											id="tax-rate"
											type="number"
											min="0"
											max="100"
											step="0.01"
											value={formData.taxRate || 0}
											onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })}
										/>
									</div>
									<div>
										<Label htmlFor="discount">Discount</Label>
										<Input
											id="discount"
											type="number"
											min="0"
											step="0.01"
											value={formData.discount || 0}
											onChange={(e) => setFormData({ ...formData, discount: parseFloat(e.target.value) || 0 })}
										/>
									</div>
								</div>
								<div className="border-t pt-4 space-y-2">
									<div className="flex justify-between">
										<Text>Subtotal:</Text>
										<Text className="font-semibold">{formatCurrency(formData.subtotal)}</Text>
									</div>
									<div className="flex justify-between">
										<Text>Tax ({formData.taxRate || 0}%):</Text>
										<Text className="font-semibold">{formatCurrency(formData.taxAmount)}</Text>
									</div>
									<div className="flex justify-between">
										<Text>Discount:</Text>
										<Text className="font-semibold">{formatCurrency(formData.discount)}</Text>
									</div>
									<div className="border-t pt-2">
										<div className="flex justify-between">
											<Text className="font-bold text-lg">Total:</Text>
											<Text className="font-bold text-lg">{formatCurrency(formData.totalAmount)}</Text>
										</div>
									</div>
								</div>
							</CardContent>
						</Card>
					</div>
				</div>
			</form>
		</div>
	);
}

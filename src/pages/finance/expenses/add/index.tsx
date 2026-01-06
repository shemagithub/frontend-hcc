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
import expenseService, { type CreateExpenseRequest } from "@/api/services/expenseService";
import projectService from "@/api/services/projectService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

const expenseCategories = [
	'Personnel',
	'Transport & Fuel',
	'Field Activities',
	'Consultants',
	'Materials',
	'Equipment',
	'Other'
] as const;

export default function AddExpensePage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isLoadingProjects, setIsLoadingProjects] = useState(false);
	const [projects, setProjects] = useState<any[]>([]);

	const [formData, setFormData] = useState<CreateExpenseRequest>({
		category: 'Other',
		description: "",
		amount: 0,
		currency: "USD",
		expenseDate: new Date().toISOString().split('T')[0],
		status: "pending",
		projectId: null,
		vendor: null,
		invoiceNumber: null,
		receiptPath: null,
	});

	useEffect(() => {
		loadProjects();
	}, []);

	const loadProjects = async () => {
		try {
			setIsLoadingProjects(true);
			const response = await projectService.getProjects({ limit: 1000 });
			if (response.success && response.data) {
				setProjects(response.data);
			}
		} catch (error: any) {
			console.error("Error loading projects:", error);
			toast.error("Failed to load projects");
		} finally {
			setIsLoadingProjects(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Validation
		if (!formData.category || !formData.description || !formData.amount || !formData.expenseDate) {
			toast.error("Please fill in all required fields");
			return;
		}

		if (formData.amount <= 0) {
			toast.error("Amount must be greater than 0");
			return;
		}

		try {
			setIsSubmitting(true);
			await expenseService.createExpense(formData);
			toast.success("Expense created successfully");
			navigate("/finance/expenses");
		} catch (error: any) {
			console.error("Error creating expense:", error);
			toast.error(error.message || "Failed to create expense");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Add Expense</h1>
					<Text className="text-gray-600 mt-1">
						Record a new business expense
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/finance/expenses")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Expenses
				</Button>
			</div>

			<form onSubmit={handleSubmit}>
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					{/* Expense Form */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:receipt-add-bold-duotone" size={20} />
								Expense Details
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-6">
							<div>
								<Label htmlFor="category">
									Category <span className="text-destructive">*</span>
								</Label>
								<Select
									value={formData.category}
									onValueChange={(value: any) => setFormData({ ...formData, category: value })}
								>
									<SelectTrigger id="category">
										<SelectValue placeholder="Select category" />
									</SelectTrigger>
									<SelectContent>
										{expenseCategories.map((category) => (
											<SelectItem key={category} value={category}>
												{category}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div>
								<Label htmlFor="description">
									Description <span className="text-destructive">*</span>
								</Label>
								<Textarea
									id="description"
									placeholder="Enter expense description..."
									value={formData.description || ""}
									onChange={(e) => setFormData({ ...formData, description: e.target.value })}
									required
									rows={3}
								/>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<Label htmlFor="amount">
										Amount <span className="text-destructive">*</span>
									</Label>
									<Input
										id="amount"
										type="number"
										placeholder="0.00"
										min="0"
										step="0.01"
										value={formData.amount || ""}
										onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
										required
									/>
								</div>
								<div>
									<Label htmlFor="expense-date">
										Expense Date <span className="text-destructive">*</span>
									</Label>
									<Input
										id="expense-date"
										type="date"
										value={formData.expenseDate}
										onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
										required
									/>
								</div>
							</div>

							<div>
								<Label htmlFor="project">Project</Label>
								<Select
									value={formData.projectId?.toString() || "placeholder"}
									onValueChange={(value) => setFormData({ ...formData, projectId: value === "placeholder" ? null : parseInt(value) })}
								>
									<SelectTrigger id="project">
										<SelectValue placeholder="Select project" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="placeholder">None</SelectItem>
										{projects.map((project) => (
											<SelectItem key={project.id || project.dbId} value={(project.id || project.dbId)?.toString() || ""}>
												{project.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div>
								<Label htmlFor="vendor">Vendor/Supplier</Label>
								<Input
									id="vendor"
									placeholder="Enter vendor name"
									value={formData.vendor || ""}
									onChange={(e) => setFormData({ ...formData, vendor: e.target.value || null })}
								/>
							</div>

							<div>
								<Label htmlFor="invoice-number">Invoice Number</Label>
								<Input
									id="invoice-number"
									placeholder="Enter invoice number (optional)"
									value={formData.invoiceNumber || ""}
									onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value || null })}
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
										<SelectItem value="pending">Pending</SelectItem>
										<SelectItem value="approved">Approved</SelectItem>
										<SelectItem value="rejected">Rejected</SelectItem>
									</SelectContent>
								</Select>
							</div>

							<div>
								<Label htmlFor="receipt">Receipt Upload</Label>
								<Input
									id="receipt"
									type="file"
									accept="image/*,.pdf"
									onChange={(e) => {
										// File upload handling can be added later
										// For now, just a placeholder
										if (e.target.files && e.target.files[0]) {
											toast.info("File upload feature coming soon. Please note the file location for now.");
										}
									}}
								/>
								<Text variant="body2" className="text-gray-500 mt-1">
									File upload feature coming soon
								</Text>
							</div>

							<div className="flex justify-end gap-3 pt-4">
								<Button type="button" variant="outline" onClick={() => navigate("/finance/expenses")}>
									Cancel
								</Button>
								<Button type="submit" disabled={isSubmitting}>
									{isSubmitting ? (
										<>
											<Icon icon="solar:loading-circle-bold-duotone" size={18} className="mr-2 animate-spin" />
											Creating...
										</>
									) : (
										<>
											<Icon icon="solar:receipt-add-bold-duotone" size={18} className="mr-2" />
											Add Expense
										</>
									)}
								</Button>
							</div>
						</CardContent>
					</Card>

					{/* Expense Summary */}
					<Card>
						<CardHeader>
							<CardTitle>Expense Summary</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="p-4 bg-gray-50 rounded-lg">
								<Text className="font-semibold mb-2">Expense Information</Text>
								<div className="space-y-2">
									<div className="flex justify-between">
										<Text variant="body2">Category:</Text>
										<Text variant="body2" className="font-semibold">{formData.category}</Text>
									</div>
									<div className="flex justify-between">
										<Text variant="body2">Amount:</Text>
										<Text variant="body2" className="font-semibold">{formatCurrency(formData.amount || 0)}</Text>
									</div>
									<div className="flex justify-between">
										<Text variant="body2">Date:</Text>
										<Text variant="body2" className="font-semibold">
											{formData.expenseDate ? new Date(formData.expenseDate).toLocaleDateString() : 'Not set'}
										</Text>
									</div>
									<div className="flex justify-between">
										<Text variant="body2">Status:</Text>
										<Text variant="body2" className="font-semibold capitalize">{formData.status}</Text>
									</div>
									{formData.projectId && (
										<div className="flex justify-between">
											<Text variant="body2">Project:</Text>
											<Text variant="body2" className="font-semibold">
												{projects.find(p => (p.id || p.dbId) === formData.projectId)?.name || 'Unknown'}
											</Text>
										</div>
									)}
								</div>
							</div>

							<div className="space-y-3">
								<Text className="font-semibold">Expense Categories</Text>
								<div className="space-y-2">
									{expenseCategories.map((category) => (
										<div key={category} className="flex items-center gap-2">
											<div className={`w-2 h-2 rounded-full ${
												category === formData.category ? 'bg-primary' : 'bg-gray-300'
											}`} />
											<Text variant="body2">{category}</Text>
										</div>
									))}
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</form>
		</div>
	);
}

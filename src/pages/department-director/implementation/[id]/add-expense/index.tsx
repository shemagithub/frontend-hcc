import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { toast } from "sonner";
import expenseService, { type CreateExpenseRequest } from "@/api/services/expenseService";
import projectService, { type Project } from "@/api/services/projectService";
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
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [project, setProject] = useState<Project | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	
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
		if (id) {
			loadProject();
		}
	}, [id]);

	const loadProject = async () => {
		try {
			setIsLoading(true);
			if (id) {
				const projectResponse = await projectService.getProjectById(id);
				if (projectResponse.success && projectResponse.data) {
					const projectData = projectResponse.data;
					setProject(projectData);
					setFormData(prev => ({
						...prev,
						projectId: projectData.dbId || parseInt(projectData.id || "0"),
					}));
				}
			}
		} catch (error: any) {
			console.error("Error loading project:", error);
			toast.error("Failed to load project");
		} finally {
			setIsLoading(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!formData.category || !formData.description || !formData.amount || !formData.expenseDate) {
			toast.error("Please fill in all required fields");
			return;
		}

		if (formData.amount <= 0) {
			toast.error("Amount must be greater than 0");
			return;
		}

		if (!formData.projectId) {
			toast.error("Project ID is required");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await expenseService.createExpense(formData);
			
			if (response.success) {
				toast.success("Expense created successfully");
				window.dispatchEvent(new Event('expenseCreated'));
				navigate(`/department-director/implementation/${id}?tab=financial`);
			} else {
				toast.error(response.message || "Failed to create expense");
			}
		} catch (error: any) {
			console.error("Error creating expense:", error);
			toast.error(error.message || "Failed to create expense");
		} finally {
			setIsSubmitting(false);
		}
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
			</div>
		);
	}

	return (
		<div className="container mx-auto py-6 space-y-6 max-w-4xl">
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<div>
							<CardTitle>Add New Expense</CardTitle>
							<CardDescription>
								Record a new expense for {project?.name || "this project"}
							</CardDescription>
						</div>
						<Button
							variant="ghost"
							onClick={() => navigate(`/department-director/implementation/${id}`)}
						>
							<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
							Back
						</Button>
					</div>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-6">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="category">Category *</Label>
								<Select
									value={formData.category}
									onValueChange={(value: any) => setFormData({ ...formData, category: value })}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{expenseCategories.map((cat) => (
											<SelectItem key={cat} value={cat}>{cat}</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="amount">Amount *</Label>
								<Input
									id="amount"
									type="number"
									min="0"
									step="0.01"
									value={formData.amount || ""}
									onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
									required
								/>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Description *</Label>
							<Textarea
								id="description"
								value={formData.description}
								onChange={(e) => setFormData({ ...formData, description: e.target.value })}
								rows={4}
								required
							/>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="expenseDate">Expense Date *</Label>
								<Input
									id="expenseDate"
									type="date"
									value={formData.expenseDate}
									onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="status">Status *</Label>
								<Select
									value={formData.status}
									onValueChange={(value: any) => setFormData({ ...formData, status: value })}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="draft">Draft</SelectItem>
										<SelectItem value="pending">Pending</SelectItem>
										<SelectItem value="approved">Approved</SelectItem>
										<SelectItem value="rejected">Rejected</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="vendor">Vendor</Label>
								<Input
									id="vendor"
									value={formData.vendor || ""}
									onChange={(e) => setFormData({ ...formData, vendor: e.target.value || null })}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="invoiceNumber">Invoice Number</Label>
								<Input
									id="invoiceNumber"
									value={formData.invoiceNumber || ""}
									onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value || null })}
								/>
							</div>
						</div>

						<div className="flex justify-end gap-4 pt-4">
							<Button
								type="button"
								variant="outline"
								onClick={() => navigate(`/department-director/implementation/${id}`)}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? (
									<>
										<Icon icon="solar:loading-circle-bold-duotone" size={16} className="mr-2 animate-spin" />
										Creating...
									</>
								) : (
									<>
										<Icon icon="solar:check-circle-bold-duotone" size={16} className="mr-2" />
										Create Expense
									</>
								)}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}

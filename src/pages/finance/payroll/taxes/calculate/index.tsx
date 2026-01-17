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
import { Badge } from "@/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Checkbox } from "@/ui/checkbox";
import { toast } from "sonner";
import taxManagementService, { type CreateTaxRequest } from "@/api/services/taxManagementService";
import salaryPaymentService from "@/api/services/salaryPaymentService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

interface TaxCalculation {
	taxType: string;
	taxName: string;
	percentage: number;
	amount: number;
	dueDate: string;
	filingForm: string;
	selected: boolean;
}

const TAX_TYPES = [
	{ value: "federal_income", label: "Federal Income Tax", percentage: 7.1, form: "Form 941" },
	{ value: "state_income", label: "State Income Tax", percentage: 2.7, form: "State Tax Return" },
	{ value: "social_security", label: "Social Security (6.2%)", percentage: 6.2, form: "Form 941" },
	{ value: "medicare", label: "Medicare (1.45%)", percentage: 1.45, form: "Form 941" },
	{ value: "additional_medicare", label: "Additional Medicare (0.9%)", percentage: 0.9, form: "Form 941" },
	{ value: "futa", label: "Unemployment Tax (FUTA)", percentage: 0.6, form: "Form 940" },
	{ value: "suta", label: "State Unemployment (SUTA)", percentage: 1.0, form: "State Tax Return" },
];

export default function CalculateTaxesPage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isCalculating, setIsCalculating] = useState(false);
	const [taxCalculations, setTaxCalculations] = useState<TaxCalculation[]>([]);
	const [formData, setFormData] = useState({
		taxPeriod: "",
		basePayroll: 0,
		dueDate: "",
		description: "",
		notes: "",
	});

	useEffect(() => {
		// Initialize tax calculations
		const initialCalculations = TAX_TYPES.map((tax) => ({
			taxType: tax.value,
			taxName: tax.label,
			percentage: tax.percentage,
			amount: 0,
			dueDate: "",
			filingForm: tax.form,
			selected: false,
		}));
		setTaxCalculations(initialCalculations);
	}, []);

	useEffect(() => {
		if (formData.basePayroll > 0) {
			calculateTaxes();
		}
	}, [formData.basePayroll]);

	const calculateTaxes = () => {
		const updatedCalculations = taxCalculations.map((calc) => {
			const amount = (formData.basePayroll * calc.percentage) / 100;
			// Calculate due date (typically end of quarter for most taxes)
			const dueDate = formData.taxPeriod
				? new Date(`${formData.taxPeriod}-01`).toISOString().split('T')[0]
				: "";
			return {
				...calc,
				amount,
				dueDate,
			};
		});
		setTaxCalculations(updatedCalculations);
	};

	const handleCalculate = async () => {
		if (!formData.taxPeriod) {
			toast.error("Please enter a tax period");
			return;
		}

		if (formData.basePayroll <= 0) {
			toast.error("Please enter a valid base payroll amount");
			return;
		}

		try {
			setIsCalculating(true);
			// Try to get actual payroll data for the period
			const response = await salaryPaymentService.getSalaryPayments({
				paymentPeriod: formData.taxPeriod,
				limit: 1000,
			});

			if (response?.success && response?.data) {
				const payments = response.data || [];
				const totalBaseSalary = payments.reduce(
					(sum: number, payment: any) => sum + (payment.baseSalary || 0),
					0
				);
				setFormData((prev) => ({ ...prev, basePayroll: totalBaseSalary }));
				toast.success("Calculated taxes based on actual payroll data");
			} else {
				calculateTaxes();
			}
		} catch (error: any) {
			console.error("Error calculating taxes:", error);
			// Fallback to manual calculation
			calculateTaxes();
		} finally {
			setIsCalculating(false);
		}
	};

	const handleSelectAll = (selected: boolean) => {
		setTaxCalculations((prev) => prev.map((tax) => ({ ...tax, selected })));
	};

	const handleSelectTax = (taxType: string, selected: boolean) => {
		setTaxCalculations((prev) =>
			prev.map((tax) => (tax.taxType === taxType ? { ...tax, selected } : tax))
		);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!formData.taxPeriod || !formData.dueDate) {
			toast.error("Please fill in tax period and due date");
			return;
		}

		const selectedTaxes = taxCalculations.filter((tax) => tax.selected);
		if (selectedTaxes.length === 0) {
			toast.error("Please select at least one tax to create");
			return;
		}

		try {
			setIsSubmitting(true);
			const promises = selectedTaxes.map((tax) =>
				taxManagementService.createTax({
					taxType: tax.taxType as any,
					taxName: tax.taxName,
					taxPeriod: formData.taxPeriod,
					dueDate: tax.dueDate || formData.dueDate,
					amount: tax.amount,
					percentage: tax.percentage,
					currency: "USD",
					status: "pending",
					filingForm: tax.filingForm,
					filingStatus: "not_filed",
					description: formData.description || null,
					notes: formData.notes || null,
				})
			);

			await Promise.all(promises);
			toast.success(`Successfully created ${selectedTaxes.length} tax record(s)`);
			navigate("/finance/payroll/taxes");
		} catch (error: any) {
			console.error("Error creating taxes:", error);
			toast.error(error.message || "Failed to create tax records");
		} finally {
			setIsSubmitting(false);
		}
	};

	const selectedCount = taxCalculations.filter((tax) => tax.selected).length;
	const totalTaxAmount = taxCalculations
		.filter((tax) => tax.selected)
		.reduce((sum, tax) => sum + tax.amount, 0);

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Calculate Taxes</h1>
					<Text className="text-gray-600 mt-1">
						Calculate and create tax records for payroll
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/finance/payroll/taxes")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Taxes
				</Button>
			</div>

			<form onSubmit={handleSubmit}>
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Tax Calculation Details */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:calculator-bold-duotone" size={20} />
								Calculation Details
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<Label htmlFor="taxPeriod">Tax Period *</Label>
								<Input
									id="taxPeriod"
									value={formData.taxPeriod}
									onChange={(e) => setFormData({ ...formData, taxPeriod: e.target.value })}
									placeholder="e.g., 2024-01"
									required
								/>
							</div>

							<div>
								<Label htmlFor="basePayroll">Base Payroll Amount *</Label>
								<Input
									id="basePayroll"
									type="number"
									step="0.01"
									min="0"
									value={formData.basePayroll}
									onChange={(e) => setFormData({ ...formData, basePayroll: parseFloat(e.target.value) || 0 })}
									placeholder="0.00"
									required
								/>
							</div>

							<div>
								<Label htmlFor="dueDate">Default Due Date *</Label>
								<Input
									id="dueDate"
									type="date"
									value={formData.dueDate}
									onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
									required
								/>
							</div>

							<Button
								type="button"
								variant="outline"
								onClick={handleCalculate}
								disabled={isCalculating || !formData.taxPeriod}
								className="w-full"
							>
								{isCalculating ? (
									<>
										<Icon icon="solar:loading-circle-bold-duotone" size={18} className="mr-2 animate-spin" />
										Calculating...
									</>
								) : (
									<>
										<Icon icon="solar:calculator-bold-duotone" size={18} className="mr-2" />
										Calculate from Payroll
									</>
								)}
							</Button>

							<div>
								<Label htmlFor="description">Description (Optional)</Label>
								<Textarea
									id="description"
									value={formData.description}
									onChange={(e) => setFormData({ ...formData, description: e.target.value })}
									placeholder="Tax calculation description"
									rows={3}
								/>
							</div>

							<div>
								<Label htmlFor="notes">Notes (Optional)</Label>
								<Textarea
									id="notes"
									value={formData.notes}
									onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
									placeholder="Internal notes"
									rows={2}
								/>
							</div>
						</CardContent>
					</Card>

					{/* Tax Calculations */}
					<Card className="lg:col-span-2">
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:receipt-bold-duotone" size={20} />
									Tax Calculations
								</CardTitle>
								<div className="flex items-center gap-2">
									<Checkbox
										checked={selectedCount === taxCalculations.length && taxCalculations.length > 0}
										onCheckedChange={handleSelectAll}
									/>
									<Text variant="body2">Select All</Text>
								</div>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{taxCalculations.length === 0 ? (
									<div className="text-center py-8">
										<Text className="text-gray-500">No tax calculations available</Text>
									</div>
								) : (
									<div className="max-h-[600px] overflow-y-auto">
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead className="w-12">
														<Checkbox
															checked={selectedCount === taxCalculations.length && taxCalculations.length > 0}
															onCheckedChange={handleSelectAll}
														/>
													</TableHead>
													<TableHead>Tax Name</TableHead>
													<TableHead>Percentage</TableHead>
													<TableHead>Amount</TableHead>
													<TableHead>Due Date</TableHead>
													<TableHead>Filing Form</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{taxCalculations.map((tax) => (
													<TableRow key={tax.taxType}>
														<TableCell>
															<Checkbox
																checked={tax.selected}
																onCheckedChange={(checked) => handleSelectTax(tax.taxType, checked as boolean)}
															/>
														</TableCell>
														<TableCell className="font-medium">{tax.taxName}</TableCell>
														<TableCell>{tax.percentage}%</TableCell>
														<TableCell className="font-semibold text-red-600">
															{formatCurrency(tax.amount)}
														</TableCell>
														<TableCell>
															{tax.dueDate ? new Date(tax.dueDate).toLocaleDateString() : "N/A"}
														</TableCell>
														<TableCell>
															<Badge variant="outline">{tax.filingForm}</Badge>
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									</div>
								)}
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Summary and Submit */}
				<Card>
					<CardContent className="pt-6">
						<div className="flex items-center justify-between">
							<div>
								<Text className="text-lg font-semibold">
									{selectedCount} tax record(s) selected
								</Text>
								<Text className="text-2xl font-bold text-red-600 mt-2">
									Total: {formatCurrency(totalTaxAmount)}
								</Text>
							</div>
							<Button type="submit" size="lg" disabled={isSubmitting || selectedCount === 0}>
								{isSubmitting ? (
									<>
										<Icon icon="solar:loading-circle-bold-duotone" size={18} className="mr-2 animate-spin" />
										Creating...
									</>
								) : (
									<>
										<Icon icon="solar:check-circle-bold-duotone" size={18} className="mr-2" />
										Create Tax Records
									</>
								)}
							</Button>
						</div>
					</CardContent>
				</Card>
			</form>
		</div>
	);
}

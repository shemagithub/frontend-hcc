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
import salaryPaymentService, { type CreateSalaryPaymentRequest } from "@/api/services/salaryPaymentService";
import deductionService from "@/api/services/deductionService";
import bonusService from "@/api/services/bonusService";
import staffService from "@/api/services/staffService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

interface StaffSalaryData {
	staffId: number;
	staffName: string;
	baseSalary: number;
	bonuses: number;
	deductions: number;
	taxes: number;
	netSalary: number;
	selected: boolean;
}

export default function ProcessSalariesPage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [staff, setStaff] = useState<any[]>([]);
	const [staffSalaries, setStaffSalaries] = useState<StaffSalaryData[]>([]);
	const [formData, setFormData] = useState({
		paymentPeriod: "",
		paymentDate: new Date().toISOString().split('T')[0],
		currency: "USD",
		status: "pending" as const,
		paymentMethod: "" as any,
		referenceNumber: "",
		notes: "",
	});

	useEffect(() => {
		loadStaff();
	}, []);

	useEffect(() => {
		if (staffSalaries.length > 0 && formData.paymentPeriod) {
			calculateSalaries();
		}
	}, [formData.paymentPeriod]);

	const loadStaff = async () => {
		try {
			setIsLoading(true);
			const response = await staffService.getStaffList({ limit: 1000 });
			if (response?.success && response?.data) {
				const activeStaff = response.data.filter((s: any) => !s.status || s.status === "active");
				setStaff(activeStaff);
				// Initialize staff salaries with default values
				const initialSalaries = activeStaff.map((s: any) => ({
					staffId: s.id,
					staffName: `${s.firstName} ${s.lastName}`,
					baseSalary: 0,
					bonuses: 0,
					deductions: 0,
					taxes: 0,
					netSalary: 0,
					selected: false,
				}));
				setStaffSalaries(initialSalaries);
			}
		} catch (error: any) {
			console.error("Error loading staff:", error);
			toast.error("Failed to load staff");
		} finally {
			setIsLoading(false);
		}
	};

	const calculateSalaries = async () => {
		if (!formData.paymentPeriod || staffSalaries.length === 0) return;

		try {
			// Load deductions and bonuses for the period
			const deductionsResponse = await deductionService.getDeductions({
				paymentPeriod: formData.paymentPeriod,
				status: "active",
				limit: 1000,
			});

			const bonusesResponse = await bonusService.getBonuses({
				paymentPeriod: formData.paymentPeriod,
				status: "paid",
				limit: 1000,
			});

			// Calculate salaries for each staff member
			const updatedSalaries = staffSalaries.map((salary) => {
				// Get deductions for this staff member
				const deductionsData = deductionsResponse?.data || [];
				const staffDeductions = deductionsData.filter(
					(d: any) => d.staffId === salary.staffId
				);
				const totalDeductions = staffDeductions.reduce((sum: number, d: any) => sum + (d.amount || 0), 0);

				// Get bonuses for this staff member
				const bonusesData = bonusesResponse?.data || [];
				const staffBonuses = bonusesData.filter(
					(b: any) => b.staffId === salary.staffId
				);
				const totalBonuses = staffBonuses.reduce((sum: number, b: any) => sum + (b.amount || 0), 0);

				// Calculate taxes (simplified - 15% of base salary)
				const baseSalary = salary.baseSalary || 0;
				const taxes = baseSalary * 0.15;

				// Calculate net salary
				const netSalary = baseSalary + totalBonuses - totalDeductions - taxes;

				return {
					...salary,
					deductions: totalDeductions,
					bonuses: totalBonuses,
					taxes: taxes,
					netSalary: netSalary,
				};
			});

			setStaffSalaries(updatedSalaries);
		} catch (error: any) {
			console.error("Error calculating salaries:", error);
			toast.error("Failed to calculate salaries");
		}
	};

	const handleBaseSalaryChange = (staffId: number, value: number) => {
		setStaffSalaries((prev) =>
			prev.map((s) => {
				if (s.staffId === staffId) {
					const baseSalary = value;
					const taxes = baseSalary * 0.15;
					const netSalary = baseSalary + s.bonuses - s.deductions - taxes;
					return { ...s, baseSalary, taxes, netSalary };
				}
				return s;
			})
		);
	};

	const handleSelectAll = (selected: boolean) => {
		setStaffSalaries((prev) => prev.map((s) => ({ ...s, selected })));
	};

	const handleSelectStaff = (staffId: number, selected: boolean) => {
		setStaffSalaries((prev) =>
			prev.map((s) => (s.staffId === staffId ? { ...s, selected } : s))
		);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!formData.paymentPeriod || !formData.paymentDate) {
			toast.error("Please fill in payment period and date");
			return;
		}

		const selectedSalaries = staffSalaries.filter((s) => s.selected);
		if (selectedSalaries.length === 0) {
			toast.error("Please select at least one staff member");
			return;
		}

		try {
			setIsSubmitting(true);
			const promises = selectedSalaries.map((salary) =>
				salaryPaymentService.createSalaryPayment({
					staffId: salary.staffId,
					paymentPeriod: formData.paymentPeriod,
					paymentDate: formData.paymentDate,
					baseSalary: salary.baseSalary,
					bonuses: salary.bonuses,
					deductions: salary.deductions,
					taxes: salary.taxes,
					netSalary: salary.netSalary,
					currency: formData.currency,
					status: formData.status,
					paymentMethod: formData.paymentMethod || null,
					referenceNumber: formData.referenceNumber || null,
					notes: formData.notes || null,
				})
			);

			await Promise.all(promises);
			toast.success(`Successfully processed ${selectedSalaries.length} salary payment(s)`);
			navigate("/finance/payroll/salaries");
		} catch (error: any) {
			console.error("Error processing salaries:", error);
			toast.error(error.message || "Failed to process salaries");
		} finally {
			setIsSubmitting(false);
		}
	};

	const selectedCount = staffSalaries.filter((s) => s.selected).length;
	const totalNetSalary = staffSalaries
		.filter((s) => s.selected)
		.reduce((sum, s) => sum + s.netSalary, 0);

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Process Salaries</h1>
					<Text className="text-gray-600 mt-1">
						Process salary payments for staff members
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/finance/payroll/salaries")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Salaries
				</Button>
			</div>

			<form onSubmit={handleSubmit}>
				<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
					{/* Payment Details */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:wallet-money-bold-duotone" size={20} />
								Payment Details
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<Label htmlFor="paymentPeriod">Payment Period *</Label>
								<Input
									id="paymentPeriod"
									value={formData.paymentPeriod}
									onChange={(e) => {
										setFormData({ ...formData, paymentPeriod: e.target.value });
									}}
									placeholder="e.g., 2024-01"
									required
								/>
							</div>

							<div>
								<Label htmlFor="paymentDate">Payment Date *</Label>
								<Input
									id="paymentDate"
									type="date"
									value={formData.paymentDate}
									onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
									required
								/>
							</div>

							<div>
								<Label htmlFor="paymentMethod">Payment Method</Label>
								<Select
									value={formData.paymentMethod || "all"}
									onValueChange={(value) => setFormData({ ...formData, paymentMethod: value === "all" ? null : value })}
								>
									<SelectTrigger>
										<SelectValue placeholder="Select payment method" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">Not specified</SelectItem>
										<SelectItem value="bank_transfer">Bank Transfer</SelectItem>
										<SelectItem value="check">Check</SelectItem>
										<SelectItem value="cash">Cash</SelectItem>
										<SelectItem value="other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>

							<div>
								<Label htmlFor="referenceNumber">Reference Number</Label>
								<Input
									id="referenceNumber"
									value={formData.referenceNumber}
									onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
									placeholder="Payment reference"
								/>
							</div>

							<div>
								<Label htmlFor="notes">Notes</Label>
								<Textarea
									id="notes"
									value={formData.notes}
									onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
									placeholder="Additional notes"
									rows={3}
								/>
							</div>
						</CardContent>
					</Card>

					{/* Staff Salaries */}
					<Card className="lg:col-span-2">
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:users-group-rounded-bold-duotone" size={20} />
									Staff Salaries
								</CardTitle>
								<div className="flex items-center gap-2">
									<Checkbox
										checked={selectedCount === staffSalaries.length && staffSalaries.length > 0}
										onCheckedChange={handleSelectAll}
									/>
									<Text variant="body2">Select All</Text>
								</div>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{staffSalaries.length === 0 ? (
									<div className="text-center py-8">
										<Text className="text-gray-500">No staff members found</Text>
									</div>
								) : (
									<div className="max-h-[600px] overflow-y-auto">
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead className="w-12">
														<Checkbox
															checked={selectedCount === staffSalaries.length && staffSalaries.length > 0}
															onCheckedChange={handleSelectAll}
														/>
													</TableHead>
													<TableHead>Staff Member</TableHead>
													<TableHead>Base Salary</TableHead>
													<TableHead>Bonuses</TableHead>
													<TableHead>Deductions</TableHead>
													<TableHead>Taxes</TableHead>
													<TableHead className="font-semibold">Net Salary</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{staffSalaries.map((salary) => (
													<TableRow key={salary.staffId}>
														<TableCell>
															<Checkbox
																checked={salary.selected}
																onCheckedChange={(checked) => handleSelectStaff(salary.staffId, checked as boolean)}
															/>
														</TableCell>
														<TableCell className="font-medium">{salary.staffName}</TableCell>
														<TableCell>
															<Input
																type="number"
																step="0.01"
																min="0"
																value={salary.baseSalary}
																onChange={(e) => handleBaseSalaryChange(salary.staffId, parseFloat(e.target.value) || 0)}
																className="w-32"
															/>
														</TableCell>
														<TableCell className="text-green-600">{formatCurrency(salary.bonuses)}</TableCell>
														<TableCell className="text-red-600">{formatCurrency(salary.deductions)}</TableCell>
														<TableCell className="text-red-600">{formatCurrency(salary.taxes)}</TableCell>
														<TableCell className="font-semibold text-green-600">{formatCurrency(salary.netSalary)}</TableCell>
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
									{selectedCount} staff member(s) selected
								</Text>
								<Text className="text-2xl font-bold text-green-600 mt-2">
									Total: {formatCurrency(totalNetSalary)}
								</Text>
							</div>
							<Button type="submit" size="lg" disabled={isSubmitting || selectedCount === 0}>
								{isSubmitting ? (
									<>
										<Icon icon="solar:loading-circle-bold-duotone" size={18} className="mr-2 animate-spin" />
										Processing...
									</>
								) : (
									<>
										<Icon icon="solar:check-circle-bold-duotone" size={18} className="mr-2" />
										Process Salaries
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

import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import taxManagementService, { type TaxManagement } from "@/api/services/taxManagementService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function TaxesPage() {
	const navigate = useNavigate();
	const [taxes, setTaxes] = useState<TaxManagement[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [stats, setStats] = useState({
		total: 0,
		totalPaid: 0,
		totalPending: 0,
		totalOverdue: 0,
		totalAmount: 0,
		byType: {} as Record<string, { count: number; amount: number }>,
	});
	const [filters, setFilters] = useState({
		taxType: "",
		taxPeriod: "",
		status: "",
		filingStatus: "",
		search: "",
	});

	useEffect(() => {
		loadData();
	}, [filters]);

	const loadData = async () => {
		try {
			setIsLoading(true);
			const params: any = {
				page: 1,
				limit: 100,
			};
			if (filters.taxType) params.taxType = filters.taxType;
			if (filters.taxPeriod) params.taxPeriod = filters.taxPeriod;
			if (filters.status) params.status = filters.status;
			if (filters.filingStatus) params.filingStatus = filters.filingStatus;
			if (filters.search) params.search = filters.search;

			const response = await taxManagementService.getTaxes(params);
			setTaxes(response?.data || []);
			if (response?.stats) {
				setStats(response.stats);
			}
		} catch (error: any) {
			console.error("Error loading taxes:", error);
			toast.error(error.message || "Failed to load taxes");
			setTaxes([]);
		} finally {
			setIsLoading(false);
		}
	};

	const { formatCurrency } = useCurrencyFormat();

	const getStatusColor = (status: string) => {
		switch (status) {
			case "paid":
				return "success";
			case "overdue":
				return "destructive";
			case "filed":
				return "info";
			case "pending":
				return "warning";
			default:
				return "default";
		}
	};

	const getFilingStatusColor = (status: string) => {
		switch (status) {
			case "filed":
				return "success";
			case "pending":
				return "warning";
			case "not_filed":
				return "destructive";
			default:
				return "default";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Payroll Taxes</h1>
					<Text className="text-gray-600 mt-1">
						Manage tax calculations and compliance
					</Text>
				</div>
				<Button onClick={() => navigate("/finance/payroll/taxes/calculate")}>
					<Icon icon="solar:calculator-bold-duotone" size={18} className="mr-2" />
					Calculate Taxes
				</Button>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Taxes</CardTitle>
						<Icon icon="solar:receipt-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{formatCurrency(stats.totalAmount)}</div>
						<Text variant="body2" className="text-red-600">
							This month
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Federal Tax</CardTitle>
						<Icon icon="solar:flag-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							{formatCurrency(stats.byType?.federal_income?.amount || 0)}
						</div>
						<Text variant="body2" className="text-blue-600">
							Federal income tax
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">State Tax</CardTitle>
						<Icon icon="solar:buildings-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{formatCurrency(stats.byType?.state_income?.amount || 0)}
						</div>
						<Text variant="body2" className="text-green-600">
							State income tax
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Social Security</CardTitle>
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">
							{formatCurrency(stats.byType?.social_security?.amount || 0)}
						</div>
						<Text variant="body2" className="text-purple-600">
							SS & Medicare
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="pt-6">
					<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
						<Input
							placeholder="Search taxes..."
							value={filters.search}
							onChange={(e) => setFilters({ ...filters, search: e.target.value })}
						/>
						<Select value={filters.taxType || "all"} onValueChange={(value) => setFilters({ ...filters, taxType: value === "all" ? "" : value })}>
							<SelectTrigger>
								<SelectValue placeholder="All Types" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Types</SelectItem>
								<SelectItem value="federal_income">Federal Income</SelectItem>
								<SelectItem value="state_income">State Income</SelectItem>
								<SelectItem value="social_security">Social Security</SelectItem>
								<SelectItem value="medicare">Medicare</SelectItem>
								<SelectItem value="futa">FUTA</SelectItem>
								<SelectItem value="suta">SUTA</SelectItem>
								<SelectItem value="other">Other</SelectItem>
							</SelectContent>
						</Select>
						<Input
							placeholder="Tax Period (e.g., 2024-01)"
							value={filters.taxPeriod}
							onChange={(e) => setFilters({ ...filters, taxPeriod: e.target.value })}
						/>
						<Select value={filters.status || "all"} onValueChange={(value) => setFilters({ ...filters, status: value === "all" ? "" : value })}>
							<SelectTrigger>
								<SelectValue placeholder="All Statuses" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Statuses</SelectItem>
								<SelectItem value="pending">Pending</SelectItem>
								<SelectItem value="paid">Paid</SelectItem>
								<SelectItem value="overdue">Overdue</SelectItem>
								<SelectItem value="filed">Filed</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Tax Breakdown */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:receipt-bold-duotone" size={20} />
						Tax Breakdown
					</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="text-center py-8">
							<Text>Loading taxes...</Text>
						</div>
					) : taxes.length === 0 ? (
						<div className="text-center py-8">
							<Text className="text-gray-500">No tax records found</Text>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Tax ID</TableHead>
									<TableHead>Tax Name</TableHead>
									<TableHead>Type</TableHead>
									<TableHead>Period</TableHead>
									<TableHead>Due Date</TableHead>
									<TableHead>Amount</TableHead>
									<TableHead>Percentage</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Filing Status</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{taxes.map((tax) => (
									<TableRow key={tax.id}>
										<TableCell className="font-medium">{tax.taxId}</TableCell>
										<TableCell className="font-medium">{tax.taxName}</TableCell>
										<TableCell>
											<Badge variant="outline">{tax.taxType.replace("_", " ")}</Badge>
										</TableCell>
										<TableCell>{tax.taxPeriod}</TableCell>
										<TableCell>{new Date(tax.dueDate).toLocaleDateString()}</TableCell>
										<TableCell className="font-semibold text-red-600">{formatCurrency(tax.amount)}</TableCell>
										<TableCell>{tax.percentage ? `${tax.percentage}%` : "N/A"}</TableCell>
										<TableCell>
											<Badge variant={getStatusColor(tax.status) as any}>
												{tax.status}
											</Badge>
										</TableCell>
										<TableCell>
											<Badge variant={getFilingStatusColor(tax.filingStatus) as any}>
												{tax.filingStatus.replace("_", " ")}
											</Badge>
										</TableCell>
										<TableCell>
											<Button variant="outline" size="sm">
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

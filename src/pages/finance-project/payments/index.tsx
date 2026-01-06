import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Input } from "@/ui/input";

// Mock data
const mockPayments = [
	{ id: 1, project: "WASAC Water Supply", supplier: "Consultant ABC", amount: 125000, invoice: "INV-001", dueDate: "2024-02-25", status: "Approved", paymentDate: null },
	{ id: 2, project: "RWB Infrastructure", supplier: "Transport Co", amount: 45000, invoice: "INV-002", dueDate: "2024-02-22", status: "Pending Approval", paymentDate: null },
	{ id: 3, project: "REMA Impact Study", supplier: "Field Services Ltd", amount: 85000, invoice: "INV-003", dueDate: "2024-02-20", status: "Paid", paymentDate: "2024-02-19" },
];

const advancePayments = [
	{ id: 1, project: "WASAC Water Supply", recipient: "Consultant ABC", amount: 50000, date: "2024-02-15", status: "Issued" },
];

export default function PaymentsPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState("all");

	const filteredPayments = mockPayments.filter(p => {
		const matchesSearch = p.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
			p.supplier.toLowerCase().includes(searchTerm.toLowerCase());
		
		if (activeTab === 'pending') return matchesSearch && p.status === "Pending Approval";
		if (activeTab === 'approved') return matchesSearch && p.status === "Approved";
		if (activeTab === 'paid') return matchesSearch && p.status === "Paid";
		return matchesSearch;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Payments & Invoices</h1>
					<Text className="text-gray-600 mt-1">
						Manage supplier payments, invoices, and advance payments
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/finance-project/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{mockPayments.filter(p => p.status === "Pending Approval" || p.status === "Approved").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting payment
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Amount</CardTitle>
						<Icon icon="solar:dollar-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							${(mockPayments.reduce((sum, p) => sum + p.amount, 0) / 1000).toFixed(0)}K
						</div>
						<Text variant="body2" className="text-muted-foreground">
							All payments
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Paid</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{mockPayments.filter(p => p.status === "Paid").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Completed
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Advance Payments</CardTitle>
						<Icon icon="solar:card-send-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">{advancePayments.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							Issued
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle>Payments & Invoices</CardTitle>
						<Input
							placeholder="Search payments..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="w-64"
						/>
					</div>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="all">All Payments</TabsTrigger>
							<TabsTrigger value="pending">Pending</TabsTrigger>
							<TabsTrigger value="approved">Approved</TabsTrigger>
							<TabsTrigger value="paid">Paid</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Supplier</TableHead>
										<TableHead>Invoice</TableHead>
										<TableHead>Amount</TableHead>
										<TableHead>Due Date</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Payment Date</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredPayments.map((payment) => (
										<TableRow key={payment.id}>
											<TableCell className="font-medium">{payment.project}</TableCell>
											<TableCell>{payment.supplier}</TableCell>
											<TableCell>{payment.invoice}</TableCell>
											<TableCell>${(payment.amount / 1000).toFixed(1)}K</TableCell>
											<TableCell>{new Date(payment.dueDate).toLocaleDateString()}</TableCell>
											<TableCell>
												<Badge variant={payment.status === "Paid" ? "default" : payment.status === "Approved" ? "secondary" : "outline"}>
													{payment.status}
												</Badge>
											</TableCell>
											<TableCell>{payment.paymentDate ? new Date(payment.paymentDate).toLocaleDateString() : "-"}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Advance Payments</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Project</TableHead>
								<TableHead>Recipient</TableHead>
								<TableHead>Amount</TableHead>
								<TableHead>Date</TableHead>
								<TableHead>Status</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{advancePayments.map((payment) => (
								<TableRow key={payment.id}>
									<TableCell className="font-medium">{payment.project}</TableCell>
									<TableCell>{payment.recipient}</TableCell>
									<TableCell>${(payment.amount / 1000).toFixed(1)}K</TableCell>
									<TableCell>{new Date(payment.date).toLocaleDateString()}</TableCell>
									<TableCell>
										<Badge variant="default">{payment.status}</Badge>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	);
}


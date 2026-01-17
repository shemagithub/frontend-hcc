import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import fieldReportService, { type FieldReport } from "@/api/services/fieldReportService";

export default function EmployeeFieldReportsPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");
	const [reports, setReports] = useState<FieldReport[]>([]);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		loadReports();
	}, []);

	const loadReports = async () => {
		try {
			setIsLoading(true);
			const params: any = {
				limit: 1000,
			};
			const response = await fieldReportService.getFieldReports(params);
			if (response.success && response.data) {
				setReports(Array.isArray(response.data) ? response.data : []);
			} else {
				setReports([]);
			}
		} catch (error: any) {
			console.error("Error loading field reports:", error);
			toast.error(error.message || "Failed to load field reports");
			setReports([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredReports = reports.filter(report => {
		const matchesSearch = !searchTerm || 
			report.siteLocation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			report.workPerformed?.toLowerCase().includes(searchTerm.toLowerCase()) ||
			report.projectName?.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesStatus = statusFilter === "all" || report.status === statusFilter;
		return matchesSearch && matchesStatus;
	});

	const getStatusLabel = (status: string) => {
		const statusMap: { [key: string]: string } = {
			draft: "Draft",
			submitted: "Submitted",
			reviewed: "Reviewed",
			approved: "Approved"
		};
		return statusMap[status] || status;
	};

	const getStatusVariant = (status: string) => {
		switch (status) {
			case 'approved':
				return 'success';
			case 'submitted':
			case 'reviewed':
				return 'warning';
			case 'draft':
				return 'secondary';
			default:
				return 'secondary';
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Field Reports</h1>
					<Text className="text-gray-600 mt-1">
						Manage your field and site reports
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Button onClick={() => navigate("/employee/field-reports/create")}>
						<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
						Create Field Report
					</Button>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Field Reports</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4 mb-4">
						<div className="flex items-center gap-4">
							<div className="flex-1">
								<Input
									placeholder="Search by location, work performed, or project..."
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
								/>
							</div>
							<div className="w-48">
								<Select value={statusFilter} onValueChange={setStatusFilter}>
									<SelectTrigger>
										<SelectValue placeholder="Filter by status" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Status</SelectItem>
										<SelectItem value="draft">Draft</SelectItem>
										<SelectItem value="submitted">Submitted</SelectItem>
										<SelectItem value="reviewed">Reviewed</SelectItem>
										<SelectItem value="approved">Approved</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
					</div>

					{isLoading ? (
						<div className="text-center py-8">
							<Icon icon="solar:loading-bold-duotone" className="h-6 w-6 animate-spin mx-auto mb-2" />
							<Text className="text-muted-foreground">Loading field reports...</Text>
						</div>
					) : filteredReports.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							<Icon icon="solar:document-text-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
							<p>No field reports found. Create your first report!</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Report ID</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Location</TableHead>
									<TableHead>Date</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredReports.map((report) => (
									<TableRow key={report.id || report.dbId}>
										<TableCell className="font-medium">{report.id}</TableCell>
										<TableCell>{report.projectName || "No project"}</TableCell>
										<TableCell>{report.siteLocation}</TableCell>
										<TableCell>
											{report.reportDate ? new Date(report.reportDate).toLocaleDateString() : "N/A"}
										</TableCell>
										<TableCell>
											<Badge variant={getStatusVariant(report.status)}>
												{getStatusLabel(report.status)}
											</Badge>
										</TableCell>
										<TableCell>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => {
													// Prioritize dbId (numeric ID) for navigation
													const reportIdToUse = report.dbId || report.id;
													if (reportIdToUse) {
														navigate(`/employee/field-reports/${reportIdToUse}`);
													}
												}}
											>
												<Icon icon="solar:eye-bold-duotone" className="h-4 w-4 mr-1" />
												View Details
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

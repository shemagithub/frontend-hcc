import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import projectReportService, { PerformanceReport, DepartmentSummary, MetricsReport } from "@/api/services/projectReportService";
import { toast } from "sonner";
import { format } from "date-fns";

export default function ReportsPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/department')) return 'department';
		if (location.pathname.includes('/metrics')) return 'metrics';
		if (location.pathname.includes('/export')) return 'export';
		return 'performance';
	});
	const [exportFormat, setExportFormat] = useState<"pdf" | "excel" | "csv">("pdf");
	
	// Report data
	const [performanceReport, setPerformanceReport] = useState<PerformanceReport | null>(null);
	const [departmentSummary, setDepartmentSummary] = useState<DepartmentSummary | null>(null);
	const [metricsReport, setMetricsReport] = useState<MetricsReport | null>(null);
	
	// Loading states
	const [loadingPerformance, setLoadingPerformance] = useState(false);
	const [loadingDepartment, setLoadingDepartment] = useState(false);
	const [loadingMetrics, setLoadingMetrics] = useState(false);
	const [exporting, setExporting] = useState(false);
	
	// Filters
	const [department, setDepartment] = useState("");
	const [projectId, setProjectId] = useState<number | undefined>(undefined);
	const [startDate, setStartDate] = useState("");
	const [endDate, setEndDate] = useState("");

	// Load performance report
	useEffect(() => {
		if (activeTab === 'performance') {
			loadPerformanceReport();
		}
	}, [activeTab, projectId, department, startDate, endDate]);

	// Load department summary
	useEffect(() => {
		if (activeTab === 'department' && department) {
			loadDepartmentSummary();
		}
	}, [activeTab, department, projectId]);

	// Load metrics report
	useEffect(() => {
		if (activeTab === 'metrics') {
			loadMetricsReport();
		}
	}, [activeTab, projectId, department, startDate, endDate]);

	const loadPerformanceReport = async () => {
		try {
			setLoadingPerformance(true);
			const params: any = {};
			if (projectId) params.projectId = projectId;
			if (department) params.department = department;
			if (startDate) params.startDate = startDate;
			if (endDate) params.endDate = endDate;
			
			const data = await projectReportService.getPerformanceReport(params);
			setPerformanceReport(data);
		} catch (error: any) {
			console.error('Error loading performance report:', error);
			toast.error(error?.response?.data?.message || 'Failed to load performance report');
		} finally {
			setLoadingPerformance(false);
		}
	};

	const loadDepartmentSummary = async () => {
		if (!department) return;
		
		try {
			setLoadingDepartment(true);
			const params: any = { department };
			if (projectId) params.projectId = projectId;
			
			const data = await projectReportService.getDepartmentSummary(params);
			setDepartmentSummary(data);
		} catch (error: any) {
			console.error('Error loading department summary:', error);
			toast.error(error?.response?.data?.message || 'Failed to load department summary');
		} finally {
			setLoadingDepartment(false);
		}
	};

	const loadMetricsReport = async () => {
		try {
			setLoadingMetrics(true);
			const params: any = {};
			if (projectId) params.projectId = projectId;
			if (department) params.department = department;
			if (startDate) params.startDate = startDate;
			if (endDate) params.endDate = endDate;
			
			const data = await projectReportService.getMetricsReport(params);
			setMetricsReport(data);
		} catch (error: any) {
			console.error('Error loading metrics report:', error);
			toast.error(error?.response?.data?.message || 'Failed to load metrics report');
		} finally {
			setLoadingMetrics(false);
		}
	};

	const handleExport = async (type: 'performance' | 'department' | 'metrics') => {
		try {
			setExporting(true);
			const params: any = {};
			if (projectId) params.projectId = projectId;
			if (department) params.department = department;
			if (startDate) params.startDate = startDate;
			if (endDate) params.endDate = endDate;
			
			const blob = await projectReportService.exportReport(type, exportFormat, params);
			
			// Create download link
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			const extension = exportFormat === 'excel' ? 'xlsx' : exportFormat;
			a.download = `${type}-report-${Date.now()}.${extension}`;
			document.body.appendChild(a);
			a.click();
			window.URL.revokeObjectURL(url);
			document.body.removeChild(a);
			
			toast.success(`Report exported successfully as ${exportFormat.toUpperCase()}`);
		} catch (error: any) {
			console.error('Error exporting report:', error);
			toast.error(error?.response?.data?.message || 'Failed to export report');
		} finally {
			setExporting(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Reports</h1>
					<Text className="text-gray-600 mt-1">
						Generate project performance reports, department summaries, and export data
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Select value={exportFormat} onValueChange={(value: "pdf" | "excel" | "csv") => setExportFormat(value)}>
						<SelectTrigger className="w-32">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="pdf">PDF</SelectItem>
							<SelectItem value="excel">Excel</SelectItem>
							<SelectItem value="csv">CSV</SelectItem>
						</SelectContent>
					</Select>
					<Button variant="outline" onClick={() => navigate("/project-manager/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Project Reports</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="performance">Performance Reports</TabsTrigger>
							<TabsTrigger value="department">Department Summary</TabsTrigger>
							<TabsTrigger value="metrics">Time, Cost, Quality</TabsTrigger>
							<TabsTrigger value="export">Export Reports</TabsTrigger>
						</TabsList>

						<TabsContent value="performance" className="mt-4">
							<div className="mb-4 space-y-4">
								<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
									<div>
										<Label>Department</Label>
										<Input
											placeholder="Department name"
											value={department}
											onChange={(e) => setDepartment(e.target.value)}
										/>
									</div>
									<div>
										<Label>Project ID</Label>
										<Input
											type="number"
											placeholder="Project ID"
											value={projectId || ""}
											onChange={(e) => setProjectId(e.target.value ? parseInt(e.target.value) : undefined)}
										/>
									</div>
									<div>
										<Label>Start Date</Label>
										<Input
											type="date"
											value={startDate}
											onChange={(e) => setStartDate(e.target.value)}
										/>
									</div>
									<div>
										<Label>End Date</Label>
										<Input
											type="date"
											value={endDate}
											onChange={(e) => setEndDate(e.target.value)}
										/>
									</div>
								</div>
								<Button onClick={loadPerformanceReport} disabled={loadingPerformance}>
									<Icon icon="solar:refresh-bold-duotone" size={16} className="mr-2" />
									Refresh Report
								</Button>
							</div>
							
							{loadingPerformance ? (
								<div className="text-center py-8">
									<Text>Loading performance report...</Text>
								</div>
							) : performanceReport ? (
								<Card>
									<CardHeader>
										<CardTitle>Performance Report - {performanceReport.period}</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
											<div className="text-center p-4 rounded-lg bg-blue-50">
												<Text variant="body2" className="text-muted-foreground">Total Projects</Text>
												<Text className="text-2xl font-bold">{performanceReport.totalProjects}</Text>
											</div>
											<div className="text-center p-4 rounded-lg bg-green-50">
												<Text variant="body2" className="text-muted-foreground">Active Projects</Text>
												<Text className="text-2xl font-bold">{performanceReport.activeProjects}</Text>
											</div>
											<div className="text-center p-4 rounded-lg bg-purple-50">
												<Text variant="body2" className="text-muted-foreground">Average Completion</Text>
												<Text className="text-2xl font-bold">{performanceReport.averageCompletion}%</Text>
											</div>
											<div className="text-center p-4 rounded-lg bg-orange-50">
												<Text variant="body2" className="text-muted-foreground">Quality Score</Text>
												<Text className="text-2xl font-bold">{performanceReport.qualityScore}%</Text>
											</div>
										</div>
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>Metric</TableHead>
													<TableHead>Value</TableHead>
													<TableHead>Target</TableHead>
													<TableHead>Status</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												<TableRow>
													<TableCell>On-Time Delivery</TableCell>
													<TableCell>{performanceReport.onTimeDelivery}%</TableCell>
													<TableCell>85%</TableCell>
													<TableCell>
														<Badge variant={performanceReport.onTimeDelivery >= 85 ? "default" : "secondary"}>
															{performanceReport.onTimeDelivery >= 85 ? "On Target" : "Below Target"}
														</Badge>
													</TableCell>
												</TableRow>
												<TableRow>
													<TableCell>Budget Efficiency</TableCell>
													<TableCell>{performanceReport.budgetEfficiency}%</TableCell>
													<TableCell>80%</TableCell>
													<TableCell>
														<Badge variant={performanceReport.budgetEfficiency >= 80 ? "default" : "secondary"}>
															{performanceReport.budgetEfficiency >= 80 ? "On Target" : "Below Target"}
														</Badge>
													</TableCell>
												</TableRow>
												<TableRow>
													<TableCell>Quality Score</TableCell>
													<TableCell>{performanceReport.qualityScore}%</TableCell>
													<TableCell>90%</TableCell>
													<TableCell>
														<Badge variant={performanceReport.qualityScore >= 90 ? "default" : "secondary"}>
															{performanceReport.qualityScore >= 90 ? "On Target" : "Below Target"}
														</Badge>
													</TableCell>
												</TableRow>
											</TableBody>
										</Table>
									</CardContent>
								</Card>
							) : (
								<Card>
									<CardContent className="py-8 text-center">
										<Text className="text-muted-foreground">No performance report data available</Text>
									</CardContent>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="department" className="mt-4">
							<div className="mb-4 space-y-4">
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<div>
										<Label>Department *</Label>
										<Input
											placeholder="Enter department name"
											value={department}
											onChange={(e) => setDepartment(e.target.value)}
											required
										/>
									</div>
									<div>
										<Label>Project ID</Label>
										<Input
											type="number"
											placeholder="Project ID (optional)"
											value={projectId || ""}
											onChange={(e) => setProjectId(e.target.value ? parseInt(e.target.value) : undefined)}
										/>
									</div>
								</div>
								<Button onClick={loadDepartmentSummary} disabled={loadingDepartment || !department}>
									<Icon icon="solar:refresh-bold-duotone" size={16} className="mr-2" />
									Load Department Summary
								</Button>
							</div>
							
							{loadingDepartment ? (
								<div className="text-center py-8">
									<Text>Loading department summary...</Text>
								</div>
							) : departmentSummary ? (
								<Card>
									<CardHeader>
										<CardTitle>Department Summary - {departmentSummary.department}</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
											<div className="text-center p-4 rounded-lg bg-blue-50">
												<Text variant="body2" className="text-muted-foreground">Total Projects</Text>
												<Text className="text-2xl font-bold">{departmentSummary.totalProjects}</Text>
											</div>
											<div className="text-center p-4 rounded-lg bg-green-50">
												<Text variant="body2" className="text-muted-foreground">Active</Text>
												<Text className="text-2xl font-bold">{departmentSummary.activeProjects}</Text>
											</div>
											<div className="text-center p-4 rounded-lg bg-purple-50">
												<Text variant="body2" className="text-muted-foreground">Team Size</Text>
												<Text className="text-2xl font-bold">{departmentSummary.teamSize}</Text>
											</div>
											<div className="text-center p-4 rounded-lg bg-orange-50">
												<Text variant="body2" className="text-muted-foreground">Avg Quality</Text>
												<Text className="text-2xl font-bold">{departmentSummary.averageQuality}%</Text>
											</div>
										</div>
										<div className="grid grid-cols-2 gap-4">
											<div className="p-4 rounded-lg border">
												<Text variant="body2" className="text-muted-foreground">Total Budget</Text>
												<Text className="text-xl font-bold">${(departmentSummary.totalBudget / 1000).toFixed(0)}K</Text>
											</div>
											<div className="p-4 rounded-lg border">
												<Text variant="body2" className="text-muted-foreground">Used Budget</Text>
												<Text className="text-xl font-bold">${(departmentSummary.usedBudget / 1000).toFixed(0)}K</Text>
											</div>
										</div>
									</CardContent>
								</Card>
							) : (
								<Card>
									<CardContent className="py-8 text-center">
										<Text className="text-muted-foreground">Enter a department name and click "Load Department Summary" to view data</Text>
									</CardContent>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="metrics" className="mt-4">
							<div className="mb-4 space-y-4">
								<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
									<div>
										<Label>Department</Label>
										<Input
											placeholder="Department name"
											value={department}
											onChange={(e) => setDepartment(e.target.value)}
										/>
									</div>
									<div>
										<Label>Project ID</Label>
										<Input
											type="number"
											placeholder="Project ID"
											value={projectId || ""}
											onChange={(e) => setProjectId(e.target.value ? parseInt(e.target.value) : undefined)}
										/>
									</div>
									<div>
										<Label>Start Date</Label>
										<Input
											type="date"
											value={startDate}
											onChange={(e) => setStartDate(e.target.value)}
										/>
									</div>
									<div>
										<Label>End Date</Label>
										<Input
											type="date"
											value={endDate}
											onChange={(e) => setEndDate(e.target.value)}
										/>
									</div>
								</div>
								<Button onClick={loadMetricsReport} disabled={loadingMetrics}>
									<Icon icon="solar:refresh-bold-duotone" size={16} className="mr-2" />
									Refresh Metrics
								</Button>
							</div>
							
							{loadingMetrics ? (
								<div className="text-center py-8">
									<Text>Loading metrics report...</Text>
								</div>
							) : metricsReport ? (
								<Card>
									<CardHeader>
										<CardTitle>Time, Cost, Quality Indicators</CardTitle>
									</CardHeader>
									<CardContent>
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>Metric</TableHead>
													<TableHead>Target</TableHead>
													<TableHead>Actual</TableHead>
													<TableHead>Variance</TableHead>
													<TableHead>Status</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{metricsReport.metrics.map((metric, index) => (
													<TableRow key={index}>
														<TableCell className="font-medium">{metric.metric}</TableCell>
														<TableCell>{metric.target}%</TableCell>
														<TableCell>{metric.actual}%</TableCell>
														<TableCell className={metric.variance < 0 ? "text-red-600" : metric.variance > 0 ? "text-green-600" : ""}>
															{metric.variance > 0 ? "+" : ""}{metric.variance}%
														</TableCell>
														<TableCell>
															<Badge variant={metric.status === "On Target" ? "default" : metric.status === "Above Target" ? "default" : "secondary"}>
																{metric.status}
															</Badge>
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									</CardContent>
								</Card>
							) : (
								<Card>
									<CardContent className="py-8 text-center">
										<Text className="text-muted-foreground">No metrics data available</Text>
									</CardContent>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="export" className="mt-4">
							<Card>
								<CardHeader>
									<CardTitle>Export Reports</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div className="p-4 rounded-lg border">
										<div className="flex items-center justify-between">
											<div>
												<Text className="font-medium">Performance Report</Text>
												<Text variant="body2" className="text-muted-foreground">
													Project performance metrics and KPIs
												</Text>
											</div>
											<Button 
												variant="outline" 
												onClick={() => handleExport('performance')}
												disabled={exporting}
											>
												<Icon icon="solar:download-bold-duotone" size={16} className="mr-2" />
												Export {exportFormat.toUpperCase()}
											</Button>
										</div>
									</div>
									<div className="p-4 rounded-lg border">
										<div className="flex items-center justify-between">
											<div>
												<Text className="font-medium">Department Summary</Text>
												<Text variant="body2" className="text-muted-foreground">
													Department-wide project summary
												</Text>
											</div>
											<Button 
												variant="outline" 
												onClick={() => handleExport('department')}
												disabled={exporting || !department}
											>
												<Icon icon="solar:download-bold-duotone" size={16} className="mr-2" />
												Export {exportFormat.toUpperCase()}
											</Button>
										</div>
									</div>
									<div className="p-4 rounded-lg border">
										<div className="flex items-center justify-between">
											<div>
												<Text className="font-medium">Time, Cost, Quality Report</Text>
												<Text variant="body2" className="text-muted-foreground">
													Detailed metrics and indicators
												</Text>
											</div>
											<Button 
												variant="outline" 
												onClick={() => handleExport('metrics')}
												disabled={exporting}
											>
												<Icon icon="solar:download-bold-duotone" size={16} className="mr-2" />
												Export {exportFormat.toUpperCase()}
											</Button>
										</div>
									</div>
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}

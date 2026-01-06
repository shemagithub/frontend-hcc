import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";

// Mock data
const performanceReport = {
	period: "February 2024",
	totalProjects: 5,
	activeProjects: 4,
	completedProjects: 0,
	averageCompletion: 67,
	onTimeDelivery: 75,
	qualityScore: 90,
	budgetEfficiency: 70,
};

const departmentSummary = {
	department: "Water Resources",
	totalProjects: 5,
	activeProjects: 4,
	completedProjects: 1,
	totalBudget: 9650000,
	usedBudget: 6765000,
	teamSize: 8,
	averageQuality: 88,
};

const metrics = [
	{ metric: "Time Performance", target: 85, actual: 75, variance: -10, status: "Below Target" },
	{ metric: "Cost Performance", target: 80, actual: 70, variance: -10, status: "Below Target" },
	{ metric: "Quality Performance", target: 90, actual: 90, variance: 0, status: "On Target" },
	{ metric: "Client Satisfaction", target: 85, actual: 88, variance: 3, status: "Above Target" },
];

export default function ReportsPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/department')) return 'department';
		if (location.pathname.includes('/metrics')) return 'metrics';
		if (location.pathname.includes('/export')) return 'export';
		return 'performance';
	});
	const [exportFormat, setExportFormat] = useState("pdf");

	const handleExport = () => {
		console.log(`Exporting ${activeTab} report as ${exportFormat}`);
		// Export functionality would go here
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
					<Select value={exportFormat} onValueChange={setExportFormat}>
						<SelectTrigger className="w-32">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="pdf">PDF</SelectItem>
							<SelectItem value="excel">Excel</SelectItem>
							<SelectItem value="csv">CSV</SelectItem>
						</SelectContent>
					</Select>
					<Button onClick={handleExport}>
						<Icon icon="solar:download-bold-duotone" size={16} className="mr-2" />
						Export Report
					</Button>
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
												<TableCell><Badge variant="secondary">Below Target</Badge></TableCell>
											</TableRow>
											<TableRow>
												<TableCell>Budget Efficiency</TableCell>
												<TableCell>{performanceReport.budgetEfficiency}%</TableCell>
												<TableCell>80%</TableCell>
												<TableCell><Badge variant="secondary">Below Target</Badge></TableCell>
											</TableRow>
											<TableRow>
												<TableCell>Quality Score</TableCell>
												<TableCell>{performanceReport.qualityScore}%</TableCell>
												<TableCell>90%</TableCell>
												<TableCell><Badge variant="default">On Target</Badge></TableCell>
											</TableRow>
										</TableBody>
									</Table>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="department" className="mt-4">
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
						</TabsContent>

						<TabsContent value="metrics" className="mt-4">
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
											{metrics.map((metric, index) => (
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
											<Button variant="outline">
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
											<Button variant="outline">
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
											<Button variant="outline">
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


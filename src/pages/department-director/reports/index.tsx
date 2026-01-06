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
const monthlyReport = {
	month: "February 2024",
	totalProjects: 5,
	activeProjects: 4,
	completedProjects: 0,
	atRiskProjects: 1,
	totalBudget: 9650000,
	usedBudget: 6765000,
	deliverablesSubmitted: 12,
	deliverablesApproved: 10,
	qualityScore: 92,
	teamUtilization: 78,
};

const quarterlyReport = {
	quarter: "Q1 2024",
	totalProjects: 8,
	completedProjects: 3,
	totalBudget: 15000000,
	usedBudget: 11250000,
	averageCompletion: 75,
	averageQualityScore: 90,
	clientSatisfaction: 88,
};

const projectComparison = [
	{ project: "WASAC Water Supply", cost: 1625000, budget: 2500000, variance: -875000, time: 65, quality: 95, status: "On Track" },
	{ project: "RWB Infrastructure", cost: 1080000, budget: 1800000, variance: -720000, time: 45, quality: 85, status: "Delayed" },
	{ project: "REMA Impact Study", cost: 960000, budget: 1200000, variance: -240000, time: 80, quality: 98, status: "On Track" },
	{ project: "Energy Sector Analysis", cost: 855000, budget: 950000, variance: -95000, time: 90, quality: 100, status: "On Track" },
	{ project: "Water Treatment Plant", cost: 2240000, budget: 3200000, variance: -960000, time: 55, quality: 72, status: "At Risk" },
];

export default function ReportsPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/monthly')) return 'monthly';
		if (location.pathname.includes('/quarterly')) return 'quarterly';
		if (location.pathname.includes('/comparison')) return 'comparison';
		return 'performance';
	});
	const [exportFormat, setExportFormat] = useState("pdf");

	const handleExport = () => {
		// Export functionality would go here
		console.log(`Exporting ${activeTab} report as ${exportFormat}`);
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Reports & Insights</h1>
					<Text className="text-gray-600 mt-1">
						Generate and view department performance reports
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
					<Button variant="outline" onClick={() => navigate("/department-director/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Department Reports</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="performance">Performance Reports</TabsTrigger>
							<TabsTrigger value="monthly">Monthly Summary</TabsTrigger>
							<TabsTrigger value="quarterly">Quarterly Summary</TabsTrigger>
							<TabsTrigger value="comparison">Project Comparison</TabsTrigger>
						</TabsList>

						<TabsContent value="performance" className="mt-4 space-y-4">
							<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
								<Card>
									<CardHeader>
										<CardTitle className="text-lg">Current Status</CardTitle>
									</CardHeader>
									<CardContent className="space-y-2">
										<div className="flex justify-between">
											<Text variant="body2">Active Projects</Text>
											<Text className="font-medium">{monthlyReport.activeProjects}</Text>
										</div>
										<div className="flex justify-between">
											<Text variant="body2">Budget Utilization</Text>
											<Text className="font-medium">
												{Math.round((monthlyReport.usedBudget / monthlyReport.totalBudget) * 100)}%
											</Text>
										</div>
										<div className="flex justify-between">
											<Text variant="body2">Quality Score</Text>
											<Text className="font-medium">{monthlyReport.qualityScore}%</Text>
										</div>
										<div className="flex justify-between">
											<Text variant="body2">Team Utilization</Text>
											<Text className="font-medium">{monthlyReport.teamUtilization}%</Text>
										</div>
									</CardContent>
								</Card>

								<Card>
									<CardHeader>
										<CardTitle className="text-lg">Deliverables</CardTitle>
									</CardHeader>
									<CardContent className="space-y-2">
										<div className="flex justify-between">
											<Text variant="body2">Submitted</Text>
											<Text className="font-medium">{monthlyReport.deliverablesSubmitted}</Text>
										</div>
										<div className="flex justify-between">
											<Text variant="body2">Approved</Text>
											<Text className="font-medium">{monthlyReport.deliverablesApproved}</Text>
										</div>
										<div className="flex justify-between">
											<Text variant="body2">Pending</Text>
											<Text className="font-medium">
												{monthlyReport.deliverablesSubmitted - monthlyReport.deliverablesApproved}
											</Text>
										</div>
										<div className="flex justify-between">
											<Text variant="body2">Approval Rate</Text>
											<Text className="font-medium">
												{Math.round((monthlyReport.deliverablesApproved / monthlyReport.deliverablesSubmitted) * 100)}%
											</Text>
										</div>
									</CardContent>
								</Card>

								<Card>
									<CardHeader>
										<CardTitle className="text-lg">Projects</CardTitle>
									</CardHeader>
									<CardContent className="space-y-2">
										<div className="flex justify-between">
											<Text variant="body2">Total</Text>
											<Text className="font-medium">{monthlyReport.totalProjects}</Text>
										</div>
										<div className="flex justify-between">
											<Text variant="body2">Active</Text>
											<Text className="font-medium">{monthlyReport.activeProjects}</Text>
										</div>
										<div className="flex justify-between">
											<Text variant="body2">Completed</Text>
											<Text className="font-medium">{monthlyReport.completedProjects}</Text>
										</div>
										<div className="flex justify-between">
											<Text variant="body2">At Risk</Text>
											<Text className="font-medium text-red-600">{monthlyReport.atRiskProjects}</Text>
										</div>
									</CardContent>
								</Card>
							</div>
						</TabsContent>

						<TabsContent value="monthly" className="mt-4">
							<Card>
								<CardHeader>
									<CardTitle>Monthly Summary - {monthlyReport.month}</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
										<div className="text-center p-4 rounded-lg bg-blue-50">
											<Text variant="body2" className="text-muted-foreground">Total Budget</Text>
											<Text className="text-2xl font-bold">${(monthlyReport.totalBudget / 1000).toFixed(0)}K</Text>
										</div>
										<div className="text-center p-4 rounded-lg bg-green-50">
											<Text variant="body2" className="text-muted-foreground">Used Budget</Text>
											<Text className="text-2xl font-bold">${(monthlyReport.usedBudget / 1000).toFixed(0)}K</Text>
										</div>
										<div className="text-center p-4 rounded-lg bg-purple-50">
											<Text variant="body2" className="text-muted-foreground">Quality Score</Text>
											<Text className="text-2xl font-bold">{monthlyReport.qualityScore}%</Text>
										</div>
										<div className="text-center p-4 rounded-lg bg-orange-50">
											<Text variant="body2" className="text-muted-foreground">Team Utilization</Text>
											<Text className="text-2xl font-bold">{monthlyReport.teamUtilization}%</Text>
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
												<TableCell>Project Completion Rate</TableCell>
												<TableCell>80%</TableCell>
												<TableCell>85%</TableCell>
												<TableCell><Badge variant="secondary">Below Target</Badge></TableCell>
											</TableRow>
											<TableRow>
												<TableCell>Budget Efficiency</TableCell>
												<TableCell>70%</TableCell>
												<TableCell>75%</TableCell>
												<TableCell><Badge variant="secondary">Below Target</Badge></TableCell>
											</TableRow>
											<TableRow>
												<TableCell>Quality Score</TableCell>
												<TableCell>92%</TableCell>
												<TableCell>90%</TableCell>
												<TableCell><Badge variant="default">Above Target</Badge></TableCell>
											</TableRow>
											<TableRow>
												<TableCell>Deliverable Approval Rate</TableCell>
												<TableCell>83%</TableCell>
												<TableCell>85%</TableCell>
												<TableCell><Badge variant="secondary">Below Target</Badge></TableCell>
											</TableRow>
										</TableBody>
									</Table>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="quarterly" className="mt-4">
							<Card>
								<CardHeader>
									<CardTitle>Quarterly Summary - {quarterlyReport.quarter}</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
										<div className="text-center p-4 rounded-lg bg-blue-50">
											<Text variant="body2" className="text-muted-foreground">Total Projects</Text>
											<Text className="text-2xl font-bold">{quarterlyReport.totalProjects}</Text>
										</div>
										<div className="text-center p-4 rounded-lg bg-green-50">
											<Text variant="body2" className="text-muted-foreground">Completed</Text>
											<Text className="text-2xl font-bold">{quarterlyReport.completedProjects}</Text>
										</div>
										<div className="text-center p-4 rounded-lg bg-purple-50">
											<Text variant="body2" className="text-muted-foreground">Average Quality</Text>
											<Text className="text-2xl font-bold">{quarterlyReport.averageQualityScore}%</Text>
										</div>
										<div className="text-center p-4 rounded-lg bg-orange-50">
											<Text variant="body2" className="text-muted-foreground">Client Satisfaction</Text>
											<Text className="text-2xl font-bold">{quarterlyReport.clientSatisfaction}%</Text>
										</div>
										<div className="text-center p-4 rounded-lg bg-yellow-50">
											<Text variant="body2" className="text-muted-foreground">Average Completion</Text>
											<Text className="text-2xl font-bold">{quarterlyReport.averageCompletion}%</Text>
										</div>
										<div className="text-center p-4 rounded-lg bg-red-50">
											<Text variant="body2" className="text-muted-foreground">Budget Used</Text>
											<Text className="text-2xl font-bold">${(quarterlyReport.usedBudget / 1000).toFixed(0)}K</Text>
										</div>
									</div>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="comparison" className="mt-4">
							<Card>
								<CardHeader>
									<CardTitle>Project Comparison</CardTitle>
								</CardHeader>
								<CardContent>
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>Project</TableHead>
												<TableHead>Cost</TableHead>
												<TableHead>Budget</TableHead>
												<TableHead>Variance</TableHead>
												<TableHead>Time %</TableHead>
												<TableHead>Quality</TableHead>
												<TableHead>Status</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{projectComparison.map((proj, index) => (
												<TableRow key={index}>
													<TableCell className="font-medium">{proj.project}</TableCell>
													<TableCell>${(proj.cost / 1000).toFixed(0)}K</TableCell>
													<TableCell>${(proj.budget / 1000).toFixed(0)}K</TableCell>
													<TableCell className={proj.variance < 0 ? "text-green-600" : "text-red-600"}>
														${(proj.variance / 1000).toFixed(0)}K
													</TableCell>
													<TableCell>{proj.time}%</TableCell>
													<TableCell>{proj.quality}%</TableCell>
													<TableCell>
														<Badge variant={proj.status === "On Track" ? "default" : proj.status === "At Risk" ? "destructive" : "secondary"}>
															{proj.status}
														</Badge>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


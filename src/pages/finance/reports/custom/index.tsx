import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import financeReportsService from "@/api/services/financeReportsService";
import { useState } from "react";
import { toast } from "sonner";

export default function CustomReportsPage() {
	const [format, setFormat] = useState<"pdf" | "excel" | "csv">("pdf");
	const [exporting, setExporting] = useState(false);

	const handleGenerateCustomReport = async () => {
		try {
			setExporting(true);
			await financeReportsService.exportFinancialReport({
				periodType: "custom",
				// For now we just send the format; you can wire up specific dates later
				format,
			});
			toast.success("Custom financial report generated successfully.");
		} catch (error: any) {
			console.error("Error exporting custom report:", error);
			toast.error(error?.message || "Failed to generate custom report");
		} finally {
			setExporting(false);
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Custom Reports</h1>
					<Text className="text-gray-600 mt-1">
						Create custom financial reports with specific criteria
					</Text>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Report Builder */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:settings-bold-duotone" size={20} />
							Report Builder
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-6">
						<div>
							<Label htmlFor="report-name">Report Name</Label>
							<Input id="report-name" placeholder="Enter report name" />
						</div>

						<div>
							<Label htmlFor="report-type">Report Type</Label>
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Select report type" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="revenue">Revenue Report</SelectItem>
									<SelectItem value="expenses">Expense Report</SelectItem>
									<SelectItem value="profit">Profit & Loss</SelectItem>
									<SelectItem value="cash-flow">Cash Flow</SelectItem>
									<SelectItem value="budget">Budget Analysis</SelectItem>
									<SelectItem value="custom">Custom Query</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="start-date">Start Date</Label>
								<Input id="start-date" type="date" />
							</div>
							<div>
								<Label htmlFor="end-date">End Date</Label>
								<Input id="end-date" type="date" />
							</div>
						</div>

						<div>
							<Label htmlFor="departments">Departments</Label>
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Select departments" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Departments</SelectItem>
									<SelectItem value="engineering">Engineering</SelectItem>
									<SelectItem value="marketing">Marketing</SelectItem>
									<SelectItem value="sales">Sales</SelectItem>
									<SelectItem value="hr">Human Resources</SelectItem>
									<SelectItem value="finance">Finance</SelectItem>
									<SelectItem value="operations">Operations</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div>
							<Label htmlFor="projects">Projects</Label>
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Select projects" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Projects</SelectItem>
									<SelectItem value="project1">Project Alpha</SelectItem>
									<SelectItem value="project2">Project Beta</SelectItem>
									<SelectItem value="project3">Project Gamma</SelectItem>
									<SelectItem value="project4">Project Delta</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div>
							<Label htmlFor="format">Export Format</Label>
							<Select value={format} onValueChange={(value: "pdf" | "excel" | "csv") => setFormat(value)}>
								<SelectTrigger>
									<SelectValue placeholder="Select format" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="pdf">PDF</SelectItem>
									<SelectItem value="excel">Excel</SelectItem>
									<SelectItem value="csv">CSV</SelectItem>
									<SelectItem value="json">JSON</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className="flex gap-3">
							<Button variant="outline" className="flex-1">
								<Icon icon="solar:eye-bold-duotone" size={18} className="mr-2" />
								Preview
							</Button>
							<Button className="flex-1" onClick={handleGenerateCustomReport} disabled={exporting}>
								<Icon icon="solar:download-bold-duotone" size={18} className="mr-2" />
								{exporting ? "Generating..." : "Generate"}
							</Button>
						</div>
					</CardContent>
				</Card>

				{/* Report Templates */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:document-text-bold-duotone" size={20} />
							Report Templates
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{[
								{ name: 'Monthly P&L', description: 'Monthly profit and loss statement', type: 'profit' },
								{ name: 'Department Budget', description: 'Budget analysis by department', type: 'budget' },
								{ name: 'Project ROI', description: 'Return on investment by project', type: 'revenue' },
								{ name: 'Cash Flow', description: 'Monthly cash flow analysis', type: 'cash-flow' },
								{ name: 'Expense Breakdown', description: 'Detailed expense analysis', type: 'expenses' },
								{ name: 'Revenue Trends', description: 'Revenue trends and forecasting', type: 'revenue' },
							].map((template, index) => (
								<div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
									<div>
										<Text className="font-semibold">{template.name}</Text>
										<Text variant="body2" className="text-gray-500">{template.description}</Text>
									</div>
									<Button variant="outline" size="sm">
										<Icon icon="solar:play-bold-duotone" size={16} className="mr-1" />
										Use
									</Button>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Recent Custom Reports */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:history-bold-duotone" size={20} />
						Recent Custom Reports
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[1, 2, 3, 4, 5].map((item) => (
							<div key={item} className="flex items-center justify-between p-4 border rounded-lg">
								<div className="flex items-center gap-4">
									<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
										<Icon icon="solar:document-text-bold-duotone" size={20} className="text-blue-600" />
									</div>
									<div>
										<Text className="font-semibold">Custom Report {item}</Text>
										<Text variant="body2" className="text-gray-500">
											Generated on {new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
										</Text>
										<Text variant="body2" className="text-gray-500">
											Period: Jan 1 - Mar 31, 2024 • Type: Revenue Analysis
										</Text>
									</div>
								</div>
								<div className="flex items-center gap-2">
									<Button variant="outline" size="sm">
										<Icon icon="solar:eye-bold-duotone" size={16} />
									</Button>
									<Button variant="outline" size="sm">
										<Icon icon="solar:download-bold-duotone" size={16} />
									</Button>
									<Button variant="outline" size="sm">
										<Icon icon="solar:copy-bold-duotone" size={16} />
									</Button>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Advanced Options */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:settings-bold-duotone" size={20} />
						Advanced Options
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-4">
							<Text className="font-semibold">Data Filters</Text>
							<div className="space-y-3">
								<div className="flex items-center justify-between">
									<Text variant="body2">Include Sub-departments</Text>
									<input type="checkbox" defaultChecked className="rounded" />
								</div>
								<div className="flex items-center justify-between">
									<Text variant="body2">Include Inactive Projects</Text>
									<input type="checkbox" className="rounded" />
								</div>
								<div className="flex items-center justify-between">
									<Text variant="body2">Include Draft Transactions</Text>
									<input type="checkbox" className="rounded" />
								</div>
								<div className="flex items-center justify-between">
									<Text variant="body2">Group by Category</Text>
									<input type="checkbox" defaultChecked className="rounded" />
								</div>
							</div>
						</div>
						
						<div className="space-y-4">
							<Text className="font-semibold">Display Options</Text>
							<div className="space-y-3">
								<div className="flex items-center justify-between">
									<Text variant="body2">Show Percentages</Text>
									<input type="checkbox" defaultChecked className="rounded" />
								</div>
								<div className="flex items-center justify-between">
									<Text variant="body2">Show Trends</Text>
									<input type="checkbox" defaultChecked className="rounded" />
								</div>
								<div className="flex items-center justify-between">
									<Text variant="body2">Include Charts</Text>
									<input type="checkbox" defaultChecked className="rounded" />
								</div>
								<div className="flex items-center justify-between">
									<Text variant="body2">Detailed Breakdown</Text>
									<input type="checkbox" className="rounded" />
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

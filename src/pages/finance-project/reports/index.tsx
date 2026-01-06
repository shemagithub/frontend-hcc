import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";

export default function ReportsPage() {
	const navigate = useNavigate();
	const [exportFormat, setExportFormat] = useState("pdf");

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Reports</h1>
					<Text className="text-gray-600 mt-1">
						Generate project financial reports, department summaries, and cost reports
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
					<Button variant="outline" onClick={() => navigate("/finance-project/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>Project Financial Reports</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="p-4 rounded-lg border">
							<div className="flex items-center justify-between">
								<div>
									<Text className="font-medium">Project Financial Summary</Text>
									<Text variant="body2" className="text-muted-foreground">
										Budget, actual spend, and variance per project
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

				<Card>
					<CardHeader>
						<CardTitle>Department Budget Summaries</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="p-4 rounded-lg border">
							<div className="flex items-center justify-between">
								<div>
									<Text className="font-medium">Department Financial Overview</Text>
									<Text variant="body2" className="text-muted-foreground">
										Budget allocation and spending by department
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

				<Card>
					<CardHeader>
						<CardTitle>Monthly Cost Reports</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="p-4 rounded-lg border">
							<div className="flex items-center justify-between">
								<div>
									<Text className="font-medium">Monthly Expense Report</Text>
									<Text variant="body2" className="text-muted-foreground">
										Monthly cost breakdown by category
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

				<Card>
					<CardHeader>
						<CardTitle>Quarterly Reports</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="p-4 rounded-lg border">
							<div className="flex items-center justify-between">
								<div>
									<Text className="font-medium">Quarterly Financial Summary</Text>
									<Text variant="body2" className="text-muted-foreground">
										Quarterly budget vs actual analysis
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
			</div>
		</div>
	);
}


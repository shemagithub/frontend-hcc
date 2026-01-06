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
						Generate transport, fuel, and field operations reports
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
					<Button variant="outline" onClick={() => navigate("/logistic-project/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>Transport Reports</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="p-4 rounded-lg border">
							<div className="flex items-center justify-between">
								<div>
									<Text className="font-medium">Trip Summary Report</Text>
									<Text variant="body2" className="text-muted-foreground">
										Daily, weekly, monthly trip summaries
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
									<Text className="font-medium">Project Transport Report</Text>
									<Text variant="body2" className="text-muted-foreground">
										Transport activities per project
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
						<CardTitle>Fuel Reports</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="p-4 rounded-lg border">
							<div className="flex items-center justify-between">
								<div>
									<Text className="font-medium">Fuel Usage Report</Text>
									<Text variant="body2" className="text-muted-foreground">
										Fuel consumption by vehicle and project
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
									<Text className="font-medium">Fuel Efficiency Report</Text>
									<Text variant="body2" className="text-muted-foreground">
										Vehicle fuel efficiency analysis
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
						<CardTitle>Field Operations Reports</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="p-4 rounded-lg border">
							<div className="flex items-center justify-between">
								<div>
									<Text className="font-medium">Field Support Tasks Report</Text>
									<Text variant="body2" className="text-muted-foreground">
										Task completion and status summary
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
						<CardTitle>Vehicle Reports</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="p-4 rounded-lg border">
							<div className="flex items-center justify-between">
								<div>
									<Text className="font-medium">Vehicle Utilization Report</Text>
									<Text variant="body2" className="text-muted-foreground">
										Vehicle usage and availability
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
									<Text className="font-medium">Maintenance Report</Text>
									<Text variant="body2" className="text-muted-foreground">
										Maintenance records and schedules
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


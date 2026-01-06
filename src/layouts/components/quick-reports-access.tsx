import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Text } from "@/ui/typography";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

const quickReports = [
	{
		id: "progress",
		title: "Project Progress Report",
		description: "Current project status and milestones",
		icon: "solar:chart-square-bold-duotone",
		path: "/reports/progress",
		formats: ["PDF", "Excel"],
		category: "Projects",
	},
	{
		id: "fuel",
		title: "Fuel & Transport Report",
		description: "Vehicle usage and fuel consumption",
		icon: "solar:fuel-bold-duotone",
		path: "/reports/fuel-transport",
		formats: ["PDF", "Excel", "CSV"],
		category: "Transport",
	},
	{
		id: "financial",
		title: "Financial Summary",
		description: "Budget, expenses, and profit/loss",
		icon: "solar:dollar-bold-duotone",
		path: "/reports/financial",
		formats: ["PDF", "Excel"],
		category: "Finance",
	},
	{
		id: "export",
		title: "Export Data",
		description: "Export all data in various formats",
		icon: "solar:download-bold-duotone",
		path: "/reports/export",
		formats: ["PDF", "Excel", "CSV"],
		category: "Data",
	},
];

export default function QuickReportsAccess() {
	const [open, setOpen] = useState(false);
	const navigate = useNavigate();

	const handleExport = (reportId: string, format: string) => {
		toast.info(`Export feature coming soon. This will export ${reportId} as ${format}.`);
		setOpen(false);
	};

	const handleViewReport = (path: string) => {
		navigate(path);
		setOpen(false);
	};

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button variant="ghost" size="sm">
					<Icon icon="solar:chart-bold-duotone" size={18} />
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-80 p-0" align="end">
				<div className="p-4">
					<div className="space-y-4">
						{/* Header */}
						<div className="flex items-center justify-between">
							<Text className="font-semibold">📊 Quick Reports</Text>
							<Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
								<Icon icon="solar:close-circle-bold-duotone" size={16} />
							</Button>
						</div>

						{/* Reports List */}
						<div className="space-y-3">
							{quickReports.map((report) => (
								<div key={report.id} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
									<div className="flex items-start gap-3">
										<Icon icon={report.icon} size={20} className="text-primary mt-0.5" />
										<div className="flex-1">
											<Text className="font-medium text-sm">{report.title}</Text>
											<Text className="text-xs text-muted-foreground mb-2">{report.description}</Text>
											<div className="flex items-center gap-2">
												<Button
													variant="outline"
													size="sm"
													onClick={() => handleViewReport(report.path)}
													className="h-7 text-xs"
												>
													<Icon icon="solar:eye-bold-duotone" size={12} className="mr-1" />
													View
												</Button>
												<div className="flex gap-1">
													{report.formats.map((format) => (
														<Button
															key={format}
															variant="ghost"
															size="sm"
															onClick={() => handleExport(report.id, format)}
															className="h-7 px-2 text-xs"
															title={`Export as ${format}`}
														>
															{format}
														</Button>
													))}
												</div>
											</div>
										</div>
									</div>
								</div>
							))}
						</div>

						{/* Quick Actions */}
						<div className="pt-3 border-t">
							<div className="grid grid-cols-2 gap-2">
								<Button 
									variant="outline" 
									size="sm" 
									className="h-8 text-xs"
									onClick={() => {
										toast.info("Schedule report feature coming soon.");
										setOpen(false);
									}}
								>
									<Icon icon="solar:calendar-bold-duotone" size={12} className="mr-1" />
									Schedule Report
								</Button>
								<Button 
									variant="outline" 
									size="sm" 
									className="h-8 text-xs"
									onClick={() => {
										navigate("/settings/system");
										setOpen(false);
									}}
								>
									<Icon icon="solar:settings-bold-duotone" size={12} className="mr-1" />
									Settings
								</Button>
							</div>
						</div>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}

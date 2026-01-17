import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Text } from "@/ui/typography";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useStaffInfo } from "@/store/staffStore";
import reportService from "@/api/services/reportService";
import { useControlPanelPath, getControlPanelPath } from "@/hooks/use-control-panel-path";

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
	const [exporting, setExporting] = useState<{ [key: string]: boolean }>({});
	const navigate = useNavigate();
	const staff = useStaffInfo();
	const basePath = useControlPanelPath();

	// Check if user is in employee control panel
	const controlPanel = (staff?.controlPanel || (staff as any)?.control_panel || '').toLowerCase().trim();
	const isEmployeeControlPanel = 
		controlPanel === 'employee' || 
		controlPanel === 'employees' ||
		controlPanel.includes('employee');

	// Filter out reports not relevant to employees
	const availableReports = isEmployeeControlPanel
		? quickReports.filter(report => report.id !== 'fuel')
		: quickReports;

	const handleExport = async (reportId: string, format: string) => {
		const exportKey = `${reportId}-${format}`;
		
		try {
			setExporting(prev => ({ ...prev, [exportKey]: true }));
			
			let blob: Blob;
			let fileName: string;
			let mimeType: string;

			// Determine file extension and MIME type
			const formatLower = format.toLowerCase();
			if (formatLower === 'pdf') {
				mimeType = 'application/pdf';
			} else if (formatLower === 'excel') {
				mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
			} else if (formatLower === 'csv') {
				mimeType = 'text/csv';
			} else {
				mimeType = 'application/octet-stream';
			}

			// Call appropriate export function
			switch (reportId) {
				case 'progress':
					blob = await reportService.exportProjectProgressReport(formatLower as 'pdf' | 'excel');
					fileName = `project-progress-report-${Date.now()}.${formatLower === 'excel' ? 'xlsx' : formatLower}`;
					break;
				case 'fuel':
					blob = await reportService.exportFuelTransportReport(formatLower as 'pdf' | 'excel' | 'csv');
					fileName = `fuel-transport-report-${Date.now()}.${formatLower === 'excel' ? 'xlsx' : formatLower}`;
					break;
				case 'financial':
					blob = await reportService.exportFinancialReport(formatLower as 'pdf' | 'excel');
					fileName = `financial-report-${Date.now()}.${formatLower === 'excel' ? 'xlsx' : formatLower}`;
					break;
				case 'export':
					blob = await reportService.exportDataReport(formatLower as 'pdf' | 'excel' | 'csv');
					fileName = `data-export-${Date.now()}.${formatLower === 'excel' ? 'xlsx' : formatLower}`;
					break;
				default:
					throw new Error('Unknown report type');
			}

			// Create download link
			const url = window.URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			link.download = fileName;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			window.URL.revokeObjectURL(url);

			toast.success(`${format} report downloaded successfully!`);
			setOpen(false);
		} catch (error: any) {
			console.error(`Error exporting ${reportId} as ${format}:`, error);
			toast.error(error.message || `Failed to export ${format} report. Please try again.`);
		} finally {
			setExporting(prev => ({ ...prev, [exportKey]: false }));
		}
	};

	const handleViewReport = (path: string) => {
		const controlPanelPath = getControlPanelPath(path, basePath);
		navigate(controlPanelPath);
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
							{availableReports.map((report) => (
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
													{report.formats.map((format) => {
														const exportKey = `${report.id}-${format}`;
														const isExporting = exporting[exportKey];
														return (
															<Button
																key={format}
																variant="ghost"
																size="sm"
																onClick={() => handleExport(report.id, format)}
																disabled={isExporting}
																className="h-7 px-2 text-xs"
																title={`Export as ${format}`}
															>
																{isExporting ? (
																	<Icon icon="solar:loading-bold-duotone" size={12} className="animate-spin" />
																) : (
																	format
																)}
															</Button>
														);
													})}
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
										const path = getControlPanelPath("/settings/system", basePath);
										navigate(path);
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

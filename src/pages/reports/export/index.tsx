import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { Checkbox } from "@/ui/checkbox";
import { useState } from "react";

// Mock data for export options
const exportTemplates = [
	{
		id: "1",
		name: "Project Progress Report",
		description: "Comprehensive project status, milestones, and team performance",
		category: "Projects",
		format: "PDF",
		lastUsed: "2024-02-14",
		downloads: 15,
		status: "Active",
		fields: [
			"Project Name",
			"Client",
			"Manager",
			"Status",
			"Progress",
			"Milestones",
			"Team Members",
			"Budget Utilization",
			"Risks",
			"Timeline",
		],
	},
	{
		id: "2",
		name: "Financial Summary",
		description: "Revenue, expenses, profit/loss, and budget analysis",
		category: "Finance",
		format: "Excel",
		lastUsed: "2024-02-13",
		downloads: 23,
		status: "Active",
		fields: [
			"Period",
			"Revenue",
			"Expenses",
			"Net Profit",
			"Profit Margin",
			"Budget Allocated",
			"Budget Used",
			"Variance",
			"Trends",
		],
	},
	{
		id: "3",
		name: "Fuel Consumption Report",
		description: "Vehicle fuel usage, efficiency, and cost analysis",
		category: "Transport",
		format: "CSV",
		lastUsed: "2024-02-12",
		downloads: 8,
		status: "Active",
		fields: [
			"Vehicle",
			"Driver",
			"Project",
			"Date",
			"Distance",
			"Fuel Consumed",
			"Cost",
			"Efficiency",
			"Variance",
			"Status",
		],
	},
	{
		id: "4",
		name: "Team Performance Report",
		description: "Staff productivity, task completion, and performance metrics",
		category: "Teams",
		format: "PDF",
		lastUsed: "2024-02-10",
		downloads: 12,
		status: "Active",
		fields: [
			"Employee",
			"Role",
			"Department",
			"Tasks Completed",
			"Hours Worked",
			"Performance Score",
			"Projects",
			"Last Active",
			"Status",
		],
	},
	{
		id: "5",
		name: "Expense Analysis",
		description: "Detailed expense breakdown by category and project",
		category: "Finance",
		format: "Excel",
		lastUsed: "2024-02-08",
		downloads: 18,
		status: "Active",
		fields: [
			"Date",
			"Description",
			"Category",
			"Amount",
			"Project",
			"Submitted By",
			"Status",
			"Approved By",
			"Receipt",
			"Notes",
		],
	},
	{
		id: "6",
		name: "Maintenance Schedule",
		description: "Vehicle maintenance records and upcoming service reminders",
		category: "Transport",
		format: "PDF",
		lastUsed: "2024-02-05",
		downloads: 6,
		status: "Active",
		fields: [
			"Vehicle",
			"Service Type",
			"Date",
			"Cost",
			"Garage",
			"Technician",
			"Next Service",
			"Status",
			"Notes",
			"Receipt",
		],
	},
];

const exportFormats = ["PDF", "Excel", "CSV", "JSON"];
const categories = ["All Categories", "Projects", "Finance", "Transport", "Teams", "Reports"];
const timeRanges = ["Last 7 days", "Last 30 days", "Last 3 months", "Last year", "All time", "Custom range"];

export default function ExportData() {
	const [searchTerm, setSearchTerm] = useState("");
	const [categoryFilter, setCategoryFilter] = useState("All Categories");
	const [formatFilter, setFormatFilter] = useState("All Formats");
	const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
	const [showCustomExport, setShowCustomExport] = useState(false);
	const [showScheduledExports, setShowScheduledExports] = useState(false);

	// Filter templates based on search and filters
	const filteredTemplates = exportTemplates.filter((template) => {
		const matchesSearch =
			template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			template.description.toLowerCase().includes(searchTerm.toLowerCase());

		const matchesCategory = categoryFilter === "All Categories" || template.category === categoryFilter;
		const matchesFormat = formatFilter === "All Formats" || template.format === formatFilter;

		return matchesSearch && matchesCategory && matchesFormat;
	});

	const handleTemplateSelect = (templateId: string) => {
		setSelectedTemplates((prev) =>
			prev.includes(templateId) ? prev.filter((id) => id !== templateId) : [...prev, templateId],
		);
	};

	const handleSelectAll = () => {
		if (selectedTemplates.length === filteredTemplates.length) {
			setSelectedTemplates([]);
		} else {
			setSelectedTemplates(filteredTemplates.map((t) => t.id));
		}
	};

	const getCategoryColor = (category: string) => {
		switch (category) {
			case "Projects":
				return "bg-blue-100 text-blue-800";
			case "Finance":
				return "bg-green-100 text-green-800";
			case "Transport":
				return "bg-orange-100 text-orange-800";
			case "Teams":
				return "bg-purple-100 text-purple-800";
			case "Reports":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getFormatColor = (format: string) => {
		switch (format) {
			case "PDF":
				return "bg-red-100 text-red-800";
			case "Excel":
				return "bg-green-100 text-green-800";
			case "CSV":
				return "bg-blue-100 text-blue-800";
			case "JSON":
				return "bg-yellow-100 text-yellow-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Export Data
					</Title>
					<Text className="text-muted-foreground">Export reports, data, and analytics in various formats</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" onClick={() => setShowScheduledExports(true)} className="flex items-center gap-2">
						<Icon icon="solar:clock-circle-bold-duotone" size={20} />
						Scheduled Exports
					</Button>
					<Button onClick={() => setShowCustomExport(true)} className="flex items-center gap-2">
						<Icon icon="solar:settings-plus-bold-duotone" size={20} />
						Custom Export
					</Button>
				</div>
			</div>

			{/* Quick Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:file-text-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{exportTemplates.length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Export Templates
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:download-bold-duotone" size={24} className="text-green-500" />
							<div>
								<Text className="text-2xl font-bold">{exportTemplates.reduce((sum, t) => sum + t.downloads, 0)}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Downloads
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:check-circle-bold-duotone" size={24} className="text-purple-500" />
							<div>
								<Text className="text-2xl font-bold">{selectedTemplates.length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Selected
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:clock-circle-bold-duotone" size={24} className="text-orange-500" />
							<div>
								<Text className="text-2xl font-bold">3</Text>
								<Text variant="body2" className="text-muted-foreground">
									Scheduled
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters and Search */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search export templates..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={categoryFilter} onValueChange={setCategoryFilter}>
							<SelectTrigger className="w-full md:w-40">
								<SelectValue placeholder="Category" />
							</SelectTrigger>
							<SelectContent>
								{categories.map((category) => (
									<SelectItem key={category} value={category}>
										{category}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={formatFilter} onValueChange={setFormatFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Format" />
							</SelectTrigger>
							<SelectContent>
								{["All Formats", ...exportFormats].map((format) => (
									<SelectItem key={format} value={format}>
										{format}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Export Templates */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<Icon icon="solar:file-text-bold-duotone" size={20} />
							Export Templates ({filteredTemplates.length})
						</div>
						<div className="flex items-center gap-2">
							<Button variant="outline" size="sm" onClick={handleSelectAll}>
								{selectedTemplates.length === filteredTemplates.length ? "Deselect All" : "Select All"}
							</Button>
							<Button size="sm" disabled={selectedTemplates.length === 0} className="flex items-center gap-2">
								<Icon icon="solar:download-bold-duotone" size={16} />
								Export Selected ({selectedTemplates.length})
							</Button>
						</div>
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead className="w-12">
										<Checkbox
											checked={selectedTemplates.length === filteredTemplates.length && filteredTemplates.length > 0}
											onCheckedChange={handleSelectAll}
										/>
									</TableHead>
									<TableHead>Template</TableHead>
									<TableHead>Category</TableHead>
									<TableHead>Format</TableHead>
									<TableHead>Fields</TableHead>
									<TableHead>Usage</TableHead>
									<TableHead>Last Used</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredTemplates.map((template) => (
									<TableRow key={template.id}>
										<TableCell>
											<Checkbox
												checked={selectedTemplates.includes(template.id)}
												onCheckedChange={() => handleTemplateSelect(template.id)}
											/>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-semibold">{template.name}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{template.description}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Badge className={getCategoryColor(template.category)}>{template.category}</Badge>
										</TableCell>
										<TableCell>
											<Badge className={getFormatColor(template.format)}>{template.format}</Badge>
										</TableCell>
										<TableCell>
											<Text className="text-sm text-muted-foreground">{template.fields.length} fields</Text>
										</TableCell>
										<TableCell>
											<Text className="font-medium">{template.downloads}</Text>
											<Text variant="body2" className="text-muted-foreground text-xs">
												downloads
											</Text>
										</TableCell>
										<TableCell>
											<Text variant="body2" className="text-muted-foreground">
												{template.lastUsed}
											</Text>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Button variant="ghost" size="sm" title="Preview">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Download">
													<Icon icon="solar:download-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Edit">
													<Icon icon="solar:pen-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Schedule">
													<Icon icon="solar:clock-circle-bold-duotone" size={16} />
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</CardContent>
			</Card>

			{/* Custom Export Modal */}
			{showCustomExport && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Create Custom Export
								<Button variant="ghost" size="sm" onClick={() => setShowCustomExport(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Export Name *</Text>
										<Input placeholder="Enter export name" />
									</div>
									<div>
										<Text className="font-medium mb-2">Format *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select format" />
											</SelectTrigger>
											<SelectContent>
												{exportFormats.map((format) => (
													<SelectItem key={format} value={format}>
														{format}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Data Source *</Text>
									<Select>
										<SelectTrigger>
											<SelectValue placeholder="Select data source" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="projects">Projects</SelectItem>
											<SelectItem value="finance">Finance</SelectItem>
											<SelectItem value="transport">Transport</SelectItem>
											<SelectItem value="teams">Teams</SelectItem>
											<SelectItem value="all">All Data</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Date Range *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select range" />
											</SelectTrigger>
											<SelectContent>
												{timeRanges.map((range) => (
													<SelectItem key={range} value={range}>
														{range}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
									<div>
										<Text className="font-medium mb-2">Include Charts</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Yes/No" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="yes">Yes</SelectItem>
												<SelectItem value="no">No</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Custom Fields</Text>
									<div className="space-y-2">
										<div className="flex items-center space-x-2">
											<Checkbox id="field1" />
											<label htmlFor="field1" className="text-sm">
												Project Name
											</label>
										</div>
										<div className="flex items-center space-x-2">
											<Checkbox id="field2" />
											<label htmlFor="field2" className="text-sm">
												Client
											</label>
										</div>
										<div className="flex items-center space-x-2">
											<Checkbox id="field3" />
											<label htmlFor="field3" className="text-sm">
												Budget
											</label>
										</div>
										<div className="flex items-center space-x-2">
											<Checkbox id="field4" />
											<label htmlFor="field4" className="text-sm">
												Progress
											</label>
										</div>
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Description</Text>
									<Input placeholder="Enter description" />
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowCustomExport(false)}>
										Cancel
									</Button>
									<Button onClick={() => setShowCustomExport(false)}>Create Export</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Scheduled Exports Modal */}
			{showScheduledExports && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								Scheduled Exports
								<Button variant="ghost" size="sm" onClick={() => setShowScheduledExports(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<Text className="text-lg font-semibold">Active Scheduled Exports</Text>
								<div className="space-y-3">
									<Card className="p-4">
										<div className="flex items-center justify-between">
											<div>
												<Text className="font-semibold">Weekly Financial Report</Text>
												<Text className="text-sm text-muted-foreground">
													Every Monday at 9:00 AM | PDF | Sent to: finance@company.com
												</Text>
											</div>
											<div className="flex items-center gap-2">
												<Badge className="bg-green-100 text-green-800">Active</Badge>
												<Button variant="ghost" size="sm">
													Edit
												</Button>
												<Button variant="ghost" size="sm">
													Disable
												</Button>
											</div>
										</div>
									</Card>
									<Card className="p-4">
										<div className="flex items-center justify-between">
											<div>
												<Text className="font-semibold">Monthly Project Status</Text>
												<Text className="text-sm text-muted-foreground">
													Every 1st of month at 8:00 AM | Excel | Sent to: managers@company.com
												</Text>
											</div>
											<div className="flex items-center gap-2">
												<Badge className="bg-green-100 text-green-800">Active</Badge>
												<Button variant="ghost" size="sm">
													Edit
												</Button>
												<Button variant="ghost" size="sm">
													Disable
												</Button>
											</div>
										</div>
									</Card>
									<Card className="p-4">
										<div className="flex items-center justify-between">
											<div>
												<Text className="font-semibold">Daily Fuel Report</Text>
												<Text className="text-sm text-muted-foreground">
													Every day at 6:00 PM | CSV | Sent to: transport@company.com
												</Text>
											</div>
											<div className="flex items-center gap-2">
												<Badge className="bg-yellow-100 text-yellow-800">Paused</Badge>
												<Button variant="ghost" size="sm">
													Edit
												</Button>
												<Button variant="ghost" size="sm">
													Enable
												</Button>
											</div>
										</div>
									</Card>
								</div>
								<div className="flex justify-end gap-2">
									<Button variant="outline" onClick={() => setShowScheduledExports(false)}>
										Close
									</Button>
									<Button onClick={() => setShowScheduledExports(false)}>Create Schedule</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

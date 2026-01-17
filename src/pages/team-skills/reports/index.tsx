import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { toast } from "sonner";

export default function ReportsPage() {
	const navigate = useNavigate();
	const [reportType, setReportType] = useState("skills");
	const [format, setFormat] = useState("pdf");

	const reportTypes = [
		{ value: "skills", label: "Skills Overview Report", icon: "solar:diagram-bold-duotone" },
		{ value: "availability", label: "Availability Report", icon: "solar:calendar-bold-duotone" },
		{ value: "assignments", label: "Project Assignments Report", icon: "solar:folder-with-files-bold-duotone" },
		{ value: "performance", label: "Performance Report", icon: "solar:medal-ribbons-star-bold-duotone" },
		{ value: "gaps", label: "Skill Gap Analysis Report", icon: "solar:chart-2-bold-duotone" },
		{ value: "training", label: "Training & Development Report", icon: "solar:book-bookmark-bold-duotone" },
	];

	const handleGenerateReport = () => {
		toast.success(`Generating ${reportTypes.find(r => r.value === reportType)?.label} in ${format.toUpperCase()} format...`);
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Reports</h1>
					<Text className="text-gray-600 mt-1">
						Generate comprehensive reports on skills, availability, and performance
					</Text>
				</div>
				<Button onClick={() => navigate("/team-skills/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Report Generator */}
			<Card>
				<CardHeader>
					<CardTitle>Generate Report</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div>
						<Label>Report Type</Label>
						<Select value={reportType} onValueChange={setReportType}>
							<SelectTrigger>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{reportTypes.map((type) => (
									<SelectItem key={type.value} value={type.value}>
										{type.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div>
						<Label>Export Format</Label>
						<Select value={format} onValueChange={setFormat}>
							<SelectTrigger>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="pdf">PDF</SelectItem>
								<SelectItem value="excel">Excel</SelectItem>
								<SelectItem value="csv">CSV</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<Button onClick={handleGenerateReport} className="w-full">
						<Icon icon="solar:download-bold-duotone" size={16} className="mr-2" />
						Generate Report
					</Button>
				</CardContent>
			</Card>

			{/* Available Reports */}
			<Card>
				<CardHeader>
					<CardTitle>Available Reports</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						{reportTypes.map((type) => (
							<Card key={type.value} className="hover:bg-gray-50 cursor-pointer">
								<CardContent className="pt-4">
									<div className="flex items-center gap-3">
										<Icon icon={type.icon} size={32} className="text-purple-600" />
										<div className="flex-1">
											<Text className="font-medium">{type.label}</Text>
											<Text className="text-sm text-muted-foreground">
												Generate comprehensive report
											</Text>
										</div>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

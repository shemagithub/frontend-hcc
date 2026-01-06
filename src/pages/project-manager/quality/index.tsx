import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Progress } from "@/ui/progress";

// Mock data
const qualityChecklist = [
	{ id: 1, item: "Design meets client requirements", project: "WASAC Water Supply", status: "Compliant", checkedBy: "Dr. Sarah Johnson", date: "2024-02-14" },
	{ id: 2, item: "ESIA standards compliance", project: "RWB Infrastructure", status: "Non-Compliant", checkedBy: "Dr. Emily Davis", date: "2024-02-12" },
	{ id: 3, item: "Safety specifications included", project: "Water Treatment Plant", status: "Non-Compliant", checkedBy: "Eng. David Wilson", date: "2024-02-08" },
	{ id: 4, item: "International engineering standards", project: "REMA Impact Study", status: "Compliant", checkedBy: "Eng. Michael Brown", date: "2024-02-10" },
];

const complianceStatus = [
	{ category: "Contract Terms", project: "WASAC Water Supply", compliance: 95, status: "Compliant" },
	{ category: "ESIA Standards", project: "RWB Infrastructure", compliance: 75, status: "Partial" },
	{ category: "International Standards", project: "REMA Impact Study", compliance: 98, status: "Compliant" },
	{ category: "Safety Requirements", project: "Water Treatment Plant", compliance: 60, status: "Non-Compliant" },
];

const ncrReports = [
	{ id: 1, project: "Water Treatment Plant", issue: "Missing safety specifications in design", severity: "High", status: "Open", reportedBy: "Eng. David Wilson", date: "2024-02-08", correctiveAction: "Pending" },
	{ id: 2, project: "RWB Infrastructure", issue: "Incomplete ESIA documentation", severity: "Medium", status: "In Progress", reportedBy: "Dr. Emily Davis", date: "2024-02-12", correctiveAction: "Documentation update in progress" },
];

export default function QualityPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/compliance')) return 'compliance';
		if (location.pathname.includes('/esia')) return 'esia';
		if (location.pathname.includes('/ncr')) return 'ncr';
		return 'control';
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Quality & Compliance</h1>
					<Text className="text-gray-600 mt-1">
						Quality control checklists, compliance monitoring, and non-conformance reports
					</Text>
				</div>
				<Button onClick={() => navigate("/project-manager/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Overall Compliance</CardTitle>
						<Icon icon="solar:shield-check-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">82%</div>
						<Text variant="body2" className="text-muted-foreground">
							All projects
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Compliant Items</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							{qualityChecklist.filter(q => q.status === "Compliant").length}/{qualityChecklist.length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Quality checklist
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Non-Conformances</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{ncrReports.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							Active NCRs
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">ESIA Compliance</CardTitle>
						<Icon icon="solar:leaf-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">88%</div>
						<Text variant="body2" className="text-muted-foreground">
							Average score
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Quality Management</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="control">Quality Control</TabsTrigger>
							<TabsTrigger value="compliance">Compliance Check</TabsTrigger>
							<TabsTrigger value="esia">ESIA Standards</TabsTrigger>
							<TabsTrigger value="ncr">Non-Conformance</TabsTrigger>
						</TabsList>

						<TabsContent value="control" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Checklist Item</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Checked By</TableHead>
										<TableHead>Date</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{qualityChecklist.map((item) => (
										<TableRow key={item.id}>
											<TableCell className="font-medium">{item.item}</TableCell>
											<TableCell>{item.project}</TableCell>
											<TableCell>
												<Badge variant={item.status === "Compliant" ? "default" : "destructive"}>
													{item.status}
												</Badge>
											</TableCell>
											<TableCell>{item.checkedBy}</TableCell>
											<TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="compliance" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Category</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Compliance</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{complianceStatus.map((item, index) => (
										<TableRow key={index}>
											<TableCell className="font-medium">{item.category}</TableCell>
											<TableCell>{item.project}</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Progress value={item.compliance} className="w-32 h-2" />
													<span>{item.compliance}%</span>
												</div>
											</TableCell>
											<TableCell>
												<Badge variant={item.status === "Compliant" ? "default" : item.status === "Non-Compliant" ? "destructive" : "secondary"}>
													{item.status}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="esia" className="mt-4">
							<Card>
								<CardHeader>
									<CardTitle>ESIA Standards Compliance</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="space-y-4">
										<div className="p-4 rounded-lg border bg-green-50">
											<div className="flex items-center justify-between mb-2">
												<Text className="font-medium">Environmental Impact Assessment</Text>
												<Badge variant="default">Compliant</Badge>
											</div>
											<Text variant="body2" className="text-muted-foreground">
												All environmental requirements met
											</Text>
										</div>
										<div className="p-4 rounded-lg border bg-yellow-50">
											<div className="flex items-center justify-between mb-2">
												<Text className="font-medium">Social Impact Assessment</Text>
												<Badge variant="secondary">Partial</Badge>
											</div>
											<Text variant="body2" className="text-muted-foreground">
												Some sections need more detail
											</Text>
										</div>
										<div className="p-4 rounded-lg border bg-green-50">
											<div className="flex items-center justify-between mb-2">
												<Text className="font-medium">Biodiversity Assessment</Text>
												<Badge variant="default">Compliant</Badge>
											</div>
											<Text variant="body2" className="text-muted-foreground">
												Comprehensive assessment completed
											</Text>
										</div>
									</div>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="ncr" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Issue</TableHead>
										<TableHead>Severity</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Reported By</TableHead>
										<TableHead>Corrective Action</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{ncrReports.map((ncr) => (
										<TableRow key={ncr.id}>
											<TableCell className="font-medium">{ncr.project}</TableCell>
											<TableCell>{ncr.issue}</TableCell>
											<TableCell>
												<Badge variant={ncr.severity === "High" ? "destructive" : "secondary"}>
													{ncr.severity}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={ncr.status === "Open" ? "destructive" : "secondary"}>
													{ncr.status}
												</Badge>
											</TableCell>
											<TableCell>{ncr.reportedBy}</TableCell>
											<TableCell className="max-w-xs truncate">{ncr.correctiveAction}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


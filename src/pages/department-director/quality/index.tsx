import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { Progress } from "@/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";

// Mock data
const complianceStatus = {
	overall: 95,
	internationalStandards: 98,
	esiaRequirements: 92,
	safetyRequirements: 96,
	environmentalCompliance: 94,
};

const standardsStatus = [
	{ standard: "ISO 14001 (Environmental)", status: "Compliant", lastAudit: "2024-01-15", nextAudit: "2024-07-15", score: 98 },
	{ standard: "ISO 45001 (Safety)", status: "Compliant", lastAudit: "2024-01-20", nextAudit: "2024-07-20", score: 96 },
	{ standard: "IEC 62443 (Cybersecurity)", status: "Compliant", lastAudit: "2023-12-10", nextAudit: "2024-06-10", score: 94 },
	{ standard: "WHO Guidelines (Water)", status: "Compliant", lastAudit: "2024-02-01", nextAudit: "2024-08-01", score: 97 },
	{ standard: "World Bank ESIA", status: "Pending", lastAudit: "2023-11-15", nextAudit: "2024-05-15", score: 92 },
];

const esiaRequirements = [
	{ requirement: "Environmental Impact Assessment", status: "Completed", project: "WASAC Water Supply", date: "2024-02-10", compliance: "Compliant" },
	{ requirement: "Social Impact Assessment", status: "In Progress", project: "RWB Infrastructure", date: "2024-02-15", compliance: "Under Review" },
	{ requirement: "Biodiversity Assessment", status: "Completed", project: "REMA Impact Study", date: "2024-01-30", compliance: "Compliant" },
	{ requirement: "Stakeholder Engagement", status: "Pending", project: "Water Treatment Plant", date: "2024-03-01", compliance: "Not Started" },
	{ requirement: "Mitigation Plan", status: "Completed", project: "Energy Sector Analysis", date: "2024-02-05", compliance: "Compliant" },
];

const qualityIssues = [
	{ id: 1, project: "Water Treatment Plant", issue: "Missing safety specifications in design", severity: "High", status: "Open", assignedTo: "Eng. David Wilson", date: "2024-02-08" },
	{ id: 2, project: "RWB Infrastructure", issue: "Incomplete ESIA documentation", severity: "Medium", status: "In Progress", assignedTo: "Eng. Michael Brown", date: "2024-02-12" },
];

export default function QualityPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/compliance')) return 'compliance';
		if (location.pathname.includes('/standards')) return 'standards';
		if (location.pathname.includes('/esia')) return 'esia';
		return 'dashboard';
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Quality & Compliance</h1>
					<Text className="text-gray-600 mt-1">
						Monitor quality metrics, compliance status, and standards adherence
					</Text>
				</div>
				<Button onClick={() => navigate("/department-director/dashboard")}>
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
						<div className="text-2xl font-bold text-green-600">{complianceStatus.overall}%</div>
						<Text variant="body2" className="text-muted-foreground">
							All standards
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Standards Met</CardTitle>
						<Icon icon="solar:medal-ribbons-star-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							{standardsStatus.filter(s => s.status === "Compliant").length}/{standardsStatus.length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Active standards
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">ESIA Compliance</CardTitle>
						<Icon icon="solar:leaf-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">{complianceStatus.esiaRequirements}%</div>
						<Text variant="body2" className="text-muted-foreground">
							Requirements met
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Quality Issues</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{qualityIssues.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							Requires attention
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Quality & Compliance Management</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="dashboard">Quality Dashboard</TabsTrigger>
							<TabsTrigger value="compliance">Compliance Status</TabsTrigger>
							<TabsTrigger value="standards">Standards Review</TabsTrigger>
							<TabsTrigger value="esia">ESIA Requirements</TabsTrigger>
						</TabsList>

						<TabsContent value="dashboard" className="mt-4 space-y-4">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<Card>
									<CardHeader>
										<CardTitle>Compliance Breakdown</CardTitle>
									</CardHeader>
									<CardContent className="space-y-3">
										<div>
											<div className="flex justify-between mb-1">
												<Text variant="body2">International Standards</Text>
												<Text variant="body2" className="font-medium">{complianceStatus.internationalStandards}%</Text>
											</div>
											<Progress value={complianceStatus.internationalStandards} />
										</div>
										<div>
											<div className="flex justify-between mb-1">
												<Text variant="body2">ESIA Requirements</Text>
												<Text variant="body2" className="font-medium">{complianceStatus.esiaRequirements}%</Text>
											</div>
											<Progress value={complianceStatus.esiaRequirements} />
										</div>
										<div>
											<div className="flex justify-between mb-1">
												<Text variant="body2">Safety Requirements</Text>
												<Text variant="body2" className="font-medium">{complianceStatus.safetyRequirements}%</Text>
											</div>
											<Progress value={complianceStatus.safetyRequirements} />
										</div>
										<div>
											<div className="flex justify-between mb-1">
												<Text variant="body2">Environmental Compliance</Text>
												<Text variant="body2" className="font-medium">{complianceStatus.environmentalCompliance}%</Text>
											</div>
											<Progress value={complianceStatus.environmentalCompliance} />
										</div>
									</CardContent>
								</Card>

								<Card>
									<CardHeader>
										<CardTitle>Quality Issues</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-2">
											{qualityIssues.map((issue) => (
												<div key={issue.id} className="p-3 rounded-lg border border-red-200 bg-red-50">
													<div className="flex items-start justify-between mb-1">
														<Text className="font-medium">{issue.issue}</Text>
														<Badge variant="destructive">{issue.severity}</Badge>
													</div>
													<Text variant="body2" className="text-muted-foreground">
														{issue.project} • Assigned to: {issue.assignedTo}
													</Text>
													<Text variant="body2" className="text-xs text-muted-foreground mt-1">
														{new Date(issue.date).toLocaleDateString()} • {issue.status}
													</Text>
												</div>
											))}
										</div>
									</CardContent>
								</Card>
							</div>
						</TabsContent>

						<TabsContent value="compliance" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Category</TableHead>
										<TableHead>Compliance Score</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Last Review</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									<TableRow>
										<TableCell className="font-medium">International Standards</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={complianceStatus.internationalStandards} className="w-32 h-2" />
												<span>{complianceStatus.internationalStandards}%</span>
											</div>
										</TableCell>
										<TableCell><Badge variant="default">Compliant</Badge></TableCell>
										<TableCell>2024-02-01</TableCell>
									</TableRow>
									<TableRow>
										<TableCell className="font-medium">ESIA Requirements</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={complianceStatus.esiaRequirements} className="w-32 h-2" />
												<span>{complianceStatus.esiaRequirements}%</span>
											</div>
										</TableCell>
										<TableCell><Badge variant="default">Compliant</Badge></TableCell>
										<TableCell>2024-02-05</TableCell>
									</TableRow>
									<TableRow>
										<TableCell className="font-medium">Safety Requirements</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={complianceStatus.safetyRequirements} className="w-32 h-2" />
												<span>{complianceStatus.safetyRequirements}%</span>
											</div>
										</TableCell>
										<TableCell><Badge variant="default">Compliant</Badge></TableCell>
										<TableCell>2024-01-20</TableCell>
									</TableRow>
									<TableRow>
										<TableCell className="font-medium">Environmental Compliance</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={complianceStatus.environmentalCompliance} className="w-32 h-2" />
												<span>{complianceStatus.environmentalCompliance}%</span>
											</div>
										</TableCell>
										<TableCell><Badge variant="default">Compliant</Badge></TableCell>
										<TableCell>2024-02-10</TableCell>
									</TableRow>
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="standards" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Standard</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Score</TableHead>
										<TableHead>Last Audit</TableHead>
										<TableHead>Next Audit</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{standardsStatus.map((standard, index) => (
										<TableRow key={index}>
											<TableCell className="font-medium">{standard.standard}</TableCell>
											<TableCell>
												<Badge variant={standard.status === "Compliant" ? "default" : "secondary"}>
													{standard.status}
												</Badge>
											</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Progress value={standard.score} className="w-24 h-2" />
													<span>{standard.score}%</span>
												</div>
											</TableCell>
											<TableCell>{new Date(standard.lastAudit).toLocaleDateString()}</TableCell>
											<TableCell>{new Date(standard.nextAudit).toLocaleDateString()}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="esia" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Requirement</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Date</TableHead>
										<TableHead>Compliance</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{esiaRequirements.map((req, index) => (
										<TableRow key={index}>
											<TableCell className="font-medium">{req.requirement}</TableCell>
											<TableCell>{req.project}</TableCell>
											<TableCell>
												<Badge variant={
													req.status === "Completed" ? "default" :
													req.status === "In Progress" ? "secondary" :
													"outline"
												}>
													{req.status}
												</Badge>
											</TableCell>
											<TableCell>{new Date(req.date).toLocaleDateString()}</TableCell>
											<TableCell>
												<Badge variant={req.compliance === "Compliant" ? "default" : "outline"}>
													{req.compliance}
												</Badge>
											</TableCell>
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


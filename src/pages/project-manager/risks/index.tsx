import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Textarea } from "@/ui/textarea";

// Mock data
const mockRisks = [
	{ id: 1, project: "RWB Infrastructure", risk: "Timeline delay due to client feedback", probability: "High", impact: "High", severity: "High", status: "Active", owner: "Eng. Michael Brown", mitigation: "In Progress" },
	{ id: 2, project: "WASAC Water Supply", risk: "Resource availability constraint", probability: "Medium", impact: "Medium", severity: "Medium", status: "Mitigated", owner: "Project Manager", mitigation: "Completed" },
	{ id: 3, project: "Water Treatment Plant", risk: "Budget overrun risk", probability: "Medium", impact: "High", severity: "High", status: "Active", owner: "Project Manager", mitigation: "Monitoring" },
];

const mockIssues = [
	{ id: 1, project: "RWB Infrastructure", issue: "Client requested additional ESIA sections", severity: "High", status: "Open", reportedBy: "Eng. Michael Brown", date: "2024-02-12", description: "Client requires additional documentation for environmental impact assessment" },
	{ id: 2, project: "WASAC Water Supply", issue: "Design approval delayed", severity: "Medium", status: "In Progress", reportedBy: "Dr. Sarah Johnson", date: "2024-02-14", description: "Waiting for client feedback on design specifications" },
];

const mitigationActions = [
	{ id: 1, risk: "Timeline delay", project: "RWB Infrastructure", action: "Schedule additional client meetings", assignedTo: "Eng. Michael Brown", dueDate: "2024-02-20", status: "In Progress" },
	{ id: 2, risk: "Resource constraint", project: "WASAC Water Supply", action: "Hire additional engineer", assignedTo: "Project Manager", dueDate: "2024-02-18", status: "Completed" },
];

export default function RisksPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/issues')) return 'issues';
		if (location.pathname.includes('/mitigation')) return 'mitigation';
		if (location.pathname.includes('/escalation')) return 'escalation';
		return 'risks';
	});
	const [escalationNote, setEscalationNote] = useState("");

	const handleEscalate = (riskId: number) => {
		console.log(`Escalating risk ${riskId} to Department Director`);
		// Escalation logic would go here
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Risks & Issues</h1>
					<Text className="text-gray-600 mt-1">
						Manage project risks register, issue reporting, and mitigation actions
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button>
						<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
						Report Risk
					</Button>
					<Button variant="outline" onClick={() => navigate("/project-manager/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Risks</CardTitle>
						<Icon icon="solar:shield-warning-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{mockRisks.filter(r => r.status === "Active").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Requires attention
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">High Severity</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{mockRisks.filter(r => r.severity === "High").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Critical risks
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Open Issues</CardTitle>
						<Icon icon="solar:document-text-bold-duotone" size={20} className="text-yellow-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">
							{mockIssues.filter(i => i.status === "Open").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Needs resolution
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Mitigation Actions</CardTitle>
						<Icon icon="solar:checklist-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{mitigationActions.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							In progress
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Risks & Issues Management</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="risks">Risks Register</TabsTrigger>
							<TabsTrigger value="issues">Issue Reporting</TabsTrigger>
							<TabsTrigger value="mitigation">Mitigation Actions</TabsTrigger>
							<TabsTrigger value="escalation">Escalation</TabsTrigger>
						</TabsList>

						<TabsContent value="risks" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Risk</TableHead>
										<TableHead>Probability</TableHead>
										<TableHead>Impact</TableHead>
										<TableHead>Severity</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Owner</TableHead>
										<TableHead>Mitigation</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{mockRisks.map((risk) => (
										<TableRow key={risk.id}>
											<TableCell className="font-medium">{risk.project}</TableCell>
											<TableCell>{risk.risk}</TableCell>
											<TableCell>
												<Badge variant={risk.probability === "High" ? "destructive" : "secondary"}>
													{risk.probability}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={risk.impact === "High" ? "destructive" : "secondary"}>
													{risk.impact}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={risk.severity === "High" ? "destructive" : "secondary"}>
													{risk.severity}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={risk.status === "Active" ? "destructive" : "default"}>
													{risk.status}
												</Badge>
											</TableCell>
											<TableCell>{risk.owner}</TableCell>
											<TableCell>{risk.mitigation}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="issues" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Issue</TableHead>
										<TableHead>Severity</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Reported By</TableHead>
										<TableHead>Date</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{mockIssues.map((issue) => (
										<TableRow key={issue.id}>
											<TableCell className="font-medium">{issue.project}</TableCell>
											<TableCell>
												<div>
													<Text className="font-medium">{issue.issue}</Text>
													<Text variant="body2" className="text-muted-foreground text-xs">
														{issue.description}
													</Text>
												</div>
											</TableCell>
											<TableCell>
												<Badge variant={issue.severity === "High" ? "destructive" : "secondary"}>
													{issue.severity}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={issue.status === "Open" ? "destructive" : "secondary"}>
													{issue.status}
												</Badge>
											</TableCell>
											<TableCell>{issue.reportedBy}</TableCell>
											<TableCell>{new Date(issue.date).toLocaleDateString()}</TableCell>
											<TableCell>
												<Button variant="ghost" size="sm">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="mitigation" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Risk</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Action</TableHead>
										<TableHead>Assigned To</TableHead>
										<TableHead>Due Date</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{mitigationActions.map((action) => (
										<TableRow key={action.id}>
											<TableCell className="font-medium">{action.risk}</TableCell>
											<TableCell>{action.project}</TableCell>
											<TableCell>{action.action}</TableCell>
											<TableCell>{action.assignedTo}</TableCell>
											<TableCell>{new Date(action.dueDate).toLocaleDateString()}</TableCell>
											<TableCell>
												<Badge variant={action.status === "Completed" ? "default" : "secondary"}>
													{action.status}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="escalation" className="mt-4">
							<div className="space-y-4">
								{mockRisks.filter(r => r.severity === "High" && r.status === "Active").map((risk) => (
									<Card key={risk.id}>
										<CardHeader>
											<div className="flex items-center justify-between">
												<div>
													<CardTitle className="text-lg">{risk.risk}</CardTitle>
													<Text variant="body2" className="text-muted-foreground">
														{risk.project} • {risk.owner}
													</Text>
												</div>
												<Badge variant="destructive">High Severity</Badge>
											</div>
										</CardHeader>
										<CardContent className="space-y-4">
											<Textarea
												placeholder="Add escalation notes for Department Director..."
												value={escalationNote}
												onChange={(e) => setEscalationNote(e.target.value)}
											/>
											<Button onClick={() => handleEscalate(risk.id)} variant="destructive">
												<Icon icon="solar:arrow-up-bold-duotone" size={16} className="mr-2" />
												Escalate to Department Director
											</Button>
										</CardContent>
									</Card>
								))}
							</div>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


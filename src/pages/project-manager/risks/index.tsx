import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text, Title } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState, useEffect, useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Textarea } from "@/ui/textarea";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/ui/dialog";
import { Label } from "@/ui/label";
import { Progress } from "@/ui/progress";
import { toast } from "sonner";
import riskService, { type Risk, type Issue, type MitigationAction, type Escalation } from "@/api/services/riskService";
import projectService, { type Project } from "@/api/services/projectService";
import staffService, { type Staff } from "@/api/services/staffService";
import { format } from "date-fns";
import { useStaffInfo } from "@/store/staffStore";

export default function RisksPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const staffInfo = useStaffInfo();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/issues')) return 'issues';
		if (location.pathname.includes('/mitigation')) return 'mitigation';
		if (location.pathname.includes('/escalation')) return 'escalation';
		return 'risks';
	});
	const [risks, setRisks] = useState<Risk[]>([]);
	const [issues, setIssues] = useState<Issue[]>([]);
	const [mitigationActions, setMitigationActions] = useState<MitigationAction[]>([]);
	const [escalations, setEscalations] = useState<Escalation[]>([]);
	const [projects, setProjects] = useState<Project[]>([]);
	const [staffMembers, setStaffMembers] = useState<Staff[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [riskStats, setRiskStats] = useState({
		risks: { total: 0, active: 0, critical: 0, high: 0, mitigated: 0, escalated: 0 },
		issues: { total: 0, open: 0, critical: 0, high: 0, resolved: 0, escalated: 0 },
		mitigationActions: { total: 0, inProgress: 0, completed: 0, avgCompletionPercentage: 0 },
		escalations: { total: 0, pending: 0, inReview: 0, resolved: 0 }
	});
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [severityFilter, setSeverityFilter] = useState<string>("all");
	const [showRiskDialog, setShowRiskDialog] = useState<Risk | null>(null);
	const [showIssueDialog, setShowIssueDialog] = useState<Issue | null>(null);
	const [showMitigationDialog, setShowMitigationDialog] = useState<MitigationAction | null>(null);
	const [showEscalationDialog, setShowEscalationDialog] = useState<Escalation | null>(null);
	const [showCreateRiskDialog, setShowCreateRiskDialog] = useState(false);
	const [showCreateIssueDialog, setShowCreateIssueDialog] = useState(false);
	const [showCreateMitigationDialog, setShowCreateMitigationDialog] = useState(false);
	const [showCreateEscalationDialog, setShowCreateEscalationDialog] = useState(false);
	const [riskForm, setRiskForm] = useState({
		title: "",
		description: "",
		category: "Technical" as const,
		probability: "medium" as const,
		impact: "medium" as const,
		projectId: null as number | null,
		ownerId: null as number | null,
		mitigationStrategy: "",
		priority: "medium" as const
	});
	const [issueForm, setIssueForm] = useState({
		title: "",
		description: "",
		category: "Technical" as const,
		severity: "medium" as const,
		priority: "medium" as const,
		projectId: null as number | null,
		assignedTo: null as number | null
	});
	const [mitigationForm, setMitigationForm] = useState({
		riskId: null as number | null,
		title: "",
		description: "",
		actionType: "preventive" as const,
		assignedTo: null as number | null,
		dueDate: "",
		priority: "medium" as const
	});
	const [escalationForm, setEscalationForm] = useState({
		riskId: null as number | null,
		issueId: null as number | null,
		title: "",
		description: "",
		escalationType: "risk" as const,
		escalationLevel: "department_director" as const,
		urgencyReason: "",
		priority: "high" as const
	});
	const [isSubmitting, setIsSubmitting] = useState(false);

	useEffect(() => {
		loadData();
		loadProjects();
		loadStaffMembers();
	}, [activeTab]);

	const loadData = async () => {
		try {
			setIsLoading(true);
			const [statsResponse, risksResponse, issuesResponse, mitigationResponse, escalationResponse] = await Promise.all([
				riskService.getRiskStats(),
				riskService.getRisks({ limit: 1000, activeOnly: activeTab === 'risks' }),
				riskService.getIssues({ limit: 1000, openOnly: activeTab === 'issues' }),
				riskService.getMitigationActions({ limit: 1000 }),
				riskService.getEscalations({ limit: 1000, pendingOnly: activeTab === 'escalation' })
			]);

			if (statsResponse.success) {
				setRiskStats(statsResponse.data);
			}

			if (risksResponse.success) {
				setRisks(risksResponse.data || []);
			}

			if (issuesResponse.success) {
				setIssues(issuesResponse.data || []);
			}

			if (mitigationResponse.success) {
				setMitigationActions(mitigationResponse.data || []);
			}

			if (escalationResponse.success) {
				setEscalations(escalationResponse.data || []);
			}
		} catch (error: any) {
			console.error("Error loading risk data:", error);
			toast.error(error.message || "Failed to load risk data");
		} finally {
			setIsLoading(false);
		}
	};

	const loadProjects = async () => {
		try {
			const response = await projectService.getProjects({ limit: 1000 });
			if (response.success) {
				setProjects(response.data || []);
			}
		} catch (error: any) {
			console.error("Failed to load projects:", error);
		}
	};

	const loadStaffMembers = async () => {
		try {
			const response = await staffService.getStaff({ limit: 1000 });
			if (response.success) {
				setStaffMembers(response.data || []);
			}
		} catch (error: any) {
			console.error("Failed to load staff members:", error);
		}
	};

	const handleCreateRisk = async () => {
		if (!riskForm.title) {
			toast.error("Please fill in the risk title");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await riskService.createRisk({
				...riskForm,
				identifiedDate: new Date().toISOString().split('T')[0]
			});

			if (response.success) {
				toast.success("Risk created successfully");
				setShowCreateRiskDialog(false);
				setRiskForm({
					title: "",
					description: "",
					category: "Technical",
					probability: "medium",
					impact: "medium",
					projectId: null,
					ownerId: null,
					mitigationStrategy: "",
					priority: "medium"
				});
				loadData();
			} else {
				toast.error(response.message || "Failed to create risk");
			}
		} catch (error: any) {
			console.error("Error creating risk:", error);
			toast.error(error.message || "Failed to create risk");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCreateIssue = async () => {
		if (!issueForm.title || !issueForm.description) {
			toast.error("Please fill in all required fields");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await riskService.createIssue({
				...issueForm,
				reportDate: new Date().toISOString().split('T')[0]
			});

			if (response.success) {
				toast.success("Issue created successfully");
				setShowCreateIssueDialog(false);
				setIssueForm({
					title: "",
					description: "",
					category: "Technical",
					severity: "medium",
					priority: "medium",
					projectId: null,
					assignedTo: null
				});
				loadData();
			} else {
				toast.error(response.message || "Failed to create issue");
			}
		} catch (error: any) {
			console.error("Error creating issue:", error);
			toast.error(error.message || "Failed to create issue");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCreateMitigation = async () => {
		if (!mitigationForm.riskId || !mitigationForm.title) {
			toast.error("Please select a risk and fill in the action title");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await riskService.createMitigationAction({
				...mitigationForm,
				projectId: risks.find(r => r.dbId === mitigationForm.riskId)?.projectId || null
			});

			if (response.success) {
				toast.success("Mitigation action created successfully");
				setShowCreateMitigationDialog(false);
				setMitigationForm({
					riskId: null,
					title: "",
					description: "",
					actionType: "preventive",
					assignedTo: null,
					dueDate: "",
					priority: "medium"
				});
				loadData();
			} else {
				toast.error(response.message || "Failed to create mitigation action");
			}
		} catch (error: any) {
			console.error("Error creating mitigation action:", error);
			toast.error(error.message || "Failed to create mitigation action");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCreateEscalation = async () => {
		if (!escalationForm.title || !escalationForm.description || !escalationForm.escalationType) {
			toast.error("Please fill in all required fields");
			return;
		}

		if (escalationForm.escalationType === 'risk' && !escalationForm.riskId) {
			toast.error("Please select a risk to escalate");
			return;
		}

		if (escalationForm.escalationType === 'issue' && !escalationForm.issueId) {
			toast.error("Please select an issue to escalate");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await riskService.createEscalation({
				...escalationForm,
				escalationDate: new Date().toISOString().split('T')[0]
			});

			if (response.success) {
				toast.success("Escalation created successfully");
				setShowCreateEscalationDialog(false);
				setEscalationForm({
					riskId: null,
					issueId: null,
					title: "",
					description: "",
					escalationType: "risk",
					escalationLevel: "department_director",
					urgencyReason: "",
					priority: "high"
				});
				loadData();
			} else {
				toast.error(response.message || "Failed to create escalation");
			}
		} catch (error: any) {
			console.error("Error creating escalation:", error);
			toast.error(error.message || "Failed to create escalation");
		} finally {
			setIsSubmitting(false);
		}
	};

	const filteredRisks = useMemo(() => {
		let filtered = risks;
		if (searchTerm) {
			filtered = filtered.filter(r => 
				r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(r.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
				(r.projectName || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		if (statusFilter !== "all") {
			filtered = filtered.filter(r => r.status === statusFilter);
		}
		if (severityFilter !== "all") {
			filtered = filtered.filter(r => r.severity === severityFilter);
		}
		return filtered;
	}, [risks, searchTerm, statusFilter, severityFilter]);

	const filteredIssues = useMemo(() => {
		let filtered = issues;
		if (searchTerm) {
			filtered = filtered.filter(i => 
				i.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				i.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(i.projectName || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		if (statusFilter !== "all") {
			filtered = filtered.filter(i => i.status === statusFilter);
		}
		if (severityFilter !== "all") {
			filtered = filtered.filter(i => i.severity === severityFilter);
		}
		return filtered;
	}, [issues, searchTerm, statusFilter, severityFilter]);

	const filteredMitigations = useMemo(() => {
		let filtered = mitigationActions;
		if (searchTerm) {
			filtered = filtered.filter(m => 
				m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(m.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
				(m.riskTitle || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		if (statusFilter !== "all") {
			filtered = filtered.filter(m => m.status === statusFilter);
		}
		return filtered;
	}, [mitigationActions, searchTerm, statusFilter]);

	const filteredEscalations = useMemo(() => {
		let filtered = escalations;
		if (searchTerm) {
			filtered = filtered.filter(e => 
				e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				e.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(e.projectName || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		if (statusFilter !== "all") {
			filtered = filtered.filter(e => e.status === statusFilter);
		}
		return filtered;
	}, [escalations, searchTerm, statusFilter]);

	const getStatusColor = (status: string) => {
		switch (status) {
			case "identified":
			case "open":
			case "pending":
			case "planned":
				return "bg-blue-100 text-blue-800";
			case "assessed":
			case "in_progress":
			case "acknowledged":
			case "in_review":
				return "bg-yellow-100 text-yellow-800";
			case "mitigated":
			case "monitored":
			case "resolved":
			case "completed":
				return "bg-green-100 text-green-800";
			case "closed":
				return "bg-gray-100 text-gray-800";
			case "escalated":
			case "critical":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusLabel = (status: string) => {
		return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
	};

	const getSeverityColor = (severity: string) => {
		switch (severity) {
			case "critical":
			case "very_high":
				return "bg-red-100 text-red-800";
			case "high":
				return "bg-orange-100 text-orange-800";
			case "medium":
				return "bg-yellow-100 text-yellow-800";
			case "low":
				return "bg-green-100 text-green-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">Risks & Issues</Title>
					<Text className="text-muted-foreground mt-1">
						Manage project risks register, issue reporting, and mitigation actions
					</Text>
				</div>
				<div className="flex items-center gap-2">
					{activeTab === 'risks' && (
						<Button onClick={() => setShowCreateRiskDialog(true)}>
							<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
							Report Risk
						</Button>
					)}
					{activeTab === 'issues' && (
						<Button onClick={() => setShowCreateIssueDialog(true)}>
							<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
							Report Issue
						</Button>
					)}
					{activeTab === 'mitigation' && (
						<Button onClick={() => setShowCreateMitigationDialog(true)}>
							<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
							Add Mitigation Action
						</Button>
					)}
					{activeTab === 'escalation' && (
						<Button onClick={() => setShowCreateEscalationDialog(true)}>
							<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
							Create Escalation
						</Button>
					)}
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
							{riskStats.risks.active}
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
							{riskStats.risks.high + riskStats.risks.critical}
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
							{riskStats.issues.open}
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
						<div className="text-2xl font-bold text-blue-600">{riskStats.mitigationActions.inProgress}</div>
						<Text variant="body2" className="text-muted-foreground">
							In progress
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
						<CardTitle>Risks & Issues Management</CardTitle>
						<div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
							<Input
								placeholder="Search..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full md:w-64"
							/>
							<Select value={statusFilter} onValueChange={setStatusFilter}>
								<SelectTrigger className="w-full md:w-32">
									<SelectValue placeholder="Status" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Status</SelectItem>
									<SelectItem value="identified">Identified</SelectItem>
									<SelectItem value="assessed">Assessed</SelectItem>
									<SelectItem value="mitigated">Mitigated</SelectItem>
									<SelectItem value="open">Open</SelectItem>
									<SelectItem value="in_progress">In Progress</SelectItem>
									<SelectItem value="resolved">Resolved</SelectItem>
									<SelectItem value="closed">Closed</SelectItem>
									<SelectItem value="escalated">Escalated</SelectItem>
									<SelectItem value="pending">Pending</SelectItem>
									<SelectItem value="planned">Planned</SelectItem>
									<SelectItem value="completed">Completed</SelectItem>
								</SelectContent>
							</Select>
							{(activeTab === 'risks' || activeTab === 'issues') && (
								<Select value={severityFilter} onValueChange={setSeverityFilter}>
									<SelectTrigger className="w-full md:w-32">
										<SelectValue placeholder="Severity" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Severity</SelectItem>
										<SelectItem value="critical">Critical</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="low">Low</SelectItem>
									</SelectContent>
								</Select>
							)}
						</div>
					</div>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="risks">Risks Register ({riskStats.risks.active})</TabsTrigger>
							<TabsTrigger value="issues">Issue Reporting ({riskStats.issues.open})</TabsTrigger>
							<TabsTrigger value="mitigation">Mitigation Actions ({riskStats.mitigationActions.inProgress})</TabsTrigger>
							<TabsTrigger value="escalation">Escalation ({riskStats.escalations.pending + riskStats.escalations.inReview})</TabsTrigger>
						</TabsList>

						<TabsContent value="risks" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-8">
									<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
								</div>
							) : filteredRisks.length === 0 ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">No risks found</Text>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Risk ID</TableHead>
											<TableHead>Project</TableHead>
											<TableHead>Risk</TableHead>
											<TableHead>Probability</TableHead>
											<TableHead>Impact</TableHead>
											<TableHead>Severity</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Owner</TableHead>
											<TableHead>Risk Score</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredRisks.map((risk) => (
											<TableRow key={risk.id || risk.dbId}>
												<TableCell>
													<Text className="font-mono text-sm">{risk.id}</Text>
												</TableCell>
												<TableCell className="font-medium">{risk.projectName || risk.projectCode || "N/A"}</TableCell>
												<TableCell>
													<div>
														<Text className="font-semibold">{risk.title}</Text>
														{risk.description && (
															<Text variant="body2" className="text-muted-foreground line-clamp-1">
																{risk.description}
															</Text>
														)}
													</div>
												</TableCell>
												<TableCell>
													<Badge className={getSeverityColor(risk.probability || 'medium')}>
														{(risk.probability || 'medium').replace('_', ' ').charAt(0).toUpperCase() + (risk.probability || 'medium').replace('_', ' ').slice(1)}
													</Badge>
												</TableCell>
												<TableCell>
													<Badge className={getSeverityColor(risk.impact || 'medium')}>
														{(risk.impact || 'medium').charAt(0).toUpperCase() + (risk.impact || 'medium').slice(1)}
													</Badge>
												</TableCell>
												<TableCell>
													<Badge className={getSeverityColor(risk.severity || 'medium')}>
														{(risk.severity || 'medium').charAt(0).toUpperCase() + (risk.severity || 'medium').slice(1)}
													</Badge>
												</TableCell>
												<TableCell>
													<Badge className={getStatusColor(risk.status || 'identified')}>
														{getStatusLabel(risk.status || 'identified')}
													</Badge>
												</TableCell>
												<TableCell>{risk.ownerName || "Unassigned"}</TableCell>
												<TableCell>
													<Badge variant="outline">{risk.riskScore || 0}</Badge>
												</TableCell>
												<TableCell>
													<Button variant="ghost" size="sm" onClick={() => setShowRiskDialog(risk)}>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</TabsContent>

						<TabsContent value="issues" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-8">
									<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
								</div>
							) : filteredIssues.length === 0 ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">No issues found</Text>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Issue ID</TableHead>
											<TableHead>Project</TableHead>
											<TableHead>Issue</TableHead>
											<TableHead>Severity</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Reported By</TableHead>
											<TableHead>Assigned To</TableHead>
											<TableHead>Date</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredIssues.map((issue) => (
											<TableRow key={issue.id || issue.dbId}>
												<TableCell>
													<Text className="font-mono text-sm">{issue.id}</Text>
												</TableCell>
												<TableCell className="font-medium">{issue.projectName || issue.projectCode || "N/A"}</TableCell>
												<TableCell>
													<div>
														<Text className="font-semibold">{issue.title}</Text>
														<Text variant="body2" className="text-muted-foreground line-clamp-1">
															{issue.description}
														</Text>
													</div>
												</TableCell>
												<TableCell>
													<Badge className={getSeverityColor(issue.severity || 'medium')}>
														{(issue.severity || 'medium').charAt(0).toUpperCase() + (issue.severity || 'medium').slice(1)}
													</Badge>
												</TableCell>
												<TableCell>
													<Badge className={getStatusColor(issue.status || 'open')}>
														{getStatusLabel(issue.status || 'open')}
													</Badge>
												</TableCell>
												<TableCell>{issue.reportedByName || "N/A"}</TableCell>
												<TableCell>{issue.assignedToName || "Unassigned"}</TableCell>
												<TableCell>
													{issue.reportDate ? format(new Date(issue.reportDate), 'MMM dd, yyyy') : 'N/A'}
												</TableCell>
												<TableCell>
													<Button variant="ghost" size="sm" onClick={() => setShowIssueDialog(issue)}>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</TabsContent>

						<TabsContent value="mitigation" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-8">
									<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
								</div>
							) : filteredMitigations.length === 0 ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">No mitigation actions found</Text>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Action ID</TableHead>
											<TableHead>Risk</TableHead>
											<TableHead>Project</TableHead>
											<TableHead>Action</TableHead>
											<TableHead>Type</TableHead>
											<TableHead>Assigned To</TableHead>
											<TableHead>Due Date</TableHead>
											<TableHead>Progress</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredMitigations.map((action) => (
											<TableRow key={action.id || action.dbId}>
												<TableCell>
													<Text className="font-mono text-sm">{action.id}</Text>
												</TableCell>
												<TableCell className="font-medium">{action.riskTitle || action.riskReference || "N/A"}</TableCell>
												<TableCell>{action.projectName || action.projectCode || "N/A"}</TableCell>
												<TableCell>
													<div>
														<Text className="font-semibold">{action.title}</Text>
														{action.description && (
															<Text variant="body2" className="text-muted-foreground line-clamp-1">
																{action.description}
															</Text>
														)}
													</div>
												</TableCell>
												<TableCell>
													<Badge variant="secondary">{action.actionType || "Preventive"}</Badge>
												</TableCell>
												<TableCell>{action.assignedToName || "Unassigned"}</TableCell>
												<TableCell>
													{action.dueDate ? format(new Date(action.dueDate), 'MMM dd, yyyy') : 'N/A'}
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-2 w-32">
														<Progress value={action.completionPercentage || 0} className="h-2" />
														<span className="text-sm">{action.completionPercentage || 0}%</span>
													</div>
												</TableCell>
												<TableCell>
													<Badge className={getStatusColor(action.status || 'planned')}>
														{getStatusLabel(action.status || 'planned')}
													</Badge>
												</TableCell>
												<TableCell>
													<Button variant="ghost" size="sm" onClick={() => setShowMitigationDialog(action)}>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</TabsContent>

						<TabsContent value="escalation" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-8">
									<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
								</div>
							) : filteredEscalations.length === 0 ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">No escalations found</Text>
								</div>
							) : (
								<div className="space-y-4">
									{filteredEscalations.map((escalation) => (
										<Card key={escalation.id || escalation.dbId}>
											<CardHeader>
												<div className="flex items-center justify-between">
													<div>
														<CardTitle className="text-lg">{escalation.title}</CardTitle>
														<Text variant="body2" className="text-muted-foreground">
															{escalation.projectName || escalation.projectCode || "N/A"} • 
															{escalation.riskTitle && ` Risk: ${escalation.riskTitle}`}
															{escalation.issueTitle && ` Issue: ${escalation.issueTitle}`}
														</Text>
													</div>
													<Badge className={getSeverityColor(escalation.priority || 'high')}>
														{escalation.escalationLevel?.replace('_', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
													</Badge>
												</div>
											</CardHeader>
											<CardContent className="space-y-4">
												<Text variant="body2">{escalation.description}</Text>
												{escalation.urgencyReason && (
													<div>
														<Text variant="body2" className="font-semibold">Urgency Reason:</Text>
														<Text variant="body2" className="text-muted-foreground">{escalation.urgencyReason}</Text>
													</div>
												)}
												<div className="flex items-center gap-2">
													<Badge className={getStatusColor(escalation.status || 'pending')}>
														{getStatusLabel(escalation.status || 'pending')}
													</Badge>
													<Text variant="body2" className="text-muted-foreground">
														Escalated by {escalation.escalatedByName || "N/A"} on {escalation.escalationDate ? format(new Date(escalation.escalationDate), 'MMM dd, yyyy') : 'N/A'}
													</Text>
												</div>
												<div className="flex items-center gap-2">
													<Button variant="ghost" size="sm" onClick={() => setShowEscalationDialog(escalation)}>
														<Icon icon="solar:eye-bold-duotone" size={16} className="mr-2" />
														View Details
													</Button>
												</div>
											</CardContent>
										</Card>
									))}
								</div>
							)}
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>

			{/* Create Risk Dialog */}
			<Dialog open={showCreateRiskDialog} onOpenChange={setShowCreateRiskDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Report New Risk</DialogTitle>
						<DialogDescription>
							Identify and register a new project risk
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div>
							<Label htmlFor="riskTitle">Risk Title *</Label>
							<Input
								id="riskTitle"
								value={riskForm.title}
								onChange={(e) => setRiskForm({ ...riskForm, title: e.target.value })}
								placeholder="Enter risk title"
							/>
						</div>
						<div>
							<Label htmlFor="riskDescription">Description</Label>
							<Textarea
								id="riskDescription"
								value={riskForm.description}
								onChange={(e) => setRiskForm({ ...riskForm, description: e.target.value })}
								placeholder="Describe the risk"
								rows={4}
							/>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="riskProject">Project</Label>
								<Select
									value={riskForm.projectId?.toString() || ""}
									onValueChange={(value) => setRiskForm({ ...riskForm, projectId: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="riskProject">
										<SelectValue placeholder="Select project" />
									</SelectTrigger>
									<SelectContent>
										{projects.map((project) => (
											<SelectItem key={project.id} value={project.dbId?.toString() || project.id}>
												{project.name} ({project.projectCode})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="riskCategory">Category</Label>
								<Select
									value={riskForm.category}
									onValueChange={(value) => setRiskForm({ ...riskForm, category: value as any })}
								>
									<SelectTrigger id="riskCategory">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Technical">Technical</SelectItem>
										<SelectItem value="Financial">Financial</SelectItem>
										<SelectItem value="Schedule">Schedule</SelectItem>
										<SelectItem value="Resource">Resource</SelectItem>
										<SelectItem value="Stakeholder">Stakeholder</SelectItem>
										<SelectItem value="Environmental">Environmental</SelectItem>
										<SelectItem value="Legal">Legal</SelectItem>
										<SelectItem value="Other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="riskProbability">Probability</Label>
								<Select
									value={riskForm.probability}
									onValueChange={(value) => setRiskForm({ ...riskForm, probability: value as any })}
								>
									<SelectTrigger id="riskProbability">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="very_high">Very High</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="riskImpact">Impact</Label>
								<Select
									value={riskForm.impact}
									onValueChange={(value) => setRiskForm({ ...riskForm, impact: value as any })}
								>
									<SelectTrigger id="riskImpact">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="critical">Critical</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="riskOwner">Risk Owner</Label>
								<Select
									value={riskForm.ownerId?.toString() || ""}
									onValueChange={(value) => setRiskForm({ ...riskForm, ownerId: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="riskOwner">
										<SelectValue placeholder="Select owner" />
									</SelectTrigger>
									<SelectContent>
										{staffMembers.map((staff) => (
											<SelectItem key={staff.id} value={staff.dbId?.toString() || staff.id}>
												{staff.firstName} {staff.lastName}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="riskPriority">Priority</Label>
								<Select
									value={riskForm.priority}
									onValueChange={(value) => setRiskForm({ ...riskForm, priority: value as any })}
								>
									<SelectTrigger id="riskPriority">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="urgent">Urgent</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
						<div>
							<Label htmlFor="riskMitigation">Mitigation Strategy</Label>
							<Textarea
								id="riskMitigation"
								value={riskForm.mitigationStrategy}
								onChange={(e) => setRiskForm({ ...riskForm, mitigationStrategy: e.target.value })}
								placeholder="Describe mitigation strategy"
								rows={3}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setShowCreateRiskDialog(false)} disabled={isSubmitting}>
							Cancel
						</Button>
						<Button onClick={handleCreateRisk} disabled={isSubmitting || !riskForm.title}>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
									Create Risk
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Create Issue Dialog */}
			<Dialog open={showCreateIssueDialog} onOpenChange={setShowCreateIssueDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Report New Issue</DialogTitle>
						<DialogDescription>
							Report a project issue that needs attention
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div>
							<Label htmlFor="issueTitle">Issue Title *</Label>
							<Input
								id="issueTitle"
								value={issueForm.title}
								onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })}
								placeholder="Enter issue title"
							/>
						</div>
						<div>
							<Label htmlFor="issueDescription">Description *</Label>
							<Textarea
								id="issueDescription"
								value={issueForm.description}
								onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })}
								placeholder="Describe the issue"
								rows={4}
							/>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="issueProject">Project</Label>
								<Select
									value={issueForm.projectId?.toString() || ""}
									onValueChange={(value) => setIssueForm({ ...issueForm, projectId: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="issueProject">
										<SelectValue placeholder="Select project" />
									</SelectTrigger>
									<SelectContent>
										{projects.map((project) => (
											<SelectItem key={project.id} value={project.dbId?.toString() || project.id}>
												{project.name} ({project.projectCode})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="issueCategory">Category</Label>
								<Select
									value={issueForm.category}
									onValueChange={(value) => setIssueForm({ ...issueForm, category: value as any })}
								>
									<SelectTrigger id="issueCategory">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Technical">Technical</SelectItem>
										<SelectItem value="Financial">Financial</SelectItem>
										<SelectItem value="Schedule">Schedule</SelectItem>
										<SelectItem value="Resource">Resource</SelectItem>
										<SelectItem value="Stakeholder">Stakeholder</SelectItem>
										<SelectItem value="Quality">Quality</SelectItem>
										<SelectItem value="Communication">Communication</SelectItem>
										<SelectItem value="Other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="issueSeverity">Severity</Label>
								<Select
									value={issueForm.severity}
									onValueChange={(value) => setIssueForm({ ...issueForm, severity: value as any })}
								>
									<SelectTrigger id="issueSeverity">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="critical">Critical</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="issuePriority">Priority</Label>
								<Select
									value={issueForm.priority}
									onValueChange={(value) => setIssueForm({ ...issueForm, priority: value as any })}
								>
									<SelectTrigger id="issuePriority">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="urgent">Urgent</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="issueAssignedTo">Assign To</Label>
								<Select
									value={issueForm.assignedTo?.toString() || ""}
									onValueChange={(value) => setIssueForm({ ...issueForm, assignedTo: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="issueAssignedTo">
										<SelectValue placeholder="Select assignee" />
									</SelectTrigger>
									<SelectContent>
										{staffMembers.map((staff) => (
											<SelectItem key={staff.id} value={staff.dbId?.toString() || staff.id}>
												{staff.firstName} {staff.lastName}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setShowCreateIssueDialog(false)} disabled={isSubmitting}>
							Cancel
						</Button>
						<Button onClick={handleCreateIssue} disabled={isSubmitting || !issueForm.title || !issueForm.description}>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
									Create Issue
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Create Mitigation Action Dialog */}
			<Dialog open={showCreateMitigationDialog} onOpenChange={setShowCreateMitigationDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Add Mitigation Action</DialogTitle>
						<DialogDescription>
							Create a mitigation action for a risk
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div>
							<Label htmlFor="mitigationRisk">Risk *</Label>
							<Select
								value={mitigationForm.riskId?.toString() || ""}
								onValueChange={(value) => setMitigationForm({ ...mitigationForm, riskId: value ? parseInt(value) : null })}
							>
								<SelectTrigger id="mitigationRisk">
									<SelectValue placeholder="Select risk" />
								</SelectTrigger>
								<SelectContent>
									{risks.filter(r => r.status !== 'closed').map((risk) => (
										<SelectItem key={risk.id} value={risk.dbId?.toString() || risk.id}>
											{risk.id} - {risk.title}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label htmlFor="mitigationTitle">Action Title *</Label>
							<Input
								id="mitigationTitle"
								value={mitigationForm.title}
								onChange={(e) => setMitigationForm({ ...mitigationForm, title: e.target.value })}
								placeholder="Enter action title"
							/>
						</div>
						<div>
							<Label htmlFor="mitigationDescription">Description</Label>
							<Textarea
								id="mitigationDescription"
								value={mitigationForm.description}
								onChange={(e) => setMitigationForm({ ...mitigationForm, description: e.target.value })}
								placeholder="Describe the mitigation action"
								rows={4}
							/>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="mitigationType">Action Type</Label>
								<Select
									value={mitigationForm.actionType}
									onValueChange={(value) => setMitigationForm({ ...mitigationForm, actionType: value as any })}
								>
									<SelectTrigger id="mitigationType">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="preventive">Preventive</SelectItem>
										<SelectItem value="corrective">Corrective</SelectItem>
										<SelectItem value="contingency">Contingency</SelectItem>
										<SelectItem value="monitoring">Monitoring</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="mitigationAssignedTo">Assign To</Label>
								<Select
									value={mitigationForm.assignedTo?.toString() || ""}
									onValueChange={(value) => setMitigationForm({ ...mitigationForm, assignedTo: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="mitigationAssignedTo">
										<SelectValue placeholder="Select assignee" />
									</SelectTrigger>
									<SelectContent>
										{staffMembers.map((staff) => (
											<SelectItem key={staff.id} value={staff.dbId?.toString() || staff.id}>
												{staff.firstName} {staff.lastName}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="mitigationDueDate">Due Date</Label>
								<Input
									id="mitigationDueDate"
									type="date"
									value={mitigationForm.dueDate}
									onChange={(e) => setMitigationForm({ ...mitigationForm, dueDate: e.target.value })}
								/>
							</div>
							<div>
								<Label htmlFor="mitigationPriority">Priority</Label>
								<Select
									value={mitigationForm.priority}
									onValueChange={(value) => setMitigationForm({ ...mitigationForm, priority: value as any })}
								>
									<SelectTrigger id="mitigationPriority">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="urgent">Urgent</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setShowCreateMitigationDialog(false)} disabled={isSubmitting}>
							Cancel
						</Button>
						<Button onClick={handleCreateMitigation} disabled={isSubmitting || !mitigationForm.riskId || !mitigationForm.title}>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
									Create Action
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Create Escalation Dialog */}
			<Dialog open={showCreateEscalationDialog} onOpenChange={setShowCreateEscalationDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Create Escalation</DialogTitle>
						<DialogDescription>
							Escalate a risk or issue to higher management
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div>
							<Label htmlFor="escalationType">Escalation Type *</Label>
							<Select
								value={escalationForm.escalationType}
								onValueChange={(value) => setEscalationForm({ ...escalationForm, escalationType: value as any, riskId: null, issueId: null })}
							>
								<SelectTrigger id="escalationType">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="risk">Risk</SelectItem>
									<SelectItem value="issue">Issue</SelectItem>
									<SelectItem value="general">General</SelectItem>
								</SelectContent>
							</Select>
						</div>
						{escalationForm.escalationType === 'risk' && (
							<div>
								<Label htmlFor="escalationRisk">Risk *</Label>
								<Select
									value={escalationForm.riskId?.toString() || ""}
									onValueChange={(value) => setEscalationForm({ ...escalationForm, riskId: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="escalationRisk">
										<SelectValue placeholder="Select risk" />
									</SelectTrigger>
									<SelectContent>
										{risks.filter(r => r.status !== 'closed' && r.status !== 'escalated').map((risk) => (
											<SelectItem key={risk.id} value={risk.dbId?.toString() || risk.id}>
												{risk.id} - {risk.title}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						)}
						{escalationForm.escalationType === 'issue' && (
							<div>
								<Label htmlFor="escalationIssue">Issue *</Label>
								<Select
									value={escalationForm.issueId?.toString() || ""}
									onValueChange={(value) => setEscalationForm({ ...escalationForm, issueId: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="escalationIssue">
										<SelectValue placeholder="Select issue" />
									</SelectTrigger>
									<SelectContent>
										{issues.filter(i => i.status !== 'closed' && i.status !== 'escalated').map((issue) => (
											<SelectItem key={issue.id} value={issue.dbId?.toString() || issue.id}>
												{issue.id} - {issue.title}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						)}
						<div>
							<Label htmlFor="escalationTitle">Title *</Label>
							<Input
								id="escalationTitle"
								value={escalationForm.title}
								onChange={(e) => setEscalationForm({ ...escalationForm, title: e.target.value })}
								placeholder="Enter escalation title"
							/>
						</div>
						<div>
							<Label htmlFor="escalationDescription">Description *</Label>
							<Textarea
								id="escalationDescription"
								value={escalationForm.description}
								onChange={(e) => setEscalationForm({ ...escalationForm, description: e.target.value })}
								placeholder="Describe why this needs escalation"
								rows={4}
							/>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="escalationLevel">Escalation Level</Label>
								<Select
									value={escalationForm.escalationLevel}
									onValueChange={(value) => setEscalationForm({ ...escalationForm, escalationLevel: value as any })}
								>
									<SelectTrigger id="escalationLevel">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="project_manager">Project Manager</SelectItem>
										<SelectItem value="department_director">Department Director</SelectItem>
										<SelectItem value="executive">Executive</SelectItem>
										<SelectItem value="board">Board</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="escalationPriority">Priority</Label>
								<Select
									value={escalationForm.priority}
									onValueChange={(value) => setEscalationForm({ ...escalationForm, priority: value as any })}
								>
									<SelectTrigger id="escalationPriority">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="urgent">Urgent</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
						<div>
							<Label htmlFor="escalationUrgency">Urgency Reason</Label>
							<Textarea
								id="escalationUrgency"
								value={escalationForm.urgencyReason}
								onChange={(e) => setEscalationForm({ ...escalationForm, urgencyReason: e.target.value })}
								placeholder="Explain why this requires escalation"
								rows={3}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setShowCreateEscalationDialog(false)} disabled={isSubmitting}>
							Cancel
						</Button>
						<Button onClick={handleCreateEscalation} disabled={isSubmitting || !escalationForm.title || !escalationForm.description || 
							(escalationForm.escalationType === 'risk' && !escalationForm.riskId) ||
							(escalationForm.escalationType === 'issue' && !escalationForm.issueId)}>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>
									<Icon icon="solar:arrow-up-bold-duotone" className="mr-2 h-4 w-4" />
									Create Escalation
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Risk Detail Dialog */}
			<Dialog open={showRiskDialog !== null} onOpenChange={(open) => {
				if (!open) setShowRiskDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Risk Details</DialogTitle>
						<DialogDescription>
							{showRiskDialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showRiskDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Risk ID</Label>
									<Text className="font-mono">{showRiskDialog.id}</Text>
								</div>
								<div>
									<Label>Project</Label>
									<Text>{showRiskDialog.projectName || showRiskDialog.projectCode || "N/A"}</Text>
								</div>
								<div>
									<Label>Category</Label>
									<Text>{showRiskDialog.category || "Technical"}</Text>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showRiskDialog.status || 'identified')}>
										{getStatusLabel(showRiskDialog.status || 'identified')}
									</Badge>
								</div>
								<div>
									<Label>Probability</Label>
									<Badge className={getSeverityColor(showRiskDialog.probability || 'medium')}>
										{(showRiskDialog.probability || 'medium').replace('_', ' ').charAt(0).toUpperCase() + (showRiskDialog.probability || 'medium').replace('_', ' ').slice(1)}
									</Badge>
								</div>
								<div>
									<Label>Impact</Label>
									<Badge className={getSeverityColor(showRiskDialog.impact || 'medium')}>
										{(showRiskDialog.impact || 'medium').charAt(0).toUpperCase() + (showRiskDialog.impact || 'medium').slice(1)}
									</Badge>
								</div>
								<div>
									<Label>Severity</Label>
									<Badge className={getSeverityColor(showRiskDialog.severity || 'medium')}>
										{(showRiskDialog.severity || 'medium').charAt(0).toUpperCase() + (showRiskDialog.severity || 'medium').slice(1)}
									</Badge>
								</div>
								<div>
									<Label>Risk Score</Label>
									<Text className="font-semibold">{showRiskDialog.riskScore || 0}</Text>
								</div>
								<div>
									<Label>Owner</Label>
									<Text>{showRiskDialog.ownerName || "Unassigned"}</Text>
								</div>
								<div>
									<Label>Identified By</Label>
									<Text>{showRiskDialog.identifiedByName || "N/A"}</Text>
								</div>
								<div>
									<Label>Identified Date</Label>
									<Text>{showRiskDialog.identifiedDate ? format(new Date(showRiskDialog.identifiedDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
							</div>
							{showRiskDialog.description && (
								<div>
									<Label>Description</Label>
									<Text>{showRiskDialog.description}</Text>
								</div>
							)}
							{showRiskDialog.mitigationStrategy && (
								<div>
									<Label>Mitigation Strategy</Label>
									<Text>{showRiskDialog.mitigationStrategy}</Text>
								</div>
							)}
							{showRiskDialog.contingencyPlan && (
								<div>
									<Label>Contingency Plan</Label>
									<Text>{showRiskDialog.contingencyPlan}</Text>
								</div>
							)}
							{showRiskDialog.residualRisk && (
								<div>
									<Label>Residual Risk</Label>
									<Text>{showRiskDialog.residualRisk}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Issue Detail Dialog */}
			<Dialog open={showIssueDialog !== null} onOpenChange={(open) => {
				if (!open) setShowIssueDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Issue Details</DialogTitle>
						<DialogDescription>
							{showIssueDialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showIssueDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Issue ID</Label>
									<Text className="font-mono">{showIssueDialog.id}</Text>
								</div>
								<div>
									<Label>Project</Label>
									<Text>{showIssueDialog.projectName || showIssueDialog.projectCode || "N/A"}</Text>
								</div>
								<div>
									<Label>Category</Label>
									<Text>{showIssueDialog.category || "Technical"}</Text>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showIssueDialog.status || 'open')}>
										{getStatusLabel(showIssueDialog.status || 'open')}
									</Badge>
								</div>
								<div>
									<Label>Severity</Label>
									<Badge className={getSeverityColor(showIssueDialog.severity || 'medium')}>
										{(showIssueDialog.severity || 'medium').charAt(0).toUpperCase() + (showIssueDialog.severity || 'medium').slice(1)}
									</Badge>
								</div>
								<div>
									<Label>Priority</Label>
									<Text>{showIssueDialog.priority || "Medium"}</Text>
								</div>
								<div>
									<Label>Reported By</Label>
									<Text>{showIssueDialog.reportedByName || "N/A"}</Text>
								</div>
								<div>
									<Label>Report Date</Label>
									<Text>{showIssueDialog.reportDate ? format(new Date(showIssueDialog.reportDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
								<div>
									<Label>Assigned To</Label>
									<Text>{showIssueDialog.assignedToName || "Unassigned"}</Text>
								</div>
								{showIssueDialog.resolutionDate && (
									<div>
										<Label>Resolution Date</Label>
										<Text>{format(new Date(showIssueDialog.resolutionDate), 'MMM dd, yyyy')}</Text>
									</div>
								)}
							</div>
							<div>
								<Label>Description</Label>
								<Text>{showIssueDialog.description}</Text>
							</div>
							{showIssueDialog.resolution && (
								<div>
									<Label>Resolution</Label>
									<Text>{showIssueDialog.resolution}</Text>
								</div>
							)}
							{showIssueDialog.relatedRiskReference && (
								<div>
									<Label>Related Risk</Label>
									<Text>{showIssueDialog.relatedRiskReference}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Mitigation Action Detail Dialog */}
			<Dialog open={showMitigationDialog !== null} onOpenChange={(open) => {
				if (!open) setShowMitigationDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Mitigation Action Details</DialogTitle>
						<DialogDescription>
							{showMitigationDialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showMitigationDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Action ID</Label>
									<Text className="font-mono">{showMitigationDialog.id}</Text>
								</div>
								<div>
									<Label>Risk</Label>
									<Text>{showMitigationDialog.riskTitle || showMitigationDialog.riskReference || "N/A"}</Text>
								</div>
								<div>
									<Label>Project</Label>
									<Text>{showMitigationDialog.projectName || showMitigationDialog.projectCode || "N/A"}</Text>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showMitigationDialog.status || 'planned')}>
										{getStatusLabel(showMitigationDialog.status || 'planned')}
									</Badge>
								</div>
								<div>
									<Label>Action Type</Label>
									<Text>{showMitigationDialog.actionType || "Preventive"}</Text>
								</div>
								<div>
									<Label>Assigned To</Label>
									<Text>{showMitigationDialog.assignedToName || "Unassigned"}</Text>
								</div>
								<div>
									<Label>Due Date</Label>
									<Text>{showMitigationDialog.dueDate ? format(new Date(showMitigationDialog.dueDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
								<div>
									<Label>Completion</Label>
									<div className="flex items-center gap-2">
										<Progress value={showMitigationDialog.completionPercentage || 0} className="w-24 h-2" />
										<span className="text-sm">{showMitigationDialog.completionPercentage || 0}%</span>
									</div>
								</div>
							</div>
							{showMitigationDialog.description && (
								<div>
									<Label>Description</Label>
									<Text>{showMitigationDialog.description}</Text>
								</div>
							)}
							{showMitigationDialog.notes && (
								<div>
									<Label>Notes</Label>
									<Text>{showMitigationDialog.notes}</Text>
								</div>
							)}
							{showMitigationDialog.effectivenessRating !== null && (
								<div>
									<Label>Effectiveness Rating</Label>
									<Text>{showMitigationDialog.effectivenessRating}/10</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Escalation Detail Dialog */}
			<Dialog open={showEscalationDialog !== null} onOpenChange={(open) => {
				if (!open) setShowEscalationDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Escalation Details</DialogTitle>
						<DialogDescription>
							{showEscalationDialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showEscalationDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Escalation ID</Label>
									<Text className="font-mono">{showEscalationDialog.id}</Text>
								</div>
								<div>
									<Label>Project</Label>
									<Text>{showEscalationDialog.projectName || showEscalationDialog.projectCode || "N/A"}</Text>
								</div>
								<div>
									<Label>Type</Label>
									<Text>{showEscalationDialog.escalationType?.charAt(0).toUpperCase() + showEscalationDialog.escalationType?.slice(1)}</Text>
								</div>
								<div>
									<Label>Escalation Level</Label>
									<Text>{showEscalationDialog.escalationLevel?.replace('_', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</Text>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showEscalationDialog.status || 'pending')}>
										{getStatusLabel(showEscalationDialog.status || 'pending')}
									</Badge>
								</div>
								<div>
									<Label>Priority</Label>
									<Badge className={getSeverityColor(showEscalationDialog.priority || 'high')}>
										{(showEscalationDialog.priority || 'high').charAt(0).toUpperCase() + (showEscalationDialog.priority || 'high').slice(1)}
									</Badge>
								</div>
								<div>
									<Label>Escalated By</Label>
									<Text>{showEscalationDialog.escalatedByName || "N/A"}</Text>
								</div>
								<div>
									<Label>Escalation Date</Label>
									<Text>{showEscalationDialog.escalationDate ? format(new Date(showEscalationDialog.escalationDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
								{showEscalationDialog.escalatedToName && (
									<div>
										<Label>Escalated To</Label>
										<Text>{showEscalationDialog.escalatedToName}</Text>
									</div>
								)}
								{showEscalationDialog.acknowledgedByName && (
									<div>
										<Label>Acknowledged By</Label>
										<Text>{showEscalationDialog.acknowledgedByName}</Text>
									</div>
								)}
							</div>
							<div>
								<Label>Description</Label>
								<Text>{showEscalationDialog.description}</Text>
							</div>
							{showEscalationDialog.urgencyReason && (
								<div>
									<Label>Urgency Reason</Label>
									<Text>{showEscalationDialog.urgencyReason}</Text>
								</div>
							)}
							{showEscalationDialog.resolution && (
								<div>
									<Label>Resolution</Label>
									<Text>{showEscalationDialog.resolution}</Text>
								</div>
							)}
							{showEscalationDialog.riskTitle && (
								<div>
									<Label>Related Risk</Label>
									<Text>{showEscalationDialog.riskReference} - {showEscalationDialog.riskTitle}</Text>
								</div>
							)}
							{showEscalationDialog.issueTitle && (
								<div>
									<Label>Related Issue</Label>
									<Text>{showEscalationDialog.issueReference} - {showEscalationDialog.issueTitle}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
}

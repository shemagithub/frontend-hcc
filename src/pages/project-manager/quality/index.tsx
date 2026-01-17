import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text, Title } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState, useEffect, useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Progress } from "@/ui/progress";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/ui/dialog";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import { toast } from "sonner";
import qualityService, { type QualityControl, type ComplianceCheck, type ESIAStandard, type NonConformanceReport } from "@/api/services/qualityService";
import { format } from "date-fns";

export default function QualityPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/compliance')) return 'compliance';
		if (location.pathname.includes('/esia')) return 'esia';
		if (location.pathname.includes('/ncr')) return 'ncr';
		return 'control';
	});
	const [qualityControls, setQualityControls] = useState<QualityControl[]>([]);
	const [complianceChecks, setComplianceChecks] = useState<ComplianceCheck[]>([]);
	const [esiaStandards, setESIAStandards] = useState<ESIAStandard[]>([]);
	const [ncrs, setNCRs] = useState<NonConformanceReport[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [qualityStats, setQualityStats] = useState({
		overallCompliance: 0,
		qualityControls: { total: 0, compliant: 0, nonCompliant: 0, pending: 0 },
		complianceChecks: { total: 0, compliant: 0, partial: 0, nonCompliant: 0 },
		esiaStandards: { total: 0, compliant: 0, partial: 0, nonCompliant: 0, avgScore: 0 },
		ncrReports: { total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0, critical: 0, high: 0 }
	});
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [showQCDialog, setShowQCDialog] = useState<QualityControl | null>(null);
	const [showComplianceDialog, setShowComplianceDialog] = useState<ComplianceCheck | null>(null);
	const [showESIADialog, setShowESIADialog] = useState<ESIAStandard | null>(null);
	const [showNCRDialog, setShowNCRDialog] = useState<NonConformanceReport | null>(null);
	const [showCreateNCRDialog, setShowCreateNCRDialog] = useState(false);
	const [ncrForm, setNCRForm] = useState({
		title: "",
		description: "",
		issueType: "Quality" as const,
		severity: "medium" as const,
		projectId: null as number | null,
		priority: "medium" as const
	});
	const [isSubmitting, setIsSubmitting] = useState(false);

	useEffect(() => {
		loadData();
	}, [activeTab]);

	const loadData = async () => {
		try {
			setIsLoading(true);
			const [statsResponse, qcResponse, ccResponse, esiaResponse, ncrResponse] = await Promise.all([
				qualityService.getQualityStats(),
				qualityService.getQualityControls({ limit: 1000 }),
				qualityService.getComplianceChecks({ limit: 1000 }),
				qualityService.getESIAStandards({ limit: 1000 }),
				qualityService.getNCRs({ limit: 1000 })
			]);

			if (statsResponse.success) {
				setQualityStats(statsResponse.data);
			}

			if (qcResponse.success) {
				setQualityControls(qcResponse.data || []);
			}

			if (ccResponse.success) {
				setComplianceChecks(ccResponse.data || []);
			}

			if (esiaResponse.success) {
				setESIAStandards(esiaResponse.data || []);
			}

			if (ncrResponse.success) {
				setNCRs(ncrResponse.data || []);
			}
		} catch (error: any) {
			console.error("Error loading quality data:", error);
			toast.error(error.message || "Failed to load quality data");
		} finally {
			setIsLoading(false);
		}
	};

	const handleCreateNCR = async () => {
		if (!ncrForm.title || !ncrForm.description) {
			toast.error("Please fill in all required fields");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await qualityService.createNCR({
				...ncrForm,
				reportDate: new Date().toISOString().split('T')[0]
			});

			if (response.success) {
				toast.success("Non-conformance report created successfully");
				setShowCreateNCRDialog(false);
				setNCRForm({
					title: "",
					description: "",
					issueType: "Quality",
					severity: "medium",
					projectId: null,
					priority: "medium"
				});
				loadData();
			} else {
				toast.error(response.message || "Failed to create NCR");
			}
		} catch (error: any) {
			console.error("Error creating NCR:", error);
			toast.error(error.message || "Failed to create non-conformance report");
		} finally {
			setIsSubmitting(false);
		}
	};

	const filteredQualityControls = useMemo(() => {
		let filtered = qualityControls;
		if (searchTerm) {
			filtered = filtered.filter(qc => 
				qc.checklistItem.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(qc.projectName || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		if (statusFilter !== "all") {
			filtered = filtered.filter(qc => qc.status === statusFilter);
		}
		return filtered;
	}, [qualityControls, searchTerm, statusFilter]);

	const filteredComplianceChecks = useMemo(() => {
		let filtered = complianceChecks;
		if (searchTerm) {
			filtered = filtered.filter(cc => 
				cc.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(cc.projectName || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		if (statusFilter !== "all") {
			filtered = filtered.filter(cc => cc.status === statusFilter);
		}
		return filtered;
	}, [complianceChecks, searchTerm, statusFilter]);

	const filteredESIAStandards = useMemo(() => {
		let filtered = esiaStandards;
		if (searchTerm) {
			filtered = filtered.filter(es => 
				es.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(es.projectName || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		if (statusFilter !== "all") {
			filtered = filtered.filter(es => es.complianceStatus === statusFilter);
		}
		return filtered;
	}, [esiaStandards, searchTerm, statusFilter]);

	const filteredNCRs = useMemo(() => {
		let filtered = ncrs;
		if (searchTerm) {
			filtered = filtered.filter(ncr => 
				ncr.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				ncr.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(ncr.projectName || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		if (statusFilter !== "all") {
			filtered = filtered.filter(ncr => ncr.status === statusFilter);
		}
		return filtered;
	}, [ncrs, searchTerm, statusFilter]);

	const getStatusColor = (status: string) => {
		switch (status) {
			case "compliant":
			case "approved":
			case "resolved":
			case "closed":
				return "bg-green-100 text-green-800";
			case "non_compliant":
			case "rejected":
			case "open":
				return "bg-red-100 text-red-800";
			case "partial":
			case "in_progress":
			case "under_review":
				return "bg-yellow-100 text-yellow-800";
			case "pending":
				return "bg-blue-100 text-blue-800";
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
					<Title as="h1" className="text-3xl font-bold">Quality & Compliance</Title>
					<Text className="text-muted-foreground mt-1">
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
						<div className="text-2xl font-bold text-green-600">{qualityStats.overallCompliance}%</div>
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
							{qualityStats.qualityControls.compliant}/{qualityStats.qualityControls.total}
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
						<div className="text-2xl font-bold text-red-600">{qualityStats.ncrReports.open + qualityStats.ncrReports.inProgress}</div>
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
						<div className="text-2xl font-bold text-purple-600">{qualityStats.esiaStandards.avgScore}%</div>
						<Text variant="body2" className="text-muted-foreground">
							Average score
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
						<CardTitle>Quality Management</CardTitle>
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
									<SelectItem value="compliant">Compliant</SelectItem>
									<SelectItem value="non_compliant">Non-Compliant</SelectItem>
									<SelectItem value="pending">Pending</SelectItem>
									<SelectItem value="in_progress">In Progress</SelectItem>
									<SelectItem value="partial">Partial</SelectItem>
									<SelectItem value="open">Open</SelectItem>
								</SelectContent>
							</Select>
							{activeTab === 'ncr' && (
								<Button onClick={() => setShowCreateNCRDialog(true)}>
									<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
									Create NCR
								</Button>
							)}
						</div>
					</div>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="control">Quality Control ({qualityStats.qualityControls.total})</TabsTrigger>
							<TabsTrigger value="compliance">Compliance Check ({qualityStats.complianceChecks.total})</TabsTrigger>
							<TabsTrigger value="esia">ESIA Standards ({qualityStats.esiaStandards.total})</TabsTrigger>
							<TabsTrigger value="ncr">Non-Conformance ({qualityStats.ncrReports.open + qualityStats.ncrReports.inProgress})</TabsTrigger>
						</TabsList>

						<TabsContent value="control" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-8">
									<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
								</div>
							) : filteredQualityControls.length === 0 ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">No quality controls found</Text>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Checklist Item</TableHead>
											<TableHead>Project</TableHead>
											<TableHead>Category</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Checked By</TableHead>
											<TableHead>Date</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredQualityControls.map((item) => (
											<TableRow key={item.id || item.dbId}>
												<TableCell className="font-medium">{item.checklistItem}</TableCell>
												<TableCell>{item.projectName || item.projectCode || "N/A"}</TableCell>
												<TableCell>
													<Badge variant="secondary">{item.category || "Technical"}</Badge>
												</TableCell>
												<TableCell>
													<Badge className={getStatusColor(item.status || 'pending')}>
														{getStatusLabel(item.status || 'pending')}
													</Badge>
												</TableCell>
												<TableCell>{item.checkedByName || "N/A"}</TableCell>
												<TableCell>
													{item.checkDate ? format(new Date(item.checkDate), 'MMM dd, yyyy') : 'N/A'}
												</TableCell>
												<TableCell>
													<Button variant="ghost" size="sm" onClick={() => setShowQCDialog(item)}>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</TabsContent>

						<TabsContent value="compliance" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-8">
									<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
								</div>
							) : filteredComplianceChecks.length === 0 ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">No compliance checks found</Text>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Category</TableHead>
											<TableHead>Project</TableHead>
											<TableHead>Compliance</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Checked By</TableHead>
											<TableHead>Date</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredComplianceChecks.map((item) => (
											<TableRow key={item.id || item.dbId}>
												<TableCell className="font-medium">{item.category}</TableCell>
												<TableCell>{item.projectName || item.projectCode || "N/A"}</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														<Progress value={item.compliancePercentage} className="w-32 h-2" />
														<span>{item.compliancePercentage}%</span>
													</div>
												</TableCell>
												<TableCell>
													<Badge className={getStatusColor(item.status || 'pending')}>
														{getStatusLabel(item.status || 'pending')}
													</Badge>
												</TableCell>
												<TableCell>{item.checkedByName || "N/A"}</TableCell>
												<TableCell>
													{item.checkDate ? format(new Date(item.checkDate), 'MMM dd, yyyy') : 'N/A'}
												</TableCell>
												<TableCell>
													<Button variant="ghost" size="sm" onClick={() => setShowComplianceDialog(item)}>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</TabsContent>

						<TabsContent value="esia" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-8">
									<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
								</div>
							) : filteredESIAStandards.length === 0 ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">No ESIA standards found</Text>
								</div>
							) : (
								<div className="space-y-4">
									{filteredESIAStandards.map((standard) => (
										<Card key={standard.id || standard.dbId}>
											<CardHeader>
												<div className="flex items-center justify-between">
													<div>
														<CardTitle className="text-lg">{standard.title}</CardTitle>
														<Text variant="body2" className="text-muted-foreground">
															{standard.projectName || standard.projectCode || "N/A"} • {standard.standardType}
														</Text>
													</div>
													<Badge className={getStatusColor(standard.complianceStatus || 'pending')}>
														{getStatusLabel(standard.complianceStatus || 'pending')}
													</Badge>
												</div>
											</CardHeader>
											<CardContent>
												{standard.description && (
													<Text variant="body2" className="mb-2">{standard.description}</Text>
												)}
												{standard.complianceScore !== null && (
													<div className="flex items-center gap-2 mb-2">
														<Text variant="body2" className="text-muted-foreground">Compliance Score:</Text>
														<Progress value={standard.complianceScore} className="w-32 h-2" />
														<span className="font-semibold">{standard.complianceScore}%</span>
													</div>
												)}
												{standard.findings && (
													<Text variant="body2" className="text-muted-foreground">
														Findings: {standard.findings}
													</Text>
												)}
												<div className="flex items-center gap-2 mt-2">
													<Button variant="ghost" size="sm" onClick={() => setShowESIADialog(standard)}>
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

						<TabsContent value="ncr" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-8">
									<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
								</div>
							) : filteredNCRs.length === 0 ? (
								<div className="text-center py-8">
									<Text className="text-muted-foreground">No non-conformance reports found</Text>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>NCR ID</TableHead>
											<TableHead>Project</TableHead>
											<TableHead>Issue</TableHead>
											<TableHead>Severity</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Reported By</TableHead>
											<TableHead>Date</TableHead>
											<TableHead>Corrective Action</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredNCRs.map((ncr) => (
											<TableRow key={ncr.id || ncr.dbId}>
												<TableCell>
													<Text className="font-mono text-sm">{ncr.id}</Text>
												</TableCell>
												<TableCell className="font-medium">{ncr.projectName || ncr.projectCode || "N/A"}</TableCell>
												<TableCell>
													<div>
														<Text className="font-semibold">{ncr.title}</Text>
														{ncr.description && (
															<Text variant="body2" className="text-muted-foreground line-clamp-1">
																{ncr.description}
															</Text>
														)}
													</div>
												</TableCell>
												<TableCell>
													<Badge className={getSeverityColor(ncr.severity || 'medium')}>
														{(ncr.severity || 'medium').charAt(0).toUpperCase() + (ncr.severity || 'medium').slice(1)}
													</Badge>
												</TableCell>
												<TableCell>
													<Badge className={getStatusColor(ncr.status || 'open')}>
														{getStatusLabel(ncr.status || 'open')}
													</Badge>
												</TableCell>
												<TableCell>{ncr.reportedByName || "N/A"}</TableCell>
												<TableCell>
													{ncr.reportDate ? format(new Date(ncr.reportDate), 'MMM dd, yyyy') : 'N/A'}
												</TableCell>
												<TableCell className="max-w-xs truncate">
													{ncr.correctiveAction || "Pending"}
												</TableCell>
												<TableCell>
													<Button variant="ghost" size="sm" onClick={() => setShowNCRDialog(ncr)}>
														<Icon icon="solar:eye-bold-duotone" size={16} />
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>

			{/* Quality Control Detail Dialog */}
			<Dialog open={showQCDialog !== null} onOpenChange={(open) => {
				if (!open) setShowQCDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Quality Control Details</DialogTitle>
						<DialogDescription>
							{showQCDialog?.checklistItem}
						</DialogDescription>
					</DialogHeader>
					{showQCDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Project</Label>
									<Text>{showQCDialog.projectName || showQCDialog.projectCode || "N/A"}</Text>
								</div>
								<div>
									<Label>Category</Label>
									<Text>{showQCDialog.category || "Technical"}</Text>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showQCDialog.status || 'pending')}>
										{getStatusLabel(showQCDialog.status || 'pending')}
									</Badge>
								</div>
								<div>
									<Label>Checked By</Label>
									<Text>{showQCDialog.checkedByName || "N/A"}</Text>
								</div>
								<div>
									<Label>Check Date</Label>
									<Text>{showQCDialog.checkDate ? format(new Date(showQCDialog.checkDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
								{showQCDialog.complianceScore !== null && (
									<div>
										<Label>Compliance Score</Label>
										<Text>{showQCDialog.complianceScore}%</Text>
									</div>
								)}
							</div>
							{showQCDialog.description && (
								<div>
									<Label>Description</Label>
									<Text>{showQCDialog.description}</Text>
								</div>
							)}
							{showQCDialog.findings && (
								<div>
									<Label>Findings</Label>
									<Text>{showQCDialog.findings}</Text>
								</div>
							)}
							{showQCDialog.correctiveActions && (
								<div>
									<Label>Corrective Actions</Label>
									<Text>{showQCDialog.correctiveActions}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Compliance Check Detail Dialog */}
			<Dialog open={showComplianceDialog !== null} onOpenChange={(open) => {
				if (!open) setShowComplianceDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Compliance Check Details</DialogTitle>
						<DialogDescription>
							{showComplianceDialog?.category}
						</DialogDescription>
					</DialogHeader>
					{showComplianceDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Project</Label>
									<Text>{showComplianceDialog.projectName || showComplianceDialog.projectCode || "N/A"}</Text>
								</div>
								<div>
									<Label>Compliance</Label>
									<div className="flex items-center gap-2">
										<Progress value={showComplianceDialog.compliancePercentage} className="w-32 h-2" />
										<span className="font-semibold">{showComplianceDialog.compliancePercentage}%</span>
									</div>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showComplianceDialog.status || 'pending')}>
										{getStatusLabel(showComplianceDialog.status || 'pending')}
									</Badge>
								</div>
								<div>
									<Label>Checked By</Label>
									<Text>{showComplianceDialog.checkedByName || "N/A"}</Text>
								</div>
							</div>
							{showComplianceDialog.description && (
								<div>
									<Label>Description</Label>
									<Text>{showComplianceDialog.description}</Text>
								</div>
							)}
							{showComplianceDialog.findings && (
								<div>
									<Label>Findings</Label>
									<Text>{showComplianceDialog.findings}</Text>
								</div>
							)}
							{showComplianceDialog.gaps && (
								<div>
									<Label>Gaps</Label>
									<Text>{showComplianceDialog.gaps}</Text>
								</div>
							)}
							{showComplianceDialog.actionPlan && (
								<div>
									<Label>Action Plan</Label>
									<Text>{showComplianceDialog.actionPlan}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* ESIA Standard Detail Dialog */}
			<Dialog open={showESIADialog !== null} onOpenChange={(open) => {
				if (!open) setShowESIADialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>ESIA Standard Details</DialogTitle>
						<DialogDescription>
							{showESIADialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showESIADialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Project</Label>
									<Text>{showESIADialog.projectName || showESIADialog.projectCode || "N/A"}</Text>
								</div>
								<div>
									<Label>Standard Type</Label>
									<Text>{showESIADialog.standardType}</Text>
								</div>
								<div>
									<Label>Compliance Status</Label>
									<Badge className={getStatusColor(showESIADialog.complianceStatus || 'pending')}>
										{getStatusLabel(showESIADialog.complianceStatus || 'pending')}
									</Badge>
								</div>
								{showESIADialog.complianceScore !== null && (
									<div>
										<Label>Compliance Score</Label>
										<Text>{showESIADialog.complianceScore}%</Text>
									</div>
								)}
							</div>
							{showESIADialog.description && (
								<div>
									<Label>Description</Label>
									<Text>{showESIADialog.description}</Text>
								</div>
							)}
							{showESIADialog.findings && (
								<div>
									<Label>Findings</Label>
									<Text>{showESIADialog.findings}</Text>
								</div>
							)}
							{showESIADialog.gaps && (
								<div>
									<Label>Gaps</Label>
									<Text>{showESIADialog.gaps}</Text>
								</div>
							)}
							{showESIADialog.actionPlan && (
								<div>
									<Label>Action Plan</Label>
									<Text>{showESIADialog.actionPlan}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* NCR Detail Dialog */}
			<Dialog open={showNCRDialog !== null} onOpenChange={(open) => {
				if (!open) setShowNCRDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Non-Conformance Report Details</DialogTitle>
						<DialogDescription>
							{showNCRDialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showNCRDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>NCR ID</Label>
									<Text className="font-mono">{showNCRDialog.id}</Text>
								</div>
								<div>
									<Label>Project</Label>
									<Text>{showNCRDialog.projectName || showNCRDialog.projectCode || "N/A"}</Text>
								</div>
								<div>
									<Label>Severity</Label>
									<Badge className={getSeverityColor(showNCRDialog.severity || 'medium')}>
										{(showNCRDialog.severity || 'medium').charAt(0).toUpperCase() + (showNCRDialog.severity || 'medium').slice(1)}
									</Badge>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showNCRDialog.status || 'open')}>
										{getStatusLabel(showNCRDialog.status || 'open')}
									</Badge>
								</div>
								<div>
									<Label>Reported By</Label>
									<Text>{showNCRDialog.reportedByName || "N/A"}</Text>
								</div>
								<div>
									<Label>Report Date</Label>
									<Text>{showNCRDialog.reportDate ? format(new Date(showNCRDialog.reportDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
								{showNCRDialog.assignedToName && (
									<div>
										<Label>Assigned To</Label>
										<Text>{showNCRDialog.assignedToName}</Text>
									</div>
								)}
							</div>
							<div>
								<Label>Description</Label>
								<Text>{showNCRDialog.description}</Text>
							</div>
							{showNCRDialog.rootCause && (
								<div>
									<Label>Root Cause</Label>
									<Text>{showNCRDialog.rootCause}</Text>
								</div>
							)}
							{showNCRDialog.correctiveAction && (
								<div>
									<Label>Corrective Action</Label>
									<Text>{showNCRDialog.correctiveAction}</Text>
								</div>
							)}
							{showNCRDialog.preventiveAction && (
								<div>
									<Label>Preventive Action</Label>
									<Text>{showNCRDialog.preventiveAction}</Text>
								</div>
							)}
							{showNCRDialog.actionTaken && (
								<div>
									<Label>Action Taken</Label>
									<Text>{showNCRDialog.actionTaken}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Create NCR Dialog */}
			<Dialog open={showCreateNCRDialog} onOpenChange={setShowCreateNCRDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							<Icon icon="solar:add-circle-bold-duotone" size={20} />
							Create Non-Conformance Report
						</DialogTitle>
						<DialogDescription>
							Report a non-conformance issue
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div>
							<Label htmlFor="ncrTitle">Title *</Label>
							<Input
								id="ncrTitle"
								value={ncrForm.title}
								onChange={(e) => setNCRForm({ ...ncrForm, title: e.target.value })}
								placeholder="Enter NCR title"
							/>
						</div>
						<div>
							<Label htmlFor="ncrDescription">Description *</Label>
							<Textarea
								id="ncrDescription"
								value={ncrForm.description}
								onChange={(e) => setNCRForm({ ...ncrForm, description: e.target.value })}
								placeholder="Describe the non-conformance issue"
								rows={4}
							/>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="ncrIssueType">Issue Type</Label>
								<Select
									value={ncrForm.issueType}
									onValueChange={(value) => setNCRForm({ ...ncrForm, issueType: value as any })}
								>
									<SelectTrigger id="ncrIssueType">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Design">Design</SelectItem>
										<SelectItem value="Documentation">Documentation</SelectItem>
										<SelectItem value="Safety">Safety</SelectItem>
										<SelectItem value="Environmental">Environmental</SelectItem>
										<SelectItem value="Quality">Quality</SelectItem>
										<SelectItem value="Process">Process</SelectItem>
										<SelectItem value="Other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="ncrSeverity">Severity</Label>
								<Select
									value={ncrForm.severity}
									onValueChange={(value) => setNCRForm({ ...ncrForm, severity: value as any })}
								>
									<SelectTrigger id="ncrSeverity">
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
						</div>
					</div>
					<div className="flex justify-end gap-2">
						<Button
							variant="outline"
							onClick={() => {
								setShowCreateNCRDialog(false);
								setNCRForm({
									title: "",
									description: "",
									issueType: "Quality",
									severity: "medium",
									projectId: null,
									priority: "medium"
								});
							}}
							disabled={isSubmitting}
						>
							Cancel
						</Button>
						<Button
							onClick={handleCreateNCR}
							disabled={isSubmitting || !ncrForm.title || !ncrForm.description}
						>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
									Create NCR
								</>
							)}
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}

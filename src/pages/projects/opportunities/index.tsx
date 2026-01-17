import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/ui/dropdown-menu";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import opportunityService, { type Opportunity as OpportunityType } from "@/api/services/opportunityService";
import { useStaffInfo } from "@/store/staffStore";
import { useControlPanelContext } from "@/hooks/use-control-panel-context";

// Use the Opportunity type from the service
type Opportunity = OpportunityType;

const statusColors = {
	open: "default",
	qualified: "secondary",
	proposal: "warning",
	won: "success",
	lost: "destructive",
} as const;

const urgencyColors = {
	low: "secondary",
	medium: "default",
	high: "warning",
	critical: "destructive",
} as const;

const decisionColors = {
	pending: "secondary",
	approved: "success",
	rejected: "destructive",
	under_review: "warning",
	cancelled: "outline",
} as const;


export default function OpportunitiesPage() {
	const navigate = useNavigate();
	const staffInfo = useStaffInfo();
	const controlPanel = useControlPanelContext();
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isDeleting, setIsDeleting] = useState(false);
	const [stats, setStats] = useState({
		total: 0,
		totalValue: 0,
		weightedValue: 0,
		open: 0,
		qualified: 0,
		proposal: 0,
		won: 0,
		lost: 0,
	});
	
	// Check if user has SuperAdmin or Finance role
	const userRole = (staffInfo?.role || "").toLowerCase();
	const isSuperAdmin = userRole === "superadmin" || userRole === "finance";
	
	// For project-manager control panel, always filter by assigned user (unless SuperAdmin/Finance)
	// The backend will automatically filter by the logged-in user's email if includeAll is not set
	const shouldIncludeAll = isSuperAdmin && controlPanel !== "project-manager";
	
	// Fetch opportunities on component mount
	useEffect(() => {
		loadOpportunities();
	}, [statusFilter, searchTerm, shouldIncludeAll, staffInfo, controlPanel]);

	const loadOpportunities = async () => {
		try {
			setIsLoading(true);
			const params: any = {
				page: 1,
				limit: 100,
			};

			if (statusFilter !== "all") {
				params.status = statusFilter;
			}

			if (searchTerm) {
				params.search = searchTerm;
			}

			// Include all opportunities only for SuperAdmin and Finance roles (and NOT in project-manager control panel)
			// For project-manager control panel, always show only assigned opportunities
			if (shouldIncludeAll) {
				params.includeAll = true;
			}

			const response = await opportunityService.getOpportunities(params);
			// API response structure: { success: true, data: Opportunity[], pagination: {...}, stats: {...} }
			let opportunitiesData: Opportunity[] = [];
			
			if (response?.data && Array.isArray(response.data)) {
				opportunitiesData = response.data;
			} else if (Array.isArray(response)) {
				opportunitiesData = response;
			}
			setOpportunities(opportunitiesData);
			
			// Handle stats from response
			if (response?.stats) {
				setStats(response.stats);
			}
		} catch (error: any) {
			console.error("Error loading opportunities:", error);
			// Check if it's an authentication error
			if (error.response?.status === 401 || error.message?.includes('Authentication')) {
				toast.error("Please sign in to view opportunities");
			} else {
			toast.error(error.message || "Failed to load opportunities");
			}
			setOpportunities([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredOpportunities = Array.isArray(opportunities) ? opportunities.filter((opp) => {
		if (!searchTerm) return true;
		const searchLower = searchTerm.toLowerCase();
		return (
			opp.name?.toLowerCase().includes(searchLower) ||
			opp.client?.toLowerCase().includes(searchLower) ||
			opp.department?.toLowerCase().includes(searchLower) ||
			opp.country?.toLowerCase().includes(searchLower)
		);
	}) : [];

	const totalValue = stats.totalValue || 0;
	const weightedValue = stats.weightedValue || 0;

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
			minimumFractionDigits: 0,
		}).format(amount);
	};

	const handleViewFile = (fileName: string, fileType?: string) => {
		// Check if the file is a URL or base64 data
		let fileUrl = fileName;
		let fileTypeToUse = fileType || 'application/pdf';

		// MIME type mapping for common file extensions
		const getMimeTypeFromExtension = (filename: string): string => {
			const ext = filename.split('.').pop()?.toLowerCase();
			const mimeTypes: Record<string, string> = {
				pdf: 'application/pdf',
				jpg: 'image/jpeg',
				jpeg: 'image/jpeg',
				png: 'image/png',
				gif: 'image/gif',
				webp: 'image/webp',
				svg: 'image/svg+xml',
				doc: 'application/msword',
				docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
				xls: 'application/vnd.ms-excel',
				xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				txt: 'text/plain',
				csv: 'text/csv',
				html: 'text/html',
				xml: 'application/xml',
				json: 'application/json',
			};
			return ext ? (mimeTypes[ext] || 'application/octet-stream') : 'application/octet-stream';
		};

		// If it's a base64 data URL, use it directly
		if (fileName.startsWith('data:')) {
			fileUrl = fileName;
			fileTypeToUse = fileName.split(';')[0].split(':')[1];
		} else if (fileName.startsWith('http://') || fileName.startsWith('https://')) {
			// If it's a full URL, use it directly
			fileUrl = fileName;
			// Determine file type from URL extension if not provided
			if (!fileType) {
				fileTypeToUse = getMimeTypeFromExtension(fileName);
			}
		} else {
			// If it's just a filename, construct a URL (assuming files are stored in a public folder)
			// You may need to adjust this based on your file storage setup
			fileUrl = `/api/files/${encodeURIComponent(fileName)}`;
			// Determine file type from filename extension if not provided
			if (!fileType) {
				fileTypeToUse = getMimeTypeFromExtension(fileName);
			}
		}

		// Navigate to the document viewer page
		const fileNameForUrl = fileName.split('/').pop() || fileName;
		const params = new URLSearchParams({
			url: encodeURIComponent(fileUrl),
			name: encodeURIComponent(fileNameForUrl),
			type: encodeURIComponent(fileTypeToUse),
		});
		navigate(`/projects/opportunities/document-viewer/${encodeURIComponent(fileNameForUrl)}?${params.toString()}`);
	};

	const handleDownloadFile = async (fileName: string, fileUrl: string) => {
		try {
			// Create a temporary anchor element to trigger download
			const link = document.createElement('a');
			link.href = fileUrl;
			link.download = fileName;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);

			toast.success(`Downloading ${fileName}...`);
		} catch (error) {
			console.error('Error downloading file:', error);
			toast.error('Failed to download file');
		}
	};


	const handleViewOpportunity = (opportunity: Opportunity) => {
		// Use database ID if available, otherwise use opportunity_id
		// Backend can find by either ID
		const idToUse = opportunity.dbId || opportunity.id || String(opportunity.id);
		if (!idToUse) {
			toast.error("Cannot view opportunity: ID not found");
			return;
		}
		// Use control panel context to determine the correct path
		if (controlPanel === "finance-project") {
			navigate(`/finance-project/opportunities/${idToUse}?tab=view`);
		} else {
			navigate(`/projects/opportunities/${idToUse}?tab=view`);
		}
	};

	const handleDiscussionOpportunity = (opportunity: Opportunity) => {
		const idToUse = opportunity.dbId || opportunity.id;
		// Use control panel context to determine the correct path
		if (controlPanel === "finance-project") {
			navigate(`/finance-project/opportunities/${idToUse}?tab=discussion`);
		} else {
			navigate(`/projects/opportunities/${idToUse}?tab=discussion`);
		}
	};

	const handleUpdateOpportunity = (opportunity: Opportunity) => {
		const idToUse = opportunity.dbId || opportunity.id;
		// Use control panel context to determine the correct path
		if (controlPanel === "finance-project") {
			navigate(`/finance-project/opportunities/${idToUse}?tab=update`);
		} else {
			navigate(`/projects/opportunities/${idToUse}?tab=update`);
		}
	};


	const handleDeleteOpportunity = async (opportunity: Opportunity) => {
		if (confirm(`Are you sure you want to delete "${opportunity.name}"?`)) {
			try {
				setIsDeleting(true);
				// Use dbId if available, otherwise use id
				const idToUse = opportunity.dbId || opportunity.id;
				const response = await opportunityService.deleteOpportunity(idToUse);
				toast.success(response?.message || "Opportunity deleted successfully");
				await loadOpportunities();
			} catch (error: any) {
				console.error("Error deleting opportunity:", error);
				toast.error(error.message || "Failed to delete opportunity");
			} finally {
				setIsDeleting(false);
			}
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Opportunities</h1>
					<p className="text-muted-foreground">Track and manage business opportunities and potential projects</p>
				</div>
				<Button onClick={() => navigate("/projects/opportunities/create")}>
					<Icon icon="solar:add-circle-bold-duotone" className="mr-2 h-4 w-4" />
					New Opportunity
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Opportunities</CardTitle>
						<Icon icon="solar:target-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.total}</div>
						<p className="text-xs text-muted-foreground">{filteredOpportunities.length} filtered</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Value</CardTitle>
						<Icon icon="solar:dollar-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
						<p className="text-xs text-muted-foreground">Total opportunity value</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Weighted Value</CardTitle>
						<Icon icon="solar:chart-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{formatCurrency(weightedValue)}</div>
						<p className="text-xs text-muted-foreground">Expected value</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Win Rate</CardTitle>
						<Icon icon="solar:trophy-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{stats.total > 0 ? Math.round((stats.won / stats.total) * 100) : 0}%
						</div>
						<p className="text-xs text-muted-foreground">{stats.won} won / {stats.total} total</p>
					</CardContent>
				</Card>
			</div>

			{/* Filters and Search */}
			<Card>
				<CardHeader>
					<CardTitle>Opportunities</CardTitle>
					<CardDescription>Manage and track all business opportunities</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="flex items-center space-x-2 mb-4">
						<Input
							placeholder="Search opportunities..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="max-w-sm"
						/>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-[180px]">
								<SelectValue placeholder="Filter by status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Status</SelectItem>
								<SelectItem value="open">Open</SelectItem>
								<SelectItem value="qualified">Qualified</SelectItem>
								<SelectItem value="proposal">Proposal</SelectItem>
								<SelectItem value="won">Won</SelectItem>
								<SelectItem value="lost">Lost</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Opportunity</TableHead>
								<TableHead>Department</TableHead>
								<TableHead>Country</TableHead>
								<TableHead>Client</TableHead>
								<TableHead>Contact</TableHead>
								<TableHead>Value</TableHead>
								<TableHead>Currency</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Decision</TableHead>
								<TableHead>Urgency</TableHead>
								<TableHead>Win Probability</TableHead>
								<TableHead>Expected Close</TableHead>
								<TableHead>Assigned To</TableHead>
								<TableHead>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading ? (
								<TableRow>
									<TableCell colSpan={14} className="text-center py-8">
										Loading opportunities...
									</TableCell>
								</TableRow>
							) : filteredOpportunities.length === 0 ? (
								<TableRow>
									<TableCell colSpan={14} className="text-center py-8 text-muted-foreground">
										No opportunities found
									</TableCell>
								</TableRow>
							) : (
								filteredOpportunities.map((opportunity) => (
								<TableRow key={opportunity.id}>
									<TableCell>
										<div>
											<div className="font-medium">{opportunity.name}</div>
											<div className="text-sm text-muted-foreground">{opportunity.id}</div>
											<div className="text-xs text-muted-foreground">{opportunity.legalEntity}</div>
										</div>
									</TableCell>
									<TableCell>
										<Badge variant="outline">{opportunity.department}</Badge>
									</TableCell>
									<TableCell>{opportunity.country}</TableCell>
									<TableCell>{opportunity.client}</TableCell>
									<TableCell>{opportunity.contact}</TableCell>
									<TableCell className="font-medium">{formatCurrency(opportunity.value || 0)}</TableCell>
									<TableCell>{opportunity.bidCurrency}</TableCell>
									<TableCell>
										<Badge variant={statusColors[opportunity.status]}>
											{opportunity.status.charAt(0).toUpperCase() + opportunity.status.slice(1)}
										</Badge>
									</TableCell>
									<TableCell>
										<Badge variant={decisionColors[opportunity.decision]}>
											{opportunity.decision.charAt(0).toUpperCase() + opportunity.decision.slice(1).replace("_", " ")}
										</Badge>
									</TableCell>
									<TableCell>
										<Badge variant={urgencyColors[opportunity.urgency]}>
											{opportunity.urgency.charAt(0).toUpperCase() + opportunity.urgency.slice(1)}
										</Badge>
									</TableCell>
									<TableCell>
										<div className="flex items-center space-x-2">
											<div className="w-16 bg-secondary rounded-full h-2">
												<div
													className="bg-primary h-2 rounded-full"
													style={{ width: `${opportunity.winProbability}%` }}
												/>
											</div>
											<span className="text-sm">{opportunity.winProbability}%</span>
										</div>
									</TableCell>
									<TableCell>{opportunity.expectedCloseDate || "-"}</TableCell>
									<TableCell>
										{opportunity.assignedTo ? (
											<div className="flex flex-wrap gap-1">
												{opportunity.assignedTo.split(",").map((email, idx) => (
													<Badge key={idx} variant="secondary" className="text-xs">
														{email.trim()}
													</Badge>
												))}
											</div>
										) : (
											"-"
										)}
									</TableCell>
									<TableCell>
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button variant="ghost" size="sm" className="h-8 w-8 p-0">
													<Icon icon="solar:menu-dots-bold-duotone" className="h-4 w-4" />
												</Button>
											</DropdownMenuTrigger>
											<DropdownMenuContent align="end" className="w-48">
												<DropdownMenuItem onClick={() => handleViewOpportunity(opportunity)}>
													<Icon icon="solar:eye-bold-duotone" className="mr-2 h-4 w-4" />
													View Details
												</DropdownMenuItem>
												<DropdownMenuItem onClick={() => handleDiscussionOpportunity(opportunity)}>
													<Icon icon="solar:chat-round-bold-duotone" className="mr-2 h-4 w-4" />
													Discussion
												</DropdownMenuItem>
												<DropdownMenuItem onClick={() => handleUpdateOpportunity(opportunity)}>
													<Icon icon="solar:edit-bold-duotone" className="mr-2 h-4 w-4" />
													Update
												</DropdownMenuItem>
												<DropdownMenuSeparator />
												<DropdownMenuItem
													onClick={() => handleDeleteOpportunity(opportunity)}
													className="text-destructive focus:text-destructive"
													disabled={isDeleting}
												>
													<Icon icon="solar:trash-bin-trash-bold-duotone" className="mr-2 h-4 w-4" />
													{isDeleting ? "Deleting..." : "Delete"}
												</DropdownMenuItem>
											</DropdownMenuContent>
										</DropdownMenu>
									</TableCell>
								</TableRow>
							))
							)}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	);
}

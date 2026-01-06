import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Input } from "@/ui/input";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";
import deliverableService, { type Deliverable } from "@/api/services/deliverableService";
import { toast } from "sonner";

export default function DeliverablesPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const { departmentId, departmentName, hasDepartment } = useCurrentUserDepartment();
	const [searchTerm, setSearchTerm] = useState("");
	const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [stats, setStats] = useState({
		total: 0,
		pending: 0,
		approved: 0,
		rejected: 0,
		underReview: 0,
	});
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/pending')) return 'pending';
		if (location.pathname.includes('/quality-issues')) return 'quality-issues';
		if (location.pathname.includes('/compliance')) return 'compliance';
		return 'all';
	});

	useEffect(() => {
		loadDeliverables();
	}, [departmentId, departmentName, activeTab]);

	const loadDeliverables = async () => {
		try {
			setIsLoading(true);
			const params: any = { limit: 1000 };
			
			// Add department filtering if user has a department assigned
			if (hasDepartment && departmentId) {
				params.departmentId = departmentId;
			} else if (hasDepartment && departmentName) {
				params.departmentName = departmentName;
			}

			// Filter by status based on active tab
			if (activeTab === 'pending') {
				params.status = 'pending_review';
			} else if (activeTab === 'quality-issues') {
				params.status = 'revision_requested';
			}

			const response = await deliverableService.getDeliverables(params);
			if (response.success && response.data) {
				setDeliverables(Array.isArray(response.data) ? response.data : []);
				if (response.stats) {
					setStats(response.stats);
				}
			}
		} catch (error: any) {
			console.error("Error loading deliverables:", error);
			toast.error("Failed to load deliverables");
			setDeliverables([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredDeliverables = deliverables.filter(d => {
		if (!searchTerm) return true;
		const search = searchTerm.toLowerCase();
		const projectName = (d.projectName || '').toLowerCase();
		const type = (d.type || '').toLowerCase();
		const title = (d.title || '').toLowerCase();
		return projectName.includes(search) || type.includes(search) || title.includes(search);
	});

	const getStatusBadgeVariant = (status?: string) => {
		if (!status) return "secondary";
		const statusMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
			approved: "default",
			pending_review: "secondary",
			under_review: "secondary",
			rejected: "destructive",
			revision_requested: "destructive",
			draft: "outline",
		};
		return statusMap[status] || "secondary";
	};

	const formatDate = (dateString?: string) => {
		if (!dateString) return "N/A";
		try {
			return new Date(dateString).toLocaleDateString("en-US", {
				year: "numeric",
				month: "short",
				day: "numeric",
			});
		} catch {
			return dateString;
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Deliverables & Reviews</h1>
					<Text className="text-gray-600 mt-1">
						Manage project deliverables, reviews, and compliance status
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
						<CardTitle className="text-sm font-medium">Total Deliverables</CardTitle>
						<Icon icon="solar:document-text-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{stats.total}</div>
						<Text variant="body2" className="text-muted-foreground">
							All deliverables
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{stats.pending + stats.underReview}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting review
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Approved</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{stats.approved}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Completed reviews
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Rejected</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{stats.rejected}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Needs revision
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle>Deliverables Management</CardTitle>
						<div className="flex items-center gap-2">
							<Input
								placeholder="Search deliverables..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-64"
							/>
						</div>
					</div>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="all">All Deliverables</TabsTrigger>
							<TabsTrigger value="pending">Pending Approval</TabsTrigger>
							<TabsTrigger value="quality-issues">Quality Issues</TabsTrigger>
							<TabsTrigger value="compliance">Compliance Review</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-12">
									<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
									<Text className="ml-3">Loading deliverables...</Text>
								</div>
							) : filteredDeliverables.length === 0 ? (
								<div className="text-center py-12 text-muted-foreground">
									<Icon icon="solar:document-text-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
									<Text>No deliverables found.</Text>
									{!hasDepartment && (
										<Text variant="body2" className="mt-2">
											You need to be assigned to a department to view deliverables.
										</Text>
									)}
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Project</TableHead>
											<TableHead>Title</TableHead>
											<TableHead>Type</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Submission Date</TableHead>
											<TableHead>Reviewer</TableHead>
											<TableHead>Priority</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredDeliverables.map((deliverable) => (
											<TableRow key={deliverable.id || deliverable.dbId}>
												<TableCell className="font-medium">{deliverable.projectName || "N/A"}</TableCell>
												<TableCell>{deliverable.title}</TableCell>
												<TableCell>{deliverable.type}</TableCell>
												<TableCell>
													<Badge variant={getStatusBadgeVariant(deliverable.status)}>
														{deliverable.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || "N/A"}
													</Badge>
												</TableCell>
												<TableCell>{formatDate(deliverable.submissionDate)}</TableCell>
												<TableCell>{deliverable.reviewedByName || "N/A"}</TableCell>
												<TableCell>
													<Badge 
														variant={
															deliverable.priority === "urgent" ? "destructive" :
															deliverable.priority === "high" ? "secondary" :
															"default"
														}
													>
														{deliverable.priority?.toUpperCase() || "MEDIUM"}
													</Badge>
												</TableCell>
												<TableCell>
													<Button variant="ghost" size="sm">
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
		</div>
	);
}


import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/ui/dialog";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text } from "@/ui/typography";
import { toast } from "sonner";
import eoiService, { type EOI as EOIType } from "@/api/services/eoiService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

type EOI = EOIType;

const statusColors = {
	draft: "secondary",
	submitted: "default",
	under_review: "warning",
	shortlisted: "success",
	rejected: "destructive",
	accepted: "success",
} as const;

export default function EOIPage() {
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [eois, setEois] = useState<EOI[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [eoiToDelete, setEoiToDelete] = useState<EOI | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);
	const [stats, setStats] = useState({
		total: 0,
		active: 0,
		totalValue: 0,
		successRate: 0,
		upcomingDeadlines: 0,
	});

	useEffect(() => {
		loadEOIs();
	}, [statusFilter, searchTerm]);

	const loadEOIs = async () => {
		try {
			setIsLoading(true);
			const params: any = {
				limit: 100,
			};

			if (statusFilter !== "all") {
				params.status = statusFilter;
			}

			if (searchTerm) {
				params.search = searchTerm;
			}

			const response = await eoiService.getEOIs(params);
			setEois(response?.data || []);
			
			if (response?.stats) {
				setStats({
					total: response.stats.total || 0,
					active: response.stats.active || 0,
					totalValue: response.stats.totalValue || 0,
					successRate: response.stats.successRate || 0,
					upcomingDeadlines: response.stats.upcomingDeadlines || 0,
				});
			}
		} catch (error: any) {
			console.error("Error loading EOIs:", error);
			toast.error(error.message || "Failed to load EOIs");
			setEois([]);
		} finally {
			setIsLoading(false);
		}
	};

	const getStatusLabel = (status: string) => {
		return status
			.split("_")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const handleViewEOI = (eoi: EOI) => {
		const idToUse = eoi.dbId || eoi.id;
		navigate(`/projects/eoi/${idToUse}?tab=view`);
	};

	const handleEditEOI = (eoi: EOI) => {
		const idToUse = eoi.dbId || eoi.id;
		navigate(`/projects/eoi/${idToUse}?tab=edit`);
	};

	const handleDeleteEOI = (eoi: EOI) => {
		setEoiToDelete(eoi);
		setDeleteDialogOpen(true);
	};

	const confirmDeleteEOI = async () => {
		if (!eoiToDelete) return;

		setIsDeleting(true);
		try {
			const idToUse = eoiToDelete.dbId || eoiToDelete.id;
			await eoiService.deleteEOI(idToUse);
			toast.success("EOI deleted successfully");
			loadEOIs();
			setDeleteDialogOpen(false);
			setEoiToDelete(null);
		} catch (error: any) {
			console.error("Error deleting EOI:", error);
			toast.error(error.message || "Failed to delete EOI");
		} finally {
			setIsDeleting(false);
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Expression of Interest (EOI)</h1>
					<p className="text-muted-foreground">Manage and track expressions of interest for potential projects</p>
				</div>
				<Button onClick={() => navigate("/projects/eoi/create")}>
					<Icon icon="solar:add-circle-bold-duotone" className="mr-2 h-4 w-4" />
					New EOI
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total EOIs</CardTitle>
						<Icon icon="solar:document-text-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.total}</div>
						<p className="text-xs text-muted-foreground">{stats.active} active submissions</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Value</CardTitle>
						<Icon icon="solar:dollar-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
						<p className="text-xs text-muted-foreground">Potential project value</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Success Rate</CardTitle>
						<Icon icon="solar:trophy-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.successRate}%</div>
						<p className="text-xs text-muted-foreground">Shortlisted/Accepted</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Upcoming Deadlines</CardTitle>
						<Icon icon="solar:calendar-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats.upcomingDeadlines}</div>
						<p className="text-xs text-muted-foreground">Next 30 days</p>
					</CardContent>
				</Card>
			</div>

			{/* Filters and Search */}
			<Card>
				<CardHeader>
					<CardTitle>Expression of Interest Submissions</CardTitle>
					<CardDescription>Track all EOI submissions and their current status</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="flex items-center space-x-2 mb-4">
						<Input
							placeholder="Search EOIs..."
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
								<SelectItem value="draft">Draft</SelectItem>
								<SelectItem value="submitted">Submitted</SelectItem>
								<SelectItem value="under_review">Under Review</SelectItem>
								<SelectItem value="shortlisted">Shortlisted</SelectItem>
								<SelectItem value="rejected">Rejected</SelectItem>
								<SelectItem value="accepted">Accepted</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>EOI Details</TableHead>
								<TableHead>Organization</TableHead>
								<TableHead>Value</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Deadline</TableHead>
								<TableHead>Assigned To</TableHead>
								<TableHead>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading ? (
								<TableRow>
									<TableCell colSpan={7} className="text-center py-8">
										<Text>Loading EOIs...</Text>
									</TableCell>
								</TableRow>
							) : eois.length === 0 ? (
								<TableRow>
									<TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
										No EOIs found
									</TableCell>
								</TableRow>
							) : (
								eois.map((eoi) => (
									<TableRow key={eoi.id}>
										<TableCell>
											<div>
												<div className="font-medium">{eoi.title}</div>
												<div className="text-sm text-muted-foreground">{eoi.id}</div>
											</div>
										</TableCell>
										<TableCell>{eoi.organization}</TableCell>
										<TableCell className="font-medium">{formatCurrency(eoi.value)}</TableCell>
										<TableCell>
											<Badge variant={statusColors[eoi.status]}>{getStatusLabel(eoi.status)}</Badge>
										</TableCell>
										<TableCell>
											<div className="text-sm">
												<div>{eoi.deadline}</div>
												<div className="text-muted-foreground">Submitted: {eoi.submissionDate}</div>
											</div>
										</TableCell>
										<TableCell>{eoi.assignedTo || "-"}</TableCell>
										<TableCell>
											<div className="flex items-center space-x-2">
												<Button 
													variant="ghost" 
													size="sm"
													onClick={() => handleViewEOI(eoi)}
													title="View EOI"
												>
													<Icon icon="solar:eye-bold-duotone" className="h-4 w-4" />
												</Button>
												<Button 
													variant="ghost" 
													size="sm"
													onClick={() => handleEditEOI(eoi)}
													title="Edit EOI"
												>
													<Icon icon="solar:edit-bold-duotone" className="h-4 w-4" />
												</Button>
												<Button 
													variant="ghost" 
													size="sm"
													onClick={() => handleDeleteEOI(eoi)}
													title="Delete EOI"
													className="text-destructive hover:text-destructive"
												>
													<Icon icon="solar:trash-bin-trash-bold-duotone" className="h-4 w-4" />
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</CardContent>
			</Card>

			{/* Delete Confirmation Dialog */}
			<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							<Icon icon="solar:danger-triangle-bold-duotone" className="h-5 w-5 text-destructive" />
							Confirm Deletion
						</DialogTitle>
						<DialogDescription>
							Are you sure you want to delete this EOI? This action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					{eoiToDelete && (
						<div className="space-y-4 py-4">
							<div className="rounded-lg border p-4 bg-muted/50">
								<div className="space-y-2">
									<div>
										<Label className="text-sm font-medium text-muted-foreground">EOI ID</Label>
										<p className="text-base font-semibold">{eoiToDelete.id}</p>
									</div>
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Title</Label>
										<p className="text-base font-semibold">{eoiToDelete.title}</p>
									</div>
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Organization</Label>
										<p className="text-base">{eoiToDelete.organization}</p>
									</div>
								</div>
							</div>
							<div className="rounded-lg border border-destructive/50 bg-destructive/5 p-3">
								<p className="text-sm text-destructive font-medium">
									⚠️ Warning: This will permanently delete the EOI and all associated data.
								</p>
							</div>
						</div>
					)}
					<div className="flex justify-end gap-3">
						<Button
							variant="outline"
							onClick={() => {
								setDeleteDialogOpen(false);
								setEoiToDelete(null);
							}}
							disabled={isDeleting}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={confirmDeleteEOI}
							disabled={isDeleting}
						>
							{isDeleting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="h-4 w-4 mr-2 animate-spin" />
									Deleting...
								</>
							) : (
								<>
									<Icon icon="solar:trash-bin-trash-bold-duotone" className="h-4 w-4 mr-2" />
									Delete
								</>
							)}
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}

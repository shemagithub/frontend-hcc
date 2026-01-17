import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Label } from "@/ui/label";
import { useNavigate, useParams } from "react-router";
import { Separator } from "@/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/ui/dialog";
import { Input } from "@/ui/input";
import { Textarea } from "@/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { toast } from "sonner";
import fieldReportService, { type FieldReport, type UpdateFieldReportRequest } from "@/api/services/fieldReportService";
import { useStaffInfo } from "@/store/staffStore";

export default function EmployeeFieldReportDetailPage() {
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();
	const staff = useStaffInfo();
	const [report, setReport] = useState<FieldReport | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [editFormData, setEditFormData] = useState<UpdateFieldReportRequest>({});

	useEffect(() => {
		if (id) {
			loadReport();
		}
	}, [id]);

	const loadReport = async () => {
		try {
			setIsLoading(true);
			console.log("Loading field report with ID:", id);
			const response = await fieldReportService.getFieldReportById(id!);
			console.log("Field report response:", response);
			if (response && response.success && response.data) {
				setReport(response.data);
			} else {
				console.warn("Field report not found in response:", response);
				toast.error("Field report not found");
				setTimeout(() => navigate("/employee/field-reports"), 2000);
			}
		} catch (error: any) {
			console.error("Error loading field report:", error);
			console.error("Error details:", {
				message: error.message,
				response: error.response,
				data: error.response?.data
			});
			if (error.response?.status === 404) {
				toast.error("Field report not found. It may have been deleted.");
			} else {
				toast.error(error.message || "Failed to load field report");
			}
			setTimeout(() => navigate("/employee/field-reports"), 2000);
		} finally {
			setIsLoading(false);
		}
	};

	const getStatusLabel = (status: string) => {
		const statusMap: { [key: string]: string } = {
			approved: "Approved",
			submitted: "Submitted",
			reviewed: "Reviewed",
			draft: "Draft"
		};
		return statusMap[status] || status;
	};

	const getStatusVariant = (status: string) => {
		switch (status) {
			case 'approved':
				return 'success';
			case 'submitted':
			case 'reviewed':
				return 'warning';
			case 'draft':
				return 'secondary';
			default:
				return 'secondary';
		}
	};

	const handleEdit = () => {
		if (!report) return;
		setEditFormData({
			siteLocation: report.siteLocation,
			reportDate: report.reportDate,
			reportTime: report.reportTime || undefined,
			weatherConditions: report.weatherConditions || undefined,
			siteConditions: report.siteConditions || undefined,
			workPerformed: report.workPerformed,
			observations: report.observations || undefined,
			issuesEncountered: report.issuesEncountered || undefined,
			gpsCoordinates: report.gpsCoordinates || undefined,
			safetyIncidents: report.safetyIncidents || undefined,
			recommendations: report.recommendations || undefined,
			notes: report.notes || undefined,
			status: report.status,
		});
		setIsEditDialogOpen(true);
	};

	const handleUpdate = async () => {
		if (!report) return;

		try {
			setIsSubmitting(true);

			// Validate required fields
			if (!editFormData.siteLocation || !editFormData.siteLocation.trim()) {
				toast.error("Site location is required");
				setIsSubmitting(false);
				return;
			}

			if (!editFormData.workPerformed || !editFormData.workPerformed.trim()) {
				toast.error("Work performed is required");
				setIsSubmitting(false);
				return;
			}

			if (!editFormData.reportDate) {
				toast.error("Report date is required");
				setIsSubmitting(false);
				return;
			}

			// Prepare update data
			const updateData: UpdateFieldReportRequest = {
				siteLocation: editFormData.siteLocation.trim(),
				reportDate: editFormData.reportDate,
				reportTime: editFormData.reportTime && editFormData.reportTime.trim() ? editFormData.reportTime.trim() : undefined,
				weatherConditions: editFormData.weatherConditions && editFormData.weatherConditions.trim() ? editFormData.weatherConditions.trim() : undefined,
				siteConditions: editFormData.siteConditions && editFormData.siteConditions.trim() ? editFormData.siteConditions.trim() : undefined,
				workPerformed: editFormData.workPerformed.trim(),
				observations: editFormData.observations && editFormData.observations.trim() ? editFormData.observations.trim() : undefined,
				issuesEncountered: editFormData.issuesEncountered && editFormData.issuesEncountered.trim() ? editFormData.issuesEncountered.trim() : undefined,
				gpsCoordinates: editFormData.gpsCoordinates && editFormData.gpsCoordinates.trim() ? editFormData.gpsCoordinates.trim() : undefined,
				safetyIncidents: editFormData.safetyIncidents && editFormData.safetyIncidents.trim() ? editFormData.safetyIncidents.trim() : undefined,
				recommendations: editFormData.recommendations && editFormData.recommendations.trim() ? editFormData.recommendations.trim() : undefined,
				notes: editFormData.notes && editFormData.notes.trim() ? editFormData.notes.trim() : undefined,
				status: editFormData.status || report.status,
			};

			const reportId = report.dbId || report.id;
			const response = await fieldReportService.updateFieldReport(reportId, updateData);

			if (response.success) {
				toast.success("Field report updated successfully!");
				setIsEditDialogOpen(false);
				loadReport(); // Reload the report to get updated data
			} else {
				toast.error(response.message || "Failed to update field report");
			}
		} catch (error: any) {
			console.error("Error updating field report:", error);
			toast.error(error.message || "Failed to update field report. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleDelete = () => {
		setIsDeleteDialogOpen(true);
	};

	const handleConfirmDelete = async () => {
		if (!report) return;

		try {
			setIsDeleting(true);
			const reportId = report.dbId || report.id;
			const response = await fieldReportService.deleteFieldReport(reportId);

			if (response.success) {
				toast.success("Field report deleted successfully!");
				setIsDeleteDialogOpen(false);
				navigate("/employee/field-reports");
			} else {
				toast.error(response.message || "Failed to delete field report");
			}
		} catch (error: any) {
			console.error("Error deleting field report:", error);
			toast.error(error.message || "Failed to delete field report. Please try again.");
		} finally {
			setIsDeleting(false);
		}
	};

	if (isLoading) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Field Report Details</h1>
						<Text className="text-gray-600 mt-1">Loading field report information...</Text>
					</div>
					<Button variant="outline" onClick={() => navigate("/employee/field-reports")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Reports
					</Button>
				</div>
				<Card>
					<CardContent className="py-12">
						<div className="text-center">
							<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin mx-auto mb-4" />
							<Text className="text-muted-foreground">Loading field report details...</Text>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (!report) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Field Report Details</h1>
						<Text className="text-gray-600 mt-1">Field report not found</Text>
					</div>
					<Button variant="outline" onClick={() => navigate("/employee/field-reports")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Reports
					</Button>
				</div>
			</div>
		);
	}

	// Check if user can edit/delete (only if they're the owner or admin)
	const canEdit = report && (report.staffId === staff?.id || report.staffId === staff?.dbId || staff?.role === 'admin' || staff?.role === 'superadmin');
	const canDelete = canEdit;

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Field Report: {report.id}</h1>
					<Text className="text-gray-600 mt-1">Report ID: {report.id}</Text>
				</div>
				<div className="flex items-center gap-2">
					{canEdit && (
						<Button variant="outline" onClick={handleEdit}>
							<Icon icon="solar:pen-bold-duotone" size={16} className="mr-2" />
							Edit
						</Button>
					)}
					{canDelete && (
						<Button variant="destructive" onClick={handleDelete}>
							<Icon icon="solar:trash-bin-trash-bold-duotone" size={16} className="mr-2" />
							Delete
						</Button>
					)}
					<Button variant="outline" onClick={() => navigate("/employee/field-reports")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Reports
					</Button>
				</div>
			</div>

			{/* Report Overview Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Status</CardTitle>
					</CardHeader>
					<CardContent>
						<Badge variant={getStatusVariant(report.status)} className="text-sm">
							{getStatusLabel(report.status)}
						</Badge>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Project</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-sm font-medium">
							{report.projectName || "Not specified"}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Report Date</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-sm font-medium">
							{report.reportDate ? new Date(report.reportDate).toLocaleDateString() : "Not set"}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Site Location</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-sm font-medium">
							{report.siteLocation || "Not specified"}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Main Content */}
			<Tabs defaultValue="overview" className="w-full">
				<TabsList>
					<TabsTrigger value="overview">Overview</TabsTrigger>
					<TabsTrigger value="work">Work Details</TabsTrigger>
					<TabsTrigger value="site">Site Information</TabsTrigger>
					<TabsTrigger value="review">Review Info</TabsTrigger>
				</TabsList>

				{/* Overview Tab */}
				<TabsContent value="overview" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Report Overview</CardTitle>
							<CardDescription>Basic information about this field report</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Report ID</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.id}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Status</Label>
									<div className="mt-1">
										<Badge variant={getStatusVariant(report.status)}>
											{getStatusLabel(report.status)}
										</Badge>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Project</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.projectName || "Not specified"}</Text>
										{report.projectCode && (
											<Text className="text-sm text-muted-foreground">({report.projectCode})</Text>
										)}
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Site Location</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.siteLocation || "Not specified"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Report Date</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{report.reportDate ? new Date(report.reportDate).toLocaleDateString() : "Not set"}
										</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Report Time</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.reportTime || "Not specified"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Submitted By</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.staffName || "Not specified"}</Text>
										{report.staffPosition && (
											<Text className="text-sm text-muted-foreground">({report.staffPosition})</Text>
										)}
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Department</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.departmentName || "Not specified"}</Text>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Work Details Tab */}
				<TabsContent value="work" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Work Performed</CardTitle>
							<CardDescription>Details about the work completed at the site</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div>
								<Label className="text-sm font-medium text-muted-foreground">Work Performed</Label>
								<div className="mt-2 p-4 bg-muted rounded-lg">
									<Text>{report.workPerformed || "No work details provided"}</Text>
								</div>
							</div>

							{report.observations && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Observations</Label>
										<div className="mt-2 p-4 bg-muted rounded-lg">
											<Text>{report.observations}</Text>
										</div>
									</div>
								</>
							)}

							{report.issuesEncountered && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Issues Encountered</Label>
										<div className="mt-2 p-4 bg-muted rounded-lg">
											<Text>{report.issuesEncountered}</Text>
										</div>
									</div>
								</>
							)}

							{report.recommendations && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Recommendations</Label>
										<div className="mt-2 p-4 bg-muted rounded-lg">
											<Text>{report.recommendations}</Text>
										</div>
									</div>
								</>
							)}

							{report.attendanceList && report.attendanceList.length > 0 && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground mb-3 block">Attendance List</Label>
										<div className="space-y-2">
											{report.attendanceList.map((person, index) => (
												<div key={index} className="flex items-center gap-2 p-2 border rounded-lg">
													<Icon icon="solar:user-bold-duotone" className="h-4 w-4 text-muted-foreground" />
													<Text>{person}</Text>
												</div>
											))}
										</div>
									</div>
								</>
							)}

							{report.equipmentUsed && report.equipmentUsed.length > 0 && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground mb-3 block">Equipment Used</Label>
										<div className="space-y-2">
											{report.equipmentUsed.map((equipment, index) => (
												<div key={index} className="flex items-center gap-2 p-2 border rounded-lg">
													<Icon icon="solar:toolbox-bold-duotone" className="h-4 w-4 text-muted-foreground" />
													<Text>{equipment}</Text>
												</div>
											))}
										</div>
									</div>
								</>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				{/* Site Information Tab */}
				<TabsContent value="site" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Site Information</CardTitle>
							<CardDescription>Location and environmental details</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Site Location</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.siteLocation || "Not specified"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">GPS Coordinates</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.gpsCoordinates || "Not specified"}</Text>
										{report.gpsCoordinates && (
											<a
												href={`https://www.google.com/maps?q=${report.gpsCoordinates}`}
												target="_blank"
												rel="noopener noreferrer"
												className="ml-2 text-primary hover:underline text-sm"
											>
												<Icon icon="solar:map-point-bold-duotone" className="h-4 w-4 inline mr-1" />
												View on Map
											</a>
										)}
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Weather Conditions</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.weatherConditions || "Not specified"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Report Date & Time</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{report.reportDate ? new Date(report.reportDate).toLocaleDateString() : "Not set"}
											{report.reportTime && ` at ${report.reportTime}`}
										</Text>
									</div>
								</div>
							</div>

							{report.siteConditions && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Site Conditions</Label>
										<div className="mt-2 p-4 bg-muted rounded-lg">
											<Text>{report.siteConditions}</Text>
										</div>
									</div>
								</>
							)}

							{report.safetyIncidents && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Safety Incidents</Label>
										<div className="mt-2 p-4 bg-red-50 border border-red-200 rounded-lg">
											<Text className="text-red-900">{report.safetyIncidents}</Text>
										</div>
									</div>
								</>
							)}

							{report.photos && report.photos.length > 0 && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground mb-3 block">Photos</Label>
										<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
											{report.photos.map((photo, index) => (
												<div key={index} className="border rounded-lg overflow-hidden">
													{photo.startsWith('http') ? (
														<img src={photo} alt={`Photo ${index + 1}`} className="w-full h-32 object-cover" />
													) : (
														<div className="w-full h-32 bg-muted flex items-center justify-center">
															<Icon icon="solar:gallery-bold-duotone" className="h-8 w-8 text-muted-foreground" />
														</div>
													)}
												</div>
											))}
										</div>
									</div>
								</>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				{/* Review Info Tab */}
				<TabsContent value="review" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Review Information</CardTitle>
							<CardDescription>Review status and notes</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Status</Label>
									<div className="mt-1">
										<Badge variant={getStatusVariant(report.status)}>
											{getStatusLabel(report.status)}
										</Badge>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Reviewed By</Label>
									<div className="mt-1">
										<Text className="font-medium">{report.reviewedByName || "Not reviewed yet"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Review Date</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{report.reviewDate ? new Date(report.reviewDate).toLocaleDateString() : "Not reviewed"}
										</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Created At</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{report.createdAt ? new Date(report.createdAt).toLocaleString() : "Not available"}
										</Text>
									</div>
								</div>
							</div>

							{report.notes && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Notes</Label>
										<div className="mt-2 p-4 bg-muted rounded-lg">
											<Text>{report.notes}</Text>
										</div>
									</div>
								</>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>

			{/* Edit Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Edit Field Report</DialogTitle>
						<DialogDescription>Update field report information</DialogDescription>
					</DialogHeader>
					<div className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="edit-siteLocation">Site Location *</Label>
								<Input
									id="edit-siteLocation"
									value={editFormData.siteLocation || ""}
									onChange={(e) => setEditFormData({ ...editFormData, siteLocation: e.target.value })}
									placeholder="Enter site location"
									required
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="edit-reportDate">Report Date *</Label>
								<Input
									id="edit-reportDate"
									type="date"
									value={editFormData.reportDate || ""}
									onChange={(e) => setEditFormData({ ...editFormData, reportDate: e.target.value })}
									required
								/>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="edit-reportTime">Report Time</Label>
								<Input
									id="edit-reportTime"
									type="time"
									value={editFormData.reportTime || ""}
									onChange={(e) => setEditFormData({ ...editFormData, reportTime: e.target.value })}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="edit-weatherConditions">Weather Conditions</Label>
								<Input
									id="edit-weatherConditions"
									value={editFormData.weatherConditions || ""}
									onChange={(e) => setEditFormData({ ...editFormData, weatherConditions: e.target.value })}
									placeholder="e.g., Sunny, Rainy, Cloudy"
								/>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="edit-gpsCoordinates">GPS Coordinates</Label>
							<Input
								id="edit-gpsCoordinates"
								value={editFormData.gpsCoordinates || ""}
								onChange={(e) => setEditFormData({ ...editFormData, gpsCoordinates: e.target.value })}
								placeholder="e.g., -1.9441, 30.0619"
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="edit-siteConditions">Site Conditions</Label>
							<Textarea
								id="edit-siteConditions"
								value={editFormData.siteConditions || ""}
								onChange={(e) => setEditFormData({ ...editFormData, siteConditions: e.target.value })}
								placeholder="Describe the site conditions"
								rows={3}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="edit-workPerformed">Work Performed *</Label>
							<Textarea
								id="edit-workPerformed"
								value={editFormData.workPerformed || ""}
								onChange={(e) => setEditFormData({ ...editFormData, workPerformed: e.target.value })}
								placeholder="Describe the activities performed"
								rows={5}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="edit-observations">Observations</Label>
							<Textarea
								id="edit-observations"
								value={editFormData.observations || ""}
								onChange={(e) => setEditFormData({ ...editFormData, observations: e.target.value })}
								placeholder="Enter observations"
								rows={4}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="edit-issuesEncountered">Issues Encountered</Label>
							<Textarea
								id="edit-issuesEncountered"
								value={editFormData.issuesEncountered || ""}
								onChange={(e) => setEditFormData({ ...editFormData, issuesEncountered: e.target.value })}
								placeholder="Describe any issues encountered"
								rows={4}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="edit-safetyIncidents">Safety Incidents</Label>
							<Textarea
								id="edit-safetyIncidents"
								value={editFormData.safetyIncidents || ""}
								onChange={(e) => setEditFormData({ ...editFormData, safetyIncidents: e.target.value })}
								placeholder="Describe any safety incidents"
								rows={3}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="edit-recommendations">Recommendations</Label>
							<Textarea
								id="edit-recommendations"
								value={editFormData.recommendations || ""}
								onChange={(e) => setEditFormData({ ...editFormData, recommendations: e.target.value })}
								placeholder="Enter recommendations"
								rows={4}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="edit-notes">Additional Notes</Label>
							<Textarea
								id="edit-notes"
								value={editFormData.notes || ""}
								onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
								placeholder="Any additional notes or comments"
								rows={3}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="edit-status">Status</Label>
							<Select
								value={editFormData.status || report.status}
								onValueChange={(value) => setEditFormData({ ...editFormData, status: value as any })}
							>
								<SelectTrigger id="edit-status">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="draft">Draft</SelectItem>
									<SelectItem value="submitted">Submitted</SelectItem>
									<SelectItem value="reviewed">Reviewed</SelectItem>
									<SelectItem value="approved">Approved</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsEditDialogOpen(false)}
							disabled={isSubmitting}
						>
							Cancel
						</Button>
						<Button onClick={handleUpdate} disabled={isSubmitting}>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="h-4 w-4 mr-2 animate-spin" />
									Updating...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="h-4 w-4 mr-2" />
									Update Report
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Delete Confirmation Dialog */}
			<Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Delete Field Report</DialogTitle>
						<DialogDescription>
							Are you sure you want to delete field report "{report.id}"? This action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsDeleteDialogOpen(false)}
							disabled={isDeleting}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={handleConfirmDelete}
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
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}

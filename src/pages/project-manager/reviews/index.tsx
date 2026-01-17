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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/ui/dialog";
import { Label } from "@/ui/label";
import { toast } from "sonner";
import reviewService, { type Review } from "@/api/services/reviewService";
import deliverableService from "@/api/services/deliverableService";
import { format } from "date-fns";

export default function ReviewsPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/approve')) return 'approve';
		if (location.pathname.includes('/comments')) return 'comments';
		if (location.pathname.includes('/history')) return 'history';
		return 'pending';
	});
	const [reviews, setReviews] = useState<Review[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [reviewStats, setReviewStats] = useState({ 
		total: 0, 
		pending: 0, 
		underReview: 0, 
		approved: 0, 
		rejected: 0,
		revisionRequested: 0
	});
	const [selectedReview, setSelectedReview] = useState<Review | null>(null);
	const [showReviewDialog, setShowReviewDialog] = useState(false);
	const [reviewForm, setReviewForm] = useState({ 
		status: "", 
		comments: "",
		revisionComments: "",
		rejectionReason: ""
	});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [searchTerm, setSearchTerm] = useState("");
	const [itemTypeFilter, setItemTypeFilter] = useState<string>("all");

	useEffect(() => {
		loadReviews();
	}, [activeTab, itemTypeFilter]);

	const loadReviews = async () => {
		try {
			setIsLoading(true);
			const filters: any = {
				limit: 1000,
			};

			if (searchTerm) {
				filters.search = searchTerm;
			}

			if (itemTypeFilter !== "all") {
				filters.itemType = itemTypeFilter;
			}

			// Filter by tab
			if (activeTab === 'pending') {
				filters.pendingOnly = true;
			} else if (activeTab === 'history') {
				filters.status = 'all'; // Will filter in frontend
			} else if (activeTab === 'comments') {
				filters.status = 'revision_requested';
			}

			const response = await reviewService.getReviews(filters);
			if (response.success) {
				setReviews(response.data || []);
				if (response.stats) {
					setReviewStats(response.stats);
				}
			}
		} catch (error: any) {
			console.error("Error loading reviews:", error);
			toast.error(error.message || "Failed to load reviews");
		} finally {
			setIsLoading(false);
		}
	};

	const handleApprove = async (review: Review) => {
		setSelectedReview(review);
		setReviewForm({ 
			status: "approved", 
			comments: "",
			revisionComments: "",
			rejectionReason: ""
		});
		setShowReviewDialog(true);
	};

	const handleReject = async (review: Review) => {
		setSelectedReview(review);
		setReviewForm({ 
			status: "rejected", 
			comments: "",
			revisionComments: "",
			rejectionReason: ""
		});
		setShowReviewDialog(true);
	};

	const handleRequestRevision = async (review: Review) => {
		setSelectedReview(review);
		setReviewForm({ 
			status: "revision_requested", 
			comments: "",
			revisionComments: "",
			rejectionReason: ""
		});
		setShowReviewDialog(true);
	};

	const handleSubmitReview = async () => {
		if (!selectedReview || !reviewForm.status) {
			toast.error("Please select a review status");
			return;
		}

		if ((reviewForm.status === "rejected" || reviewForm.status === "revision_requested") && !reviewForm.comments && !reviewForm.revisionComments && !reviewForm.rejectionReason) {
			toast.error("Please provide comments or reason");
			return;
		}

		try {
			setIsSubmitting(true);
			const updateData: any = {
				status: reviewForm.status,
			};

			if (reviewForm.status === "approved") {
				updateData.reviewComments = reviewForm.comments || null;
			} else if (reviewForm.status === "rejected") {
				updateData.rejectionReason = reviewForm.rejectionReason || reviewForm.comments || null;
				updateData.reviewComments = reviewForm.comments || null;
			} else if (reviewForm.status === "revision_requested") {
				updateData.revisionComments = reviewForm.revisionComments || reviewForm.comments || null;
			}

			const response = await reviewService.updateReview(selectedReview.dbId || selectedReview.id!, updateData);

			if (response.success) {
				toast.success(`Review ${reviewForm.status} successfully`);
				setShowReviewDialog(false);
				setSelectedReview(null);
				setReviewForm({ status: "", comments: "", revisionComments: "", rejectionReason: "" });
				loadReviews();
			} else {
				toast.error(response.message || "Failed to update review");
			}
		} catch (error: any) {
			console.error("Error updating review:", error);
			toast.error(error.message || "Failed to update review");
		} finally {
			setIsSubmitting(false);
		}
	};

	const filteredReviews = useMemo(() => {
		let filtered = reviews;

		// Filter by search term
		if (searchTerm) {
			filtered = filtered.filter(r => 
				r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(r.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
				(r.projectName || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}

		// Filter by tab
		if (activeTab === 'history') {
			filtered = filtered.filter(r => 
				r.status === 'approved' || r.status === 'rejected'
			);
		}

		return filtered;
	}, [reviews, searchTerm, activeTab]);

	const getStatusColor = (status: string) => {
		switch (status) {
			case "approved":
				return "bg-green-100 text-green-800";
			case "rejected":
				return "bg-red-100 text-red-800";
			case "under_review":
			case "pending_review":
				return "bg-blue-100 text-blue-800";
			case "revision_requested":
				return "bg-yellow-100 text-yellow-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusLabel = (status: string) => {
		return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
	};

	const getItemTypeLabel = (itemType: string) => {
		return itemType.charAt(0).toUpperCase() + itemType.slice(1);
	};

	const getPriorityColor = (priority: string) => {
		switch (priority) {
			case "urgent":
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
					<Title as="h1" className="text-3xl font-bold">Reviews & Approvals</Title>
					<Text className="text-muted-foreground mt-1">
						Review technical outputs, approve/reject deliverables, and track approval history
					</Text>
				</div>
				<Button onClick={() => navigate("/project-manager/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2">
					<Card>
						<CardHeader>
							<div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
								<CardTitle>Review Management</CardTitle>
								<div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
									<Input
										placeholder="Search reviews..."
										value={searchTerm}
										onChange={(e) => setSearchTerm(e.target.value)}
										className="w-full md:w-64"
									/>
									<Select value={itemTypeFilter} onValueChange={setItemTypeFilter}>
										<SelectTrigger className="w-full md:w-32">
											<SelectValue placeholder="Type" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="all">All Types</SelectItem>
											<SelectItem value="deliverable">Deliverable</SelectItem>
											<SelectItem value="expense">Expense</SelectItem>
											<SelectItem value="task">Task</SelectItem>
											<SelectItem value="document">Document</SelectItem>
										</SelectContent>
									</Select>
								</div>
							</div>
						</CardHeader>
						<CardContent>
							<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
								<TabsList className="grid w-full grid-cols-4">
									<TabsTrigger value="pending">Pending Reviews ({reviewStats.pending + reviewStats.underReview})</TabsTrigger>
									<TabsTrigger value="approve">Approve/Reject</TabsTrigger>
									<TabsTrigger value="comments">Comments & Revisions ({reviewStats.revisionRequested})</TabsTrigger>
									<TabsTrigger value="history">Approval History</TabsTrigger>
								</TabsList>

								<TabsContent value="pending" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-8">
											<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
										</div>
									) : filteredReviews.length === 0 ? (
										<div className="text-center py-8">
											<Text className="text-muted-foreground">No pending reviews found</Text>
										</div>
									) : (
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>Item</TableHead>
													<TableHead>Project</TableHead>
													<TableHead>Submitted By</TableHead>
													<TableHead>Date</TableHead>
													<TableHead>Priority</TableHead>
													<TableHead>Status</TableHead>
													<TableHead>Actions</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{filteredReviews.map((review) => (
													<TableRow key={review.id || review.dbId}>
														<TableCell>
															<div>
																<Text className="font-semibold">{review.title}</Text>
																<Text variant="body2" className="text-muted-foreground">
																	{getItemTypeLabel(review.itemType)}
																</Text>
															</div>
														</TableCell>
														<TableCell>{review.projectName || review.projectCode || "N/A"}</TableCell>
														<TableCell>{review.submittedByName || "N/A"}</TableCell>
														<TableCell>
															{review.submissionDate ? format(new Date(review.submissionDate), 'MMM dd, yyyy') : 'N/A'}
														</TableCell>
														<TableCell>
															<Badge className={getPriorityColor(review.priority || 'medium')}>
																{review.priority || 'Medium'}
															</Badge>
														</TableCell>
														<TableCell>
															<Badge className={getStatusColor(review.status)}>
																{getStatusLabel(review.status)}
															</Badge>
														</TableCell>
														<TableCell>
															<Button variant="ghost" size="sm" onClick={() => setSelectedReview(review)}>
																<Icon icon="solar:eye-bold-duotone" size={16} />
															</Button>
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									)}
								</TabsContent>

								<TabsContent value="approve" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-8">
											<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
										</div>
									) : filteredReviews.length === 0 ? (
										<div className="text-center py-8">
											<Text className="text-muted-foreground">No reviews available for approval</Text>
										</div>
									) : (
										<div className="space-y-4">
											{filteredReviews.map((review) => (
												<Card key={review.id || review.dbId}>
													<CardHeader>
														<div className="flex items-center justify-between">
															<div>
																<CardTitle className="text-lg">{review.title}</CardTitle>
																<Text variant="body2" className="text-muted-foreground">
																	{review.projectName || review.projectCode || "N/A"} • Submitted by {review.submittedByName || "N/A"}
																</Text>
															</div>
															<Badge className={getPriorityColor(review.priority || 'medium')}>
																{review.priority || 'Medium'}
															</Badge>
														</div>
													</CardHeader>
													<CardContent className="space-y-4">
														{review.description && (
															<Text variant="body2">{review.description}</Text>
														)}
														<div className="flex items-center gap-2">
															<Button onClick={() => handleApprove(review)} variant="default">
																<Icon icon="solar:check-circle-bold-duotone" size={16} className="mr-2" />
																Approve
															</Button>
															<Button onClick={() => handleReject(review)} variant="destructive">
																<Icon icon="solar:close-circle-bold-duotone" size={16} className="mr-2" />
																Reject
															</Button>
															<Button onClick={() => handleRequestRevision(review)} variant="outline">
																<Icon icon="solar:refresh-bold-duotone" size={16} className="mr-2" />
																Request Revision
															</Button>
														</div>
													</CardContent>
												</Card>
											))}
										</div>
									)}
								</TabsContent>

								<TabsContent value="comments" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-8">
											<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
										</div>
									) : filteredReviews.length === 0 ? (
										<div className="text-center py-8">
											<Text className="text-muted-foreground">No revision requests found</Text>
										</div>
									) : (
										<div className="space-y-4">
											{filteredReviews.map((review) => (
												<Card key={review.id || review.dbId}>
													<CardHeader>
														<CardTitle className="text-lg">{review.title}</CardTitle>
														<Text variant="body2" className="text-muted-foreground">
															{review.projectName || review.projectCode || "N/A"} • {review.reviewDate ? format(new Date(review.reviewDate), 'MMM dd, yyyy') : 'N/A'}
														</Text>
													</CardHeader>
													<CardContent>
														<Text variant="body2" className="mb-2">
															{review.revisionComments || review.reviewComments || "No comments provided"}
														</Text>
														<Text variant="body2" className="text-muted-foreground">
															Reviewer: {review.reviewedByName || "N/A"}
														</Text>
													</CardContent>
												</Card>
											))}
										</div>
									)}
								</TabsContent>

								<TabsContent value="history" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-8">
											<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
										</div>
									) : filteredReviews.length === 0 ? (
										<div className="text-center py-8">
											<Text className="text-muted-foreground">No approval history found</Text>
										</div>
									) : (
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>Item</TableHead>
													<TableHead>Project</TableHead>
													<TableHead>Action</TableHead>
													<TableHead>Reviewer</TableHead>
													<TableHead>Date</TableHead>
													<TableHead>Comments</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{filteredReviews.map((review) => (
													<TableRow key={review.id || review.dbId}>
														<TableCell className="font-medium">{review.title}</TableCell>
														<TableCell>{review.projectName || review.projectCode || "N/A"}</TableCell>
														<TableCell>
															<Badge className={getStatusColor(review.status)}>
																{getStatusLabel(review.status)}
															</Badge>
														</TableCell>
														<TableCell>{review.reviewedByName || "N/A"}</TableCell>
														<TableCell>
															{review.reviewDate ? format(new Date(review.reviewDate), 'MMM dd, yyyy') : 'N/A'}
														</TableCell>
														<TableCell className="max-w-xs truncate">
															{review.reviewComments || review.revisionComments || review.rejectionReason || "N/A"}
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

				<div>
					<Card>
						<CardHeader>
							<CardTitle>Quick Stats</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<Text variant="body2" className="text-muted-foreground">Pending Reviews</Text>
								<Text className="text-2xl font-bold">
									{reviewStats.pending + reviewStats.underReview}
								</Text>
							</div>
							<div>
								<Text variant="body2" className="text-muted-foreground">Approved This Month</Text>
								<Text className="text-2xl font-bold">
									{reviewStats.approved}
								</Text>
							</div>
							<div>
								<Text variant="body2" className="text-muted-foreground">Revision Requests</Text>
								<Text className="text-2xl font-bold">
									{reviewStats.revisionRequested}
								</Text>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>

			{/* Review Dialog */}
			<Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							<Icon icon="solar:check-read-bold-duotone" size={20} />
							{reviewForm.status === "approved" ? "Approve Review" : 
							 reviewForm.status === "rejected" ? "Reject Review" : 
							 "Request Revision"}
						</DialogTitle>
						<DialogDescription>
							{selectedReview?.title}
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						{selectedReview && (
							<div className="space-y-2">
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Label>Project</Label>
										<Text>{selectedReview.projectName || selectedReview.projectCode || "N/A"}</Text>
									</div>
									<div>
										<Label>Submitted By</Label>
										<Text>{selectedReview.submittedByName || "N/A"}</Text>
									</div>
									<div>
										<Label>Submission Date</Label>
										<Text>{selectedReview.submissionDate ? format(new Date(selectedReview.submissionDate), 'MMM dd, yyyy') : 'N/A'}</Text>
									</div>
									<div>
										<Label>Item Type</Label>
										<Text>{getItemTypeLabel(selectedReview.itemType)}</Text>
									</div>
								</div>
								{selectedReview.description && (
									<div>
										<Label>Description</Label>
										<Text>{selectedReview.description}</Text>
									</div>
								)}
							</div>
						)}
						<div>
							<Label htmlFor="comments">
								{reviewForm.status === "approved" ? "Approval Comments" : 
								 reviewForm.status === "rejected" ? "Rejection Reason" : 
								 "Revision Comments"} *
							</Label>
							{reviewForm.status === "rejected" ? (
								<Textarea
									id="rejectionReason"
									placeholder="Enter rejection reason..."
									value={reviewForm.rejectionReason}
									onChange={(e) => setReviewForm({ ...reviewForm, rejectionReason: e.target.value })}
									rows={4}
								/>
							) : reviewForm.status === "revision_requested" ? (
								<Textarea
									id="revisionComments"
									placeholder="Enter revision comments..."
									value={reviewForm.revisionComments}
									onChange={(e) => setReviewForm({ ...reviewForm, revisionComments: e.target.value })}
									rows={4}
								/>
							) : (
								<Textarea
									id="comments"
									placeholder="Enter approval comments..."
									value={reviewForm.comments}
									onChange={(e) => setReviewForm({ ...reviewForm, comments: e.target.value })}
									rows={4}
								/>
							)}
						</div>
					</div>
					<div className="flex justify-end gap-2">
						<Button
							variant="outline"
							onClick={() => {
								setShowReviewDialog(false);
								setSelectedReview(null);
								setReviewForm({ status: "", comments: "", revisionComments: "", rejectionReason: "" });
							}}
							disabled={isSubmitting}
						>
							Cancel
						</Button>
						<Button
							onClick={handleSubmitReview}
							disabled={isSubmitting || !reviewForm.status || 
								((reviewForm.status === "rejected" || reviewForm.status === "revision_requested") && 
								 !reviewForm.comments && !reviewForm.revisionComments && !reviewForm.rejectionReason)}
						>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Submitting...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
									Submit Review
								</>
							)}
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}

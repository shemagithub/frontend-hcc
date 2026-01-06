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
const mockReviews = [
	{ id: 1, deliverable: "Design Report", project: "WASAC Water Supply", submittedBy: "Dr. Sarah Johnson", submittedDate: "2024-02-14", status: "Pending Review", priority: "High" },
	{ id: 2, deliverable: "ESIA Document", project: "RWB Infrastructure", submittedBy: "Dr. Emily Davis", submittedDate: "2024-02-12", status: "Under Review", priority: "Urgent" },
	{ id: 3, deliverable: "Feasibility Report", project: "REMA Impact Study", submittedBy: "Eng. Michael Brown", submittedDate: "2024-02-10", status: "Approved", approvedDate: "2024-02-11", reviewer: "Department Director" },
	{ id: 4, deliverable: "Technical Drawing", project: "WASAC Water Supply", submittedBy: "Eng. Maria Garcia", submittedDate: "2024-02-15", status: "Pending Review", priority: "Medium" },
];

const approvalHistory = [
	{ id: 1, deliverable: "Feasibility Report", project: "REMA Impact Study", action: "Approved", reviewer: "Department Director", date: "2024-02-11", comments: "All requirements met. Good work." },
	{ id: 2, deliverable: "Design Specifications", project: "Water Treatment Plant", action: "Rejected", reviewer: "Department Director", date: "2024-02-08", comments: "Missing safety specifications. Please revise." },
	{ id: 3, deliverable: "ESIA Documentation", project: "RWB Infrastructure", action: "Requested Revision", reviewer: "Department Director", date: "2024-02-05", comments: "Section 3 needs more detail on environmental impact." },
];

export default function ReviewsPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/approve')) return 'approve';
		if (location.pathname.includes('/comments')) return 'comments';
		if (location.pathname.includes('/history')) return 'history';
		return 'pending';
	});
	const [selectedReview, setSelectedReview] = useState<number | null>(null);
	const [reviewComment, setReviewComment] = useState("");

	const handleApprove = (id: number) => {
		console.log(`Approving deliverable ${id}`);
		// Approval logic would go here
	};

	const handleReject = (id: number) => {
		console.log(`Rejecting deliverable ${id}`);
		// Rejection logic would go here
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Reviews & Approvals</h1>
					<Text className="text-gray-600 mt-1">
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
							<CardTitle>Review Management</CardTitle>
						</CardHeader>
						<CardContent>
							<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
								<TabsList className="grid w-full grid-cols-4">
									<TabsTrigger value="pending">Pending Reviews</TabsTrigger>
									<TabsTrigger value="approve">Approve/Reject</TabsTrigger>
									<TabsTrigger value="comments">Comments & Revisions</TabsTrigger>
									<TabsTrigger value="history">Approval History</TabsTrigger>
								</TabsList>

								<TabsContent value="pending" className="mt-4">
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>Deliverable</TableHead>
												<TableHead>Project</TableHead>
												<TableHead>Submitted By</TableHead>
												<TableHead>Date</TableHead>
												<TableHead>Priority</TableHead>
												<TableHead>Status</TableHead>
												<TableHead>Actions</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{mockReviews.filter(r => r.status === "Pending Review" || r.status === "Under Review").map((review) => (
												<TableRow key={review.id}>
													<TableCell className="font-medium">{review.deliverable}</TableCell>
													<TableCell>{review.project}</TableCell>
													<TableCell>{review.submittedBy}</TableCell>
													<TableCell>{new Date(review.submittedDate).toLocaleDateString()}</TableCell>
													<TableCell>
														<Badge variant={review.priority === "Urgent" ? "destructive" : review.priority === "High" ? "secondary" : "default"}>
															{review.priority}
														</Badge>
													</TableCell>
													<TableCell>
														<Badge variant="secondary">{review.status}</Badge>
													</TableCell>
													<TableCell>
														<Button variant="ghost" size="sm" onClick={() => setSelectedReview(review.id)}>
															<Icon icon="solar:eye-bold-duotone" size={16} />
														</Button>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</TabsContent>

								<TabsContent value="approve" className="mt-4">
									<div className="space-y-4">
										{mockReviews.filter(r => r.status === "Pending Review" || r.status === "Under Review").map((review) => (
											<Card key={review.id}>
												<CardHeader>
													<div className="flex items-center justify-between">
														<div>
															<CardTitle className="text-lg">{review.deliverable}</CardTitle>
															<Text variant="body2" className="text-muted-foreground">
																{review.project} • Submitted by {review.submittedBy}
															</Text>
														</div>
														<Badge variant={review.priority === "Urgent" ? "destructive" : "secondary"}>
															{review.priority}
														</Badge>
													</div>
												</CardHeader>
												<CardContent className="space-y-4">
													<Textarea
														placeholder="Add review comments..."
														value={reviewComment}
														onChange={(e) => setReviewComment(e.target.value)}
													/>
													<div className="flex items-center gap-2">
														<Button onClick={() => handleApprove(review.id)} variant="default">
															<Icon icon="solar:check-circle-bold-duotone" size={16} className="mr-2" />
															Approve
														</Button>
														<Button onClick={() => handleReject(review.id)} variant="destructive">
															<Icon icon="solar:close-circle-bold-duotone" size={16} className="mr-2" />
															Reject
														</Button>
														<Button variant="outline">
															<Icon icon="solar:download-bold-duotone" size={16} className="mr-2" />
															Download
														</Button>
													</div>
												</CardContent>
											</Card>
										))}
									</div>
								</TabsContent>

								<TabsContent value="comments" className="mt-4">
									<div className="space-y-4">
										{approvalHistory.filter(h => h.action === "Requested Revision").map((item) => (
											<Card key={item.id}>
												<CardHeader>
													<CardTitle className="text-lg">{item.deliverable}</CardTitle>
													<Text variant="body2" className="text-muted-foreground">
														{item.project} • {new Date(item.date).toLocaleDateString()}
													</Text>
												</CardHeader>
												<CardContent>
													<Text variant="body2">{item.comments}</Text>
													<Text variant="body2" className="text-muted-foreground mt-2">
														Reviewer: {item.reviewer}
													</Text>
												</CardContent>
											</Card>
										))}
									</div>
								</TabsContent>

								<TabsContent value="history" className="mt-4">
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>Deliverable</TableHead>
												<TableHead>Project</TableHead>
												<TableHead>Action</TableHead>
												<TableHead>Reviewer</TableHead>
												<TableHead>Date</TableHead>
												<TableHead>Comments</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{approvalHistory.map((item) => (
												<TableRow key={item.id}>
													<TableCell className="font-medium">{item.deliverable}</TableCell>
													<TableCell>{item.project}</TableCell>
													<TableCell>
														<Badge variant={item.action === "Approved" ? "default" : item.action === "Rejected" ? "destructive" : "secondary"}>
															{item.action}
														</Badge>
													</TableCell>
													<TableCell>{item.reviewer}</TableCell>
													<TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
													<TableCell className="max-w-xs truncate">{item.comments}</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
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
									{mockReviews.filter(r => r.status === "Pending Review" || r.status === "Under Review").length}
								</Text>
							</div>
							<div>
								<Text variant="body2" className="text-muted-foreground">Approved This Month</Text>
								<Text className="text-2xl font-bold">
									{mockReviews.filter(r => r.status === "Approved").length}
								</Text>
							</div>
							<div>
								<Text variant="body2" className="text-muted-foreground">Average Review Time</Text>
								<Text className="text-2xl font-bold">2.5 days</Text>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}


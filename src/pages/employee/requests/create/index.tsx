import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { toast } from "sonner";
import employeeRequestService, { type CreateEmployeeRequestRequest } from "@/api/services/employeeRequestService";
import projectService, { type Project } from "@/api/services/projectService";

export default function EmployeeCreateRequestPage() {
	const navigate = useNavigate();
	const [formData, setFormData] = useState<CreateEmployeeRequestRequest>({
		projectId: undefined,
		requestType: "resource",
		title: "",
		description: "",
		amount: undefined,
		currency: "USD",
		priority: "medium",
		status: "pending",
		requiredDate: "",
		notes: "",
	});
	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [isLoadingProjects, setIsLoadingProjects] = useState(false);

	useEffect(() => {
		loadProjects();
	}, []);

	const loadProjects = async () => {
		try {
			setIsLoadingProjects(true);
			const response = await projectService.getProjects({ limit: 100 });
			if (response.success && response.data) {
				setProjects(Array.isArray(response.data) ? response.data : []);
			} else {
				setProjects([]);
			}
		} catch (error: any) {
			console.error("Error loading projects:", error);
			setProjects([]);
		} finally {
			setIsLoadingProjects(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			setIsLoading(true);
			
			// Validate required fields
			if (!formData.requestType) {
				toast.error("Please select a request type");
				setIsLoading(false);
				return;
			}

			if (!formData.title || !formData.title.trim()) {
				toast.error("Title is required");
				setIsLoading(false);
				return;
			}

			if (!formData.description || !formData.description.trim()) {
				toast.error("Description is required");
				setIsLoading(false);
				return;
			}

			// Prepare request data - ensure all fields are properly formatted
			const requestData: CreateEmployeeRequestRequest = {
				projectId: formData.projectId && formData.projectId > 0 ? formData.projectId : undefined,
				requestType: formData.requestType,
				title: formData.title.trim(),
				description: formData.description.trim(),
				amount: formData.amount && formData.amount > 0 ? formData.amount : undefined,
				currency: formData.currency || "USD",
				priority: formData.priority || "medium",
				status: formData.status || "pending",
				requiredDate: formData.requiredDate && formData.requiredDate.trim() ? formData.requiredDate.trim() : undefined,
				notes: formData.notes && formData.notes.trim() ? formData.notes.trim() : undefined,
			};

			console.log("Submitting employee request with data:", requestData);

			const response = await employeeRequestService.createEmployeeRequest(requestData);
			
			if (response.success) {
				toast.success("Request submitted successfully!");
				// Reset form
				setFormData({
					projectId: undefined,
					requestType: "resource",
					title: "",
					description: "",
					amount: undefined,
					currency: "USD",
					priority: "medium",
					status: "pending",
					requiredDate: "",
					notes: "",
				});
				navigate("/employee/requests");
			} else {
				toast.error(response.message || "Failed to submit request");
			}
		} catch (error: any) {
			console.error("Error submitting request:", error);
			toast.error(error.message || "Failed to submit request. Please try again.");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Create Request</h1>
					<Text className="text-gray-600 mt-1">Submit a new resource or expense request</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/employee/requests")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Requests
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Request Form</CardTitle>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-6">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="requestType">Request Type *</Label>
								<Select
									value={formData.requestType}
									onValueChange={(value) => setFormData({ ...formData, requestType: value as any })}
								>
									<SelectTrigger id="requestType">
										<SelectValue placeholder="Select type" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="resource">Resource</SelectItem>
										<SelectItem value="expense">Expense</SelectItem>
										<SelectItem value="equipment">Equipment</SelectItem>
										<SelectItem value="support">Support</SelectItem>
										<SelectItem value="other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="project">Project</Label>
								<Select
									value={formData.projectId && formData.projectId > 0 ? formData.projectId.toString() : "none"}
									onValueChange={(value) => setFormData({ ...formData, projectId: value !== "none" ? parseInt(value) : undefined })}
									disabled={isLoadingProjects}
								>
									<SelectTrigger id="project">
										<SelectValue placeholder="Select project" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="none">No Project</SelectItem>
										{projects.map((project) => (
											<SelectItem key={project.id || project.dbId} value={(project.dbId || project.id)?.toString() || "none"}>
												{project.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="title">Title *</Label>
							<Input
								id="title"
								value={formData.title}
								onChange={(e) => setFormData({ ...formData, title: e.target.value })}
								placeholder="Enter request title"
								required
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Description *</Label>
							<Textarea
								id="description"
								value={formData.description}
								onChange={(e) => setFormData({ ...formData, description: e.target.value })}
								placeholder="Describe your request in detail"
								rows={5}
								required
							/>
						</div>

						<div className="grid grid-cols-3 gap-4">
							<div className="space-y-2">
								<Label htmlFor="amount">Amount</Label>
								<Input
									id="amount"
									type="number"
									min="0"
									step="0.01"
									value={formData.amount || ""}
									onChange={(e) => setFormData({ ...formData, amount: e.target.value ? parseFloat(e.target.value) : undefined })}
									placeholder="0.00"
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="currency">Currency</Label>
								<Select
									value={formData.currency || "USD"}
									onValueChange={(value) => setFormData({ ...formData, currency: value })}
								>
									<SelectTrigger id="currency">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="USD">USD</SelectItem>
										<SelectItem value="EUR">EUR</SelectItem>
										<SelectItem value="GBP">GBP</SelectItem>
										<SelectItem value="RWF">RWF</SelectItem>
										<SelectItem value="KES">KES</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="priority">Priority</Label>
								<Select
									value={formData.priority || "medium"}
									onValueChange={(value) => setFormData({ ...formData, priority: value as any })}
								>
									<SelectTrigger id="priority">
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

						<div className="space-y-2">
							<Label htmlFor="requiredDate">Required Date</Label>
							<Input
								id="requiredDate"
								type="date"
								value={formData.requiredDate || ""}
								onChange={(e) => setFormData({ ...formData, requiredDate: e.target.value })}
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="notes">Additional Notes</Label>
							<Textarea
								id="notes"
								value={formData.notes || ""}
								onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
								placeholder="Any additional notes or comments"
								rows={3}
							/>
						</div>

						<div className="flex justify-end gap-2 pt-4">
							<Button
								type="button"
								variant="outline"
								onClick={() => navigate("/employee/requests")}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isLoading}>
								{isLoading ? (
									<>
										<Icon icon="solar:loading-bold-duotone" className="h-4 w-4 mr-2 animate-spin" />
										Submitting...
									</>
								) : (
									<>
										<Icon icon="solar:check-circle-bold-duotone" className="h-4 w-4 mr-2" />
										Submit Request
									</>
								)}
							</Button>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}

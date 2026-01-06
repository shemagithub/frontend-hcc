import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router";
import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Progress } from "@/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Text } from "@/ui/typography";
import { toast } from "sonner";
import projectService, { type Project as ProjectType, type UpdateProjectRequest } from "@/api/services/projectService";
import { ScrollArea } from "@/ui/scroll-area";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";

type Project = ProjectType;

const statusMap: Record<string, string> = {
	planning: "Planning",
	ongoing: "Ongoing",
	near_completion: "Near Completion",
	completed: "Completed",
	overdue: "Overdue",
	on_hold: "On Hold",
	cancelled: "Cancelled",
};

const priorityMap: Record<string, string> = {
	low: "Low",
	medium: "Medium",
	high: "High",
	critical: "Critical",
};

const getStatusColor = (status: string) => {
	const displayStatus = statusMap[status] || status;
	switch (displayStatus) {
		case "Ongoing":
			return "bg-blue-100 text-blue-800";
		case "Completed":
			return "bg-green-100 text-green-800";
		case "Overdue":
			return "bg-red-100 text-red-800";
		case "Planning":
			return "bg-yellow-100 text-yellow-800";
		case "Near Completion":
			return "bg-purple-100 text-purple-800";
		default:
			return "bg-gray-100 text-gray-800";
	}
};

const getPriorityColor = (priority: string) => {
	const displayPriority = priorityMap[priority] || priority;
	switch (displayPriority) {
		case "High":
		case "Critical":
			return "bg-red-100 text-red-800";
		case "Medium":
			return "bg-yellow-100 text-yellow-800";
		case "Low":
			return "bg-green-100 text-green-800";
		default:
			return "bg-gray-100 text-gray-800";
	}
};

const formatCurrency = (amount: number) => {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: 0,
	}).format(amount);
};

export default function DepartmentProjectDetailsPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const { departmentName } = useCurrentUserDepartment();
	
	const [project, setProject] = useState<Project | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isUpdating, setIsUpdating] = useState(false);
	const [activeTab, setActiveTab] = useState<string>(searchParams.get("tab") || "view");
	const [updateForm, setUpdateForm] = useState<Partial<UpdateProjectRequest>>({});

	useEffect(() => {
		if (id) {
			fetchProject();
		}
	}, [id]);

	useEffect(() => {
		const tab = searchParams.get("tab") || "view";
		setActiveTab(tab);
	}, [searchParams]);

	const fetchProject = async () => {
		if (!id) return;
		
		setIsLoading(true);
		try {
			const response = await projectService.getProjectById(id);
			const projectData = response?.data || response;
			
			if (projectData && (projectData.id || projectData.dbId)) {
				setProject(projectData);
				setUpdateForm({
					name: projectData.name,
					client: projectData.client,
					department: projectData.department || undefined,
					manager: projectData.manager,
					status: projectData.status,
					startDate: projectData.startDate,
					endDate: projectData.endDate,
					progress: projectData.progress,
					budget: projectData.budget,
					spent: projectData.spent,
					teamSize: projectData.teamSize,
					priority: projectData.priority,
					description: projectData.description || undefined,
					location: projectData.location || undefined,
				});
			} else {
				console.error("Invalid project data:", response);
				toast.error("Project not found or invalid data format");
				navigate("/department-director/projects");
			}
		} catch (error: any) {
			console.error("Error fetching project:", error);
			const errorMessage = error.response?.data?.message || error.message || "Failed to load project";
			toast.error(errorMessage);
			setTimeout(() => {
				navigate("/department-director/projects");
			}, 2000);
		} finally {
			setIsLoading(false);
		}
	};

	const handleTabChange = (value: string) => {
		setActiveTab(value);
		setSearchParams({ tab: value });
	};

	const handleUpdate = async () => {
		if (!project || !id) return;

		setIsUpdating(true);
		try {
			const idToUse = project.dbId || project.id || id;
			const updateData: any = { ...updateForm };
			
			// Remove fields that shouldn't be updated
			delete updateData.id;
			delete updateData.dbId;
			delete updateData.createdAt;
			delete updateData.updatedAt;

			await projectService.updateProject(idToUse, updateData);
			
			toast.success("Project updated successfully");
			await fetchProject(); // Refresh data
			setActiveTab("view");
			setSearchParams({ tab: "view" });
		} catch (error: any) {
			console.error("Error updating project:", error);
			toast.error(error.message || "Failed to update project");
		} finally {
			setIsUpdating(false);
		}
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-muted-foreground">Loading project details...</div>
			</div>
		);
	}

	if (!project) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-muted-foreground">Project not found</div>
			</div>
		);
	}

	return (
		<div className="container mx-auto py-6 space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-4">
					<Button
						variant="ghost"
						size="sm"
						onClick={() => navigate("/department-director/projects")}
					>
						<Icon icon="solar:arrow-left-bold-duotone" className="h-4 w-4 mr-2" />
						Back to Projects
					</Button>
					<div>
						<h1 className="text-2xl font-bold">{project.name || "Project Details"}</h1>
						<p className="text-sm text-muted-foreground">{project.id}</p>
					</div>
				</div>
			</div>

			{/* Tabs */}
			<Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
				<TabsList className="grid w-full max-w-md grid-cols-2">
					<TabsTrigger value="view">View</TabsTrigger>
					<TabsTrigger value="edit">Edit</TabsTrigger>
				</TabsList>

				{/* View Tab */}
				<TabsContent value="view" className="mt-6">
					<Card>
						<CardHeader>
							<CardTitle>Project Information</CardTitle>
							<CardDescription>View all details of this project{departmentName ? ` in ${departmentName}` : ''}</CardDescription>
						</CardHeader>
						<CardContent>
							<ScrollArea className="h-[calc(100vh-300px)]">
								<div className="grid gap-6 py-4">
									{/* Basic Information */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">Basic Information</h3>
										<div className="grid grid-cols-3 gap-4">
											<div>
												<Label className="text-sm font-medium">Project Name</Label>
												<p className="text-sm text-muted-foreground font-medium">{project.name || "-"}</p>
											</div>
											<div>
												<Label className="text-sm font-medium">Client</Label>
												<p className="text-sm text-muted-foreground">{project.client || "-"}</p>
											</div>
											<div>
												<Label className="text-sm font-medium">Manager</Label>
												<p className="text-sm text-muted-foreground">{project.manager || "-"}</p>
											</div>
											<div>
												<Label className="text-sm font-medium">Department</Label>
												<p className="text-sm text-muted-foreground">{project.department || "-"}</p>
											</div>
											<div>
												<Label className="text-sm font-medium">Location</Label>
												<p className="text-sm text-muted-foreground">{project.location || "-"}</p>
											</div>
											<div>
												<Label className="text-sm font-medium">Team Size</Label>
												<p className="text-sm text-muted-foreground">{project.teamSize || 0} members</p>
											</div>
										</div>
									</div>

									{/* Status & Priority */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">Status & Priority</h3>
										<div className="grid grid-cols-3 gap-4">
											<div>
												<Label className="text-sm font-medium">Status</Label>
												<div className="mt-1">
													<Badge className={getStatusColor(project.status)}>
														{statusMap[project.status] || project.status}
													</Badge>
												</div>
											</div>
											<div>
												<Label className="text-sm font-medium">Priority</Label>
												<div className="mt-1">
													<Badge className={getPriorityColor(project.priority)}>
														{priorityMap[project.priority] || project.priority}
													</Badge>
												</div>
											</div>
											<div>
												<Label className="text-sm font-medium">Progress</Label>
												<div className="mt-1">
													<div className="space-y-1">
														<Progress value={project.progress} className="h-2" />
														<Text variant="body2" className="text-muted-foreground">
															{project.progress}%
														</Text>
													</div>
												</div>
											</div>
										</div>
									</div>

									{/* Dates */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">Project Timeline</h3>
										<div className="grid grid-cols-2 gap-4">
											<div>
												<Label className="text-sm font-medium">Start Date</Label>
												<p className="text-sm text-muted-foreground">{project.startDate || "-"}</p>
											</div>
											<div>
												<Label className="text-sm font-medium">End Date</Label>
												<p className="text-sm text-muted-foreground">{project.endDate || "-"}</p>
											</div>
										</div>
									</div>

									{/* Financial Information */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">Financial Information</h3>
										<div className="grid grid-cols-3 gap-4">
											<div>
												<Label className="text-sm font-medium">Budget</Label>
												<p className="text-sm text-muted-foreground font-medium">{formatCurrency(project.budget || 0)}</p>
											</div>
											<div>
												<Label className="text-sm font-medium">Spent</Label>
												<p className="text-sm text-muted-foreground font-medium">{formatCurrency(project.spent || 0)}</p>
											</div>
											<div>
												<Label className="text-sm font-medium">Remaining</Label>
												<p className="text-sm text-muted-foreground font-medium">
													{formatCurrency((project.budget || 0) - (project.spent || 0))}
												</p>
											</div>
										</div>
									</div>

									{/* Description */}
									{project.description && (
										<div className="space-y-4">
											<h3 className="text-lg font-medium">Description</h3>
											<div>
												<p className="text-sm text-muted-foreground whitespace-pre-wrap">{project.description}</p>
											</div>
										</div>
									)}

									{/* System Information */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">System Information</h3>
										<div className="grid grid-cols-2 gap-4">
											<div>
												<Label className="text-sm font-medium">Created At</Label>
												<p className="text-sm text-muted-foreground">
													{project.createdAt 
														? new Date(project.createdAt).toLocaleString() 
														: "-"}
												</p>
											</div>
											<div>
												<Label className="text-sm font-medium">Updated At</Label>
												<p className="text-sm text-muted-foreground">
													{project.updatedAt 
														? new Date(project.updatedAt).toLocaleString() 
														: "-"}
												</p>
											</div>
										</div>
									</div>
								</div>
							</ScrollArea>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Edit Tab */}
				<TabsContent value="edit" className="mt-6">
					<Card>
						<CardHeader>
							<CardTitle>Edit Project</CardTitle>
							<CardDescription>Modify the project information</CardDescription>
						</CardHeader>
						<CardContent>
							<ScrollArea className="h-[calc(100vh-300px)]">
								<div className="grid gap-6 py-4">
									{/* Basic Information */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">Basic Information</h3>
										<div className="grid grid-cols-2 gap-4">
											<div className="space-y-2">
												<Label htmlFor="edit-name">Project Name <span className="text-destructive">*</span></Label>
												<Input
													id="edit-name"
													value={updateForm.name || ""}
													onChange={(e) => setUpdateForm({ ...updateForm, name: e.target.value })}
												/>
											</div>
											<div className="space-y-2">
												<Label htmlFor="edit-client">Client <span className="text-destructive">*</span></Label>
												<Input
													id="edit-client"
													value={updateForm.client || ""}
													onChange={(e) => setUpdateForm({ ...updateForm, client: e.target.value })}
												/>
											</div>
											<div className="space-y-2">
												<Label htmlFor="edit-manager">Manager <span className="text-destructive">*</span></Label>
												<Input
													id="edit-manager"
													value={updateForm.manager || ""}
													onChange={(e) => setUpdateForm({ ...updateForm, manager: e.target.value })}
												/>
											</div>
											<div className="space-y-2">
												<Label htmlFor="edit-department">Department</Label>
												<Input
													id="edit-department"
													value={updateForm.department || ""}
													disabled
													className="bg-muted"
													title="Department cannot be changed. Projects are assigned to your department."
												/>
												<Text variant="body2" className="text-muted-foreground text-xs">
													Department is locked to your assigned department
												</Text>
											</div>
											<div className="space-y-2">
												<Label htmlFor="edit-location">Location</Label>
												<Input
													id="edit-location"
													value={updateForm.location || ""}
													onChange={(e) => setUpdateForm({ ...updateForm, location: e.target.value || undefined })}
												/>
											</div>
											<div className="space-y-2">
												<Label htmlFor="edit-teamSize">Team Size</Label>
												<Input
													id="edit-teamSize"
													type="number"
													min="1"
													value={updateForm.teamSize || 1}
													onChange={(e) => setUpdateForm({ ...updateForm, teamSize: parseInt(e.target.value) || 1 })}
												/>
											</div>
										</div>
									</div>

									{/* Status & Priority */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">Status & Priority</h3>
										<div className="grid grid-cols-3 gap-4">
											<div className="space-y-2">
												<Label htmlFor="edit-status">Status</Label>
												<Select
													value={updateForm.status || "planning"}
													onValueChange={(value: any) => setUpdateForm({ ...updateForm, status: value })}
												>
													<SelectTrigger id="edit-status">
														<SelectValue />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value="planning">Planning</SelectItem>
														<SelectItem value="ongoing">Ongoing</SelectItem>
														<SelectItem value="near_completion">Near Completion</SelectItem>
														<SelectItem value="completed">Completed</SelectItem>
														<SelectItem value="overdue">Overdue</SelectItem>
														<SelectItem value="on_hold">On Hold</SelectItem>
														<SelectItem value="cancelled">Cancelled</SelectItem>
													</SelectContent>
												</Select>
											</div>
											<div className="space-y-2">
												<Label htmlFor="edit-priority">Priority</Label>
												<Select
													value={updateForm.priority || "medium"}
													onValueChange={(value: any) => setUpdateForm({ ...updateForm, priority: value })}
												>
													<SelectTrigger id="edit-priority">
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
											<div className="space-y-2">
												<Label htmlFor="edit-progress">Progress (%)</Label>
												<Input
													id="edit-progress"
													type="number"
													min="0"
													max="100"
													value={updateForm.progress || 0}
													onChange={(e) => setUpdateForm({ ...updateForm, progress: parseInt(e.target.value) || 0 })}
												/>
											</div>
										</div>
									</div>

									{/* Dates */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">Project Timeline</h3>
										<div className="grid grid-cols-2 gap-4">
											<div className="space-y-2">
												<Label htmlFor="edit-startDate">Start Date <span className="text-destructive">*</span></Label>
												<Input
													id="edit-startDate"
													type="date"
													value={updateForm.startDate || ""}
													onChange={(e) => setUpdateForm({ ...updateForm, startDate: e.target.value })}
												/>
											</div>
											<div className="space-y-2">
												<Label htmlFor="edit-endDate">End Date <span className="text-destructive">*</span></Label>
												<Input
													id="edit-endDate"
													type="date"
													value={updateForm.endDate || ""}
													onChange={(e) => setUpdateForm({ ...updateForm, endDate: e.target.value })}
												/>
											</div>
										</div>
									</div>

									{/* Financial Information */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">Financial Information</h3>
										<div className="grid grid-cols-3 gap-4">
											<div className="space-y-2">
												<Label htmlFor="edit-budget">Budget</Label>
												<Input
													id="edit-budget"
													type="number"
													min="0"
													value={updateForm.budget || 0}
													onChange={(e) => setUpdateForm({ ...updateForm, budget: parseFloat(e.target.value) || 0 })}
												/>
											</div>
											<div className="space-y-2">
												<Label htmlFor="edit-spent">Spent</Label>
												<Input
													id="edit-spent"
													type="number"
													min="0"
													value={updateForm.spent || 0}
													onChange={(e) => setUpdateForm({ ...updateForm, spent: parseFloat(e.target.value) || 0 })}
												/>
											</div>
											<div className="space-y-2">
												<Label>Remaining</Label>
												<Input
													disabled
													value={formatCurrency(((updateForm.budget || 0) - (updateForm.spent || 0)))}
													className="bg-muted"
												/>
											</div>
										</div>
									</div>

									{/* Description */}
									<div className="space-y-4">
										<h3 className="text-lg font-medium">Description</h3>
										<div className="space-y-2">
											<Label htmlFor="edit-description">Description</Label>
											<Textarea
												id="edit-description"
												value={updateForm.description || ""}
												onChange={(e) => setUpdateForm({ ...updateForm, description: e.target.value || undefined })}
												rows={6}
											/>
										</div>
									</div>

									{/* Actions */}
									<div className="flex justify-end gap-4 pt-4 border-t">
										<Button variant="outline" onClick={() => handleTabChange("view")}>
											Cancel
										</Button>
										<Button onClick={handleUpdate} disabled={isUpdating}>
											{isUpdating ? "Saving..." : "Save Changes"}
										</Button>
									</div>
								</div>
							</ScrollArea>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

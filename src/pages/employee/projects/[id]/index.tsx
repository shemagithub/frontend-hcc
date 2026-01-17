import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Label } from "@/ui/label";
import { useNavigate, useParams } from "react-router";
import { Progress } from "@/ui/progress";
import { Separator } from "@/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { toast } from "sonner";
import projectService, { type Project } from "@/api/services/projectService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

export default function EmployeeProjectDetailPage() {
	const navigate = useNavigate();
	const { id } = useParams<{ id: string }>();
	const { formatCurrency } = useCurrencyFormat();
	const [project, setProject] = useState<Project | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		if (id) {
			loadProject();
		}
	}, [id]);

	const loadProject = async () => {
		try {
			setIsLoading(true);
			const response = await projectService.getProjectById(id!);
			if (response.success && response.data) {
				setProject(response.data);
			} else {
				toast.error("Project not found");
				navigate("/employee/projects");
			}
		} catch (error: any) {
			console.error("Error loading project:", error);
			toast.error(error.message || "Failed to load project");
			navigate("/employee/projects");
		} finally {
			setIsLoading(false);
		}
	};

	const getStatusLabel = (status: string) => {
		const statusMap: { [key: string]: string } = {
			planning: "Planning",
			ongoing: "Ongoing",
			near_completion: "Near Completion",
			completed: "Completed",
			overdue: "Overdue",
			on_hold: "On Hold",
			cancelled: "Cancelled"
		};
		return statusMap[status] || status;
	};

	const getStatusVariant = (status: string) => {
		switch (status) {
			case 'completed':
				return 'success';
			case 'ongoing':
				return 'default';
			case 'overdue':
				return 'destructive';
			case 'on_hold':
			case 'cancelled':
				return 'secondary';
			default:
				return 'warning';
		}
	};

	const getPriorityLabel = (priority: string) => {
		const priorityMap: { [key: string]: string } = {
			low: "Low",
			medium: "Medium",
			high: "High",
			critical: "Critical"
		};
		return priorityMap[priority?.toLowerCase()] || priority;
	};

	if (isLoading) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Project Details</h1>
						<Text className="text-gray-600 mt-1">Loading project information...</Text>
					</div>
					<Button variant="outline" onClick={() => navigate("/employee/projects")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Projects
					</Button>
				</div>
				<Card>
					<CardContent className="py-12">
						<div className="text-center">
							<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin mx-auto mb-4" />
							<Text className="text-muted-foreground">Loading project details...</Text>
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (!project) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Project Details</h1>
						<Text className="text-gray-600 mt-1">Project not found</Text>
					</div>
					<Button variant="outline" onClick={() => navigate("/employee/projects")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Projects
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">{project.name || 'Unnamed Project'}</h1>
					<Text className="text-gray-600 mt-1">Project ID: {project.id || project.projectId}</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/employee/projects")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Projects
				</Button>
			</div>

			{/* Project Overview Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Status</CardTitle>
					</CardHeader>
					<CardContent>
						<Badge variant={getStatusVariant(project.status)} className="text-sm">
							{getStatusLabel(project.status)}
						</Badge>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Progress</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{project.progress || 0}%</div>
						<Progress value={project.progress || 0} className="mt-2" />
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Budget</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-sm font-medium">{formatCurrency(project.spent || 0)}</div>
						<Text className="text-xs text-muted-foreground">of {formatCurrency(project.budget || 0)}</Text>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Priority</CardTitle>
					</CardHeader>
					<CardContent>
						<Badge variant={project.priority === 'critical' ? 'destructive' : project.priority === 'high' ? 'warning' : 'secondary'}>
							{getPriorityLabel(project.priority)}
						</Badge>
					</CardContent>
				</Card>
			</div>

			{/* Main Content */}
			<Tabs defaultValue="overview" className="w-full">
				<TabsList>
					<TabsTrigger value="overview">Overview</TabsTrigger>
					<TabsTrigger value="details">Details</TabsTrigger>
					<TabsTrigger value="timeline">Timeline</TabsTrigger>
				</TabsList>

				{/* Overview Tab */}
				<TabsContent value="overview" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Project Overview</CardTitle>
							<CardDescription>Key project information and metrics</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Client</Label>
									<div className="mt-1">
										<Text className="font-medium">{project.client || "Not specified"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Project Manager</Label>
									<div className="mt-1">
										<Text className="font-medium">{project.manager || "Not assigned"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Department</Label>
									<div className="mt-1">
										<Text className="font-medium">{project.department || "Not specified"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Team Size</Label>
									<div className="mt-1">
										<Text className="font-medium">{project.teamSize || 0} members</Text>
									</div>
								</div>
							</div>

							{project.description && (
								<>
									<Separator />
									<div>
										<Label className="text-sm font-medium text-muted-foreground">Description</Label>
										<div className="mt-2 p-4 bg-muted rounded-lg">
											<Text>{project.description}</Text>
										</div>
									</div>
								</>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				{/* Details Tab */}
				<TabsContent value="details" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Project Details</CardTitle>
							<CardDescription>Complete project information</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Project ID</Label>
									<div className="mt-1">
										<Text className="font-medium">{project.id || project.projectId}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Location</Label>
									<div className="mt-1">
										<Text className="font-medium">{project.location || "Not specified"}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Budget</Label>
									<div className="mt-1">
										<Text className="font-medium">{formatCurrency(project.budget || 0)}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Spent</Label>
									<div className="mt-1">
										<Text className="font-medium">{formatCurrency(project.spent || 0)}</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Remaining Budget</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{formatCurrency((project.budget || 0) - (project.spent || 0))}
										</Text>
									</div>
								</div>
								<div>
									<Label className="text-sm font-medium text-muted-foreground">Budget Utilization</Label>
									<div className="mt-1">
										<Text className="font-medium">
											{project.budget ? Math.round(((project.spent || 0) / project.budget) * 100) : 0}%
										</Text>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				{/* Timeline Tab */}
				<TabsContent value="timeline" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Project Timeline</CardTitle>
							<CardDescription>Project dates and timeline</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							<div className="space-y-4">
								<div className="flex items-start gap-4">
									<div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
										<Icon icon="solar:calendar-mark-bold-duotone" className="h-5 w-5 text-blue-600" />
									</div>
									<div className="flex-1">
										<Text className="font-medium">Start Date</Text>
										<Text className="text-sm text-muted-foreground">
											{project.startDate ? new Date(project.startDate).toLocaleDateString('en-US', {
												weekday: 'long',
												year: 'numeric',
												month: 'long',
												day: 'numeric'
											}) : "Not set"}
										</Text>
									</div>
								</div>

								<div className="flex items-start gap-4">
									<div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
										<Icon icon="solar:calendar-bold-duotone" className="h-5 w-5 text-orange-600" />
									</div>
									<div className="flex-1">
										<Text className="font-medium">End Date</Text>
										<Text className="text-sm text-muted-foreground">
											{project.endDate ? new Date(project.endDate).toLocaleDateString('en-US', {
												weekday: 'long',
												year: 'numeric',
												month: 'long',
												day: 'numeric'
											}) : "Not set"}
										</Text>
										{project.endDate && new Date(project.endDate) < new Date() && project.status !== 'completed' && (
											<Badge variant="destructive" className="mt-1">Overdue</Badge>
										)}
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { toast } from "sonner";
import projectService, { type Project } from "@/api/services/projectService";

interface RiskIssue {
	title: string;
	type: "risk" | "issue";
	description: string;
	priority: "low" | "medium" | "high" | "critical";
	status: "open" | "mitigated" | "resolved" | "closed";
	mitigation: string;
	projectId: number | null;
}

export default function AddRiskPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [project, setProject] = useState<Project | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	
	const [formData, setFormData] = useState<RiskIssue>({
		title: "",
		type: "risk",
		description: "",
		priority: "medium",
		status: "open",
		mitigation: "",
		projectId: null,
	});

	useEffect(() => {
		if (id) {
			loadProject();
		}
	}, [id]);

	const loadProject = async () => {
		try {
			setIsLoading(true);
			if (id) {
				const projectResponse = await projectService.getProjectById(id);
				if (projectResponse.success && projectResponse.data) {
					const projectData = projectResponse.data;
					setProject(projectData);
					setFormData(prev => ({
						...prev,
						projectId: projectData.dbId || parseInt(projectData.id || "0"),
					}));
				}
			}
		} catch (error: any) {
			console.error("Error loading project:", error);
			toast.error("Failed to load project");
		} finally {
			setIsLoading(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		
		if (!formData.title || !formData.description) {
			toast.error("Title and description are required");
			return;
		}

		// For now, store in localStorage or show success
		// TODO: Connect to backend API when risk/issue model is created
		try {
			setIsSubmitting(true);
			
			// Store in localStorage as temporary solution
			const risks = JSON.parse(localStorage.getItem(`project_risks_${id}`) || "[]");
			risks.push({
				...formData,
				id: Date.now(),
				createdAt: new Date().toISOString(),
			});
			localStorage.setItem(`project_risks_${id}`, JSON.stringify(risks));
			
			toast.success(`${formData.type === "risk" ? "Risk" : "Issue"} recorded successfully`);
			window.dispatchEvent(new Event('riskCreated'));
			navigate(`/department-director/implementation/${id}?tab=risks`);
		} catch (error: any) {
			console.error("Error recording risk/issue:", error);
			toast.error("Failed to record risk/issue");
		} finally {
			setIsSubmitting(false);
		}
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
			</div>
		);
	}

	return (
		<div className="container mx-auto py-6 space-y-6 max-w-4xl">
			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<div>
							<CardTitle>Add Risk / Issue</CardTitle>
							<CardDescription>
								Record a new risk or issue for {project?.name || "this project"}
							</CardDescription>
						</div>
						<Button
							variant="ghost"
							onClick={() => navigate(`/department-director/implementation/${id}`)}
						>
							<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
							Back
						</Button>
					</div>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-6">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="type">Type *</Label>
								<Select
									value={formData.type}
									onValueChange={(value: any) => setFormData({ ...formData, type: value })}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="risk">Risk</SelectItem>
										<SelectItem value="issue">Issue</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="priority">Priority *</Label>
								<Select
									value={formData.priority}
									onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
								>
									<SelectTrigger>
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

						<div className="space-y-2">
							<Label htmlFor="title">Title *</Label>
							<Input
								id="title"
								value={formData.title}
								onChange={(e) => setFormData({ ...formData, title: e.target.value })}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Description *</Label>
							<Textarea
								id="description"
								value={formData.description}
								onChange={(e) => setFormData({ ...formData, description: e.target.value })}
								rows={4}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="mitigation">Mitigation / Action Plan</Label>
							<Textarea
								id="mitigation"
								value={formData.mitigation}
								onChange={(e) => setFormData({ ...formData, mitigation: e.target.value })}
								rows={4}
								placeholder="Describe how to mitigate this risk or resolve this issue"
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="status">Status *</Label>
							<Select
								value={formData.status}
								onValueChange={(value: any) => setFormData({ ...formData, status: value })}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="open">Open</SelectItem>
									<SelectItem value="mitigated">Mitigated</SelectItem>
									<SelectItem value="resolved">Resolved</SelectItem>
									<SelectItem value="closed">Closed</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className="flex justify-end gap-4 pt-4">
							<Button
								type="button"
								variant="outline"
								onClick={() => navigate(`/department-director/implementation/${id}`)}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? (
									<>
										<Icon icon="solar:loading-circle-bold-duotone" size={16} className="mr-2 animate-spin" />
										Recording...
									</>
								) : (
									<>
										<Icon icon="solar:check-circle-bold-duotone" size={16} className="mr-2" />
										Record {formData.type === "risk" ? "Risk" : "Issue"}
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

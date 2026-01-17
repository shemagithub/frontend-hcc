import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Progress } from "@/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/ui/dialog";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import teamSkillsService from "@/api/services/teamSkillsService";
import staffService from "@/api/services/staffService";
import projectService from "@/api/services/projectService";
import { toast } from "sonner";
import { format } from "date-fns";

export default function ProjectAssignmentsPage() {
	const navigate = useNavigate();
	const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
	const [assignments, setAssignments] = useState<any[]>([]);
	const [employees, setEmployees] = useState<any[]>([]);
	const [projects, setProjects] = useState<any[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [formData, setFormData] = useState({
		employeeId: "",
		projectId: "",
		role: "",
		allocationPercentage: "50",
		startDate: new Date().toISOString().split('T')[0],
		endDate: "",
	});

	useEffect(() => {
		loadData();
	}, []);

	const loadData = async () => {
		try {
			setIsLoading(true);
			const [assignmentsRes, employeesRes, projectsRes] = await Promise.all([
				teamSkillsService.getProjectAssignments(),
				staffService.getStaffList({ limit: 1000 }),
				projectService.getProjects({ limit: 1000 })
			]);
			
			setAssignments(assignmentsRes || []);
			if (employeesRes && employeesRes.success) {
				setEmployees(Array.isArray(employeesRes.data) ? employeesRes.data : []);
			}
			if (projectsRes && projectsRes.success) {
				setProjects(Array.isArray(projectsRes.data) ? projectsRes.data : []);
			}
		} catch (error: any) {
			console.error("Error loading data:", error);
			toast.error("Failed to load project assignments");
		} finally {
			setIsLoading(false);
		}
	};

	const handleSubmit = async () => {
		const staffIdNum = Number(formData.employeeId);
		const projectIdNum = Number(formData.projectId);

		if (!formData.employeeId || !formData.projectId || !formData.startDate) {
			toast.error("Please fill in all required fields");
			return;
		}

		if (!Number.isFinite(staffIdNum) || staffIdNum <= 0) {
			toast.error("Selected employee is invalid. Please choose a valid employee.");
			return;
		}

		if (!Number.isFinite(projectIdNum) || projectIdNum <= 0) {
			toast.error("Selected project is invalid. Please choose a valid project.");
			return;
		}

		try {
			setIsSubmitting(true);
			await teamSkillsService.createProjectAssignment({
				staffId: staffIdNum,
				projectId: projectIdNum,
				role: formData.role || undefined,
				allocationPercentage: parseFloat(formData.allocationPercentage),
				startDate: formData.startDate,
				endDate: formData.endDate || undefined,
			});
			toast.success("Project assignment created successfully");
			setIsAssignDialogOpen(false);
			setFormData({
				employeeId: "",
				projectId: "",
				role: "",
				allocationPercentage: "50",
				startDate: new Date().toISOString().split('T')[0],
				endDate: "",
			});
			loadData();
		} catch (error: any) {
			console.error("Error creating assignment:", error);
			toast.error(error.message || "Failed to create project assignment");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Assignments</h1>
					<Text className="text-gray-600 mt-1">
						Manage employee assignments to projects and skill roles
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Button onClick={() => navigate("/team-skills/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
					<Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
						<DialogTrigger asChild>
							<Button>
								<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
								Assign Employee
							</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Assign Employee to Project</DialogTitle>
							</DialogHeader>
							<div className="space-y-4">
								<div>
									<Label>Employee *</Label>
									<Select value={formData.employeeId} onValueChange={(value) => setFormData({ ...formData, employeeId: value })}>
										<SelectTrigger>
											<SelectValue placeholder="Select employee" />
										</SelectTrigger>
										<SelectContent>
											{employees.map((emp) => (
												<SelectItem key={emp.id || emp.dbId} value={String(emp.id || emp.dbId)}>
													{emp.firstName} {emp.lastName}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Label>Project *</Label>
									<Select
										value={formData.projectId}
										onValueChange={(value) => setFormData({ ...formData, projectId: value })}
									>
										<SelectTrigger>
											<SelectValue placeholder="Select project" />
										</SelectTrigger>
										<SelectContent>
											{projects
												.filter((proj) => typeof proj.dbId === "number")
												.map((proj) => (
													<SelectItem
														key={proj.dbId || proj.id}
														value={String(proj.dbId)}
													>
														{proj.name || proj.projectId || proj.id}
													</SelectItem>
												))}
										</SelectContent>
									</Select>
								</div>
								<div>
									<Label>Skill Role</Label>
									<Input 
										placeholder="e.g., Water Systems Designer" 
										value={formData.role}
										onChange={(e) => setFormData({ ...formData, role: e.target.value })}
									/>
								</div>
								<div>
									<Label>Allocation %</Label>
									<Input 
										type="number" 
										placeholder="50" 
										value={formData.allocationPercentage}
										onChange={(e) => setFormData({ ...formData, allocationPercentage: e.target.value })}
									/>
								</div>
								<div>
									<Label>Start Date *</Label>
									<Input 
										type="date" 
										value={formData.startDate}
										onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
									/>
								</div>
								<div>
									<Label>End Date (Optional)</Label>
									<Input 
										type="date" 
										value={formData.endDate}
										onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
									/>
								</div>
								<div className="flex gap-2">
									<Button className="flex-1" onClick={handleSubmit} disabled={isSubmitting}>
										{isSubmitting ? "Assigning..." : "Assign"}
									</Button>
									<Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
										Cancel
									</Button>
								</div>
							</div>
						</DialogContent>
					</Dialog>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Current Assignments ({assignments.length})</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="text-center py-8 text-muted-foreground">Loading assignments...</div>
					) : assignments.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							<Icon icon="solar:folder-with-files-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
							<p>No project assignments found.</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Employee</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Skill Role</TableHead>
									<TableHead>Allocation</TableHead>
									<TableHead>Duration</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{assignments.map((assignment) => (
									<TableRow key={assignment.id || assignment.assignmentId}>
										<TableCell className="font-medium">{assignment.employee || 'Unknown'}</TableCell>
										<TableCell>{assignment.project || 'Unknown Project'}</TableCell>
										<TableCell>
											<Badge variant="secondary">{assignment.skillRole || 'N/A'}</Badge>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={assignment.allocation || 0} className="w-20" />
												<span className="text-sm">{assignment.allocation || 0}%</span>
											</div>
										</TableCell>
										<TableCell>
											{assignment.duration || (assignment.startDate && assignment.endDate 
												? `${format(new Date(assignment.startDate), 'MMM dd, yyyy')} - ${format(new Date(assignment.endDate), 'MMM dd, yyyy')}`
												: assignment.startDate 
												? `From ${format(new Date(assignment.startDate), 'MMM dd, yyyy')}`
												: 'N/A')}
										</TableCell>
										<TableCell>
											<Badge variant={
												assignment.status === 'active' ? 'success' : 
												assignment.status === 'completed' ? 'secondary' : 
												'outline'
											}>
												{assignment.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'N/A'}
											</Badge>
										</TableCell>
										<TableCell>
											<Button variant="ghost" size="sm">Edit</Button>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

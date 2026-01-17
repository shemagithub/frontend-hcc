import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Progress } from "@/ui/progress";
import staffService from "@/api/services/staffService";
import teamSkillsService from "@/api/services/teamSkillsService";
import { toast } from "sonner";

interface Employee {
	id: number;
	firstName: string;
	lastName: string;
	email: string;
	role: string;
	department: string;
	status: string;
	skills?: string[];
	currentProjects?: number;
	experienceYears?: number;
	availability?: number;
}

export default function EmployeeDirectoryPage() {
	const navigate = useNavigate();
	const [employees, setEmployees] = useState<Employee[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [departmentFilter, setDepartmentFilter] = useState("all");
	const [statusFilter, setStatusFilter] = useState("all");

	useEffect(() => {
		loadEmployees();
	}, []);

	const loadEmployees = async () => {
		try {
			setIsLoading(true);
			const response = await teamSkillsService.getTeamOverview();
			if (response.success && response.data) {
				// Transform team member data to employee format
				const employeesData = response.data.map((member: any) => ({
					id: member.id || member.dbId,
					firstName: member.firstName || '',
					lastName: member.lastName || '',
					email: member.email || '',
					role: member.role || '',
					department: member.department || 'N/A',
					status: member.status || 'active',
					skills: member.skills || [],
					currentProjects: member.activeProjects || 0,
					experienceYears: 0, // Can be calculated from skill profiles
					availability: member.availability || 100,
					totalSkills: member.totalSkills || 0,
					totalTasks: member.totalTasks || 0,
					completedTasks: member.completedTasks || 0,
				}));
				setEmployees(employeesData);
			}
		} catch (error: any) {
			console.error("Error loading employees:", error);
			toast.error("Failed to load employees");
			setEmployees([]);
		} finally {
			setIsLoading(false);
		}
	};

	const departments = ["all", ...Array.from(new Set(employees.map(e => e.department).filter(Boolean)))];
	const statuses = ["all", ...Array.from(new Set(employees.map(e => e.status).filter(Boolean)))];

	const filteredEmployees = employees.filter(emp => {
		const matchesSearch = !searchTerm ||
			`${emp.firstName} ${emp.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
			emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
			emp.role.toLowerCase().includes(searchTerm.toLowerCase());
		const matchesDepartment = departmentFilter === "all" || emp.department === departmentFilter;
		const matchesStatus = statusFilter === "all" || emp.status === statusFilter;
		return matchesSearch && matchesDepartment && matchesStatus;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Employee Directory</h1>
					<Text className="text-gray-600 mt-1">
						View and manage employee profiles, skills, and assignments
					</Text>
				</div>
				<Button onClick={() => navigate("/team-skills/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="pt-6">
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<Input
							placeholder="Search employees..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
						<Select value={departmentFilter} onValueChange={setDepartmentFilter}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by department" />
							</SelectTrigger>
							<SelectContent>
								{departments.map((dept) => (
									<SelectItem key={dept} value={dept}>
										{dept === "all" ? "All Departments" : dept}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by status" />
							</SelectTrigger>
							<SelectContent>
								{statuses.map((status) => (
									<SelectItem key={status} value={status}>
										{status === "all" ? "All Statuses" : status.charAt(0).toUpperCase() + status.slice(1)}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Employees Table */}
			<Card>
				<CardHeader>
					<CardTitle>Employees ({filteredEmployees.length})</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="text-center py-8 text-muted-foreground">Loading employees...</div>
					) : filteredEmployees.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							<Icon icon="solar:users-group-rounded-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
							<p>No employees found.</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Employee</TableHead>
									<TableHead>Role</TableHead>
									<TableHead>Department</TableHead>
									<TableHead>Skills</TableHead>
									<TableHead>Projects</TableHead>
									<TableHead>Experience</TableHead>
									<TableHead>Availability</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredEmployees.map((employee) => (
									<TableRow key={employee.id}>
										<TableCell>
											<div className="flex items-center gap-3">
												<Avatar>
													<AvatarFallback>
														{employee.firstName?.[0]}{employee.lastName?.[0]}
													</AvatarFallback>
												</Avatar>
												<div>
													<Text className="font-medium">{employee.firstName} {employee.lastName}</Text>
													<Text className="text-sm text-muted-foreground">{employee.email}</Text>
												</div>
											</div>
										</TableCell>
										<TableCell>{employee.role}</TableCell>
										<TableCell>{employee.department}</TableCell>
										<TableCell>
											<div className="flex flex-wrap gap-1">
												{employee.skills && employee.skills.length > 0 ? (
													employee.skills.slice(0, 3).map((skill: any, idx: number) => (
														<Badge key={idx} variant="secondary" className="text-xs">
															{typeof skill === 'string' ? skill : skill.skillName || 'Unknown'}
														</Badge>
													))
												) : (
													<Text className="text-sm text-muted-foreground">No skills</Text>
												)}
												{employee.skills && employee.skills.length > 3 && (
													<Badge variant="outline" className="text-xs">
														+{employee.skills.length - 3}
													</Badge>
												)}
												{employee.totalSkills !== undefined && (
													<Badge variant="outline" className="text-xs">
														Total: {employee.totalSkills}
													</Badge>
												)}
											</div>
										</TableCell>
										<TableCell>
											<Badge variant={employee.currentProjects && employee.currentProjects > 0 ? "default" : "secondary"}>
												{employee.currentProjects || 0}
											</Badge>
										</TableCell>
										<TableCell>{employee.experienceYears || 0} years</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={employee.availability || 100} className="w-20" />
												<span className="text-sm">{employee.availability || 100}%</span>
											</div>
										</TableCell>
										<TableCell>
											<Badge variant={employee.status === 'active' ? 'success' : 'secondary'}>
												{employee.status}
											</Badge>
										</TableCell>
										<TableCell>
											<div className="flex gap-2">
												<Button
													variant="ghost"
													size="sm"
													onClick={() => navigate(`/team-skills/skill-profiles/${employee.id}`)}
												>
													View Profile
												</Button>
												<Button
													variant="outline"
													size="sm"
													onClick={() => navigate(`/team-skills/employees/${employee.id}`)}
												>
													<Icon icon="solar:user-id-bold-duotone" size={14} className="mr-1" />
													Details
												</Button>
												<Button
													variant="outline"
													size="sm"
													onClick={() => {
														const employeeId = employee.id || employee.dbId;
														if (employeeId) {
															window.open(`/employee/dashboard?staffId=${employeeId}`, '_blank');
														}
													}}
													title="View in Employee Control Panel"
												>
													<Icon icon="solar:external-link-bold-duotone" size={14} />
												</Button>
											</div>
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

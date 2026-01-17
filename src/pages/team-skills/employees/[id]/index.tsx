import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { ExternalLink } from "lucide-react";
import { Text } from "@/ui/typography";
import { useNavigate, useParams } from "react-router";
import { useState, useEffect } from "react";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Progress } from "@/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import teamSkillsService from "@/api/services/teamSkillsService";
import { toast } from "sonner";
import { format } from "date-fns";

export default function EmployeeDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [employeeInfo, setEmployeeInfo] = useState<any>(null);
	const [performance, setPerformance] = useState<any>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [activeTab, setActiveTab] = useState("overview");

	useEffect(() => {
		if (id) {
			loadEmployeeData();
		}
	}, [id]);

	const loadEmployeeData = async () => {
		try {
			setIsLoading(true);
			const staffId = parseInt(id || "0");
			
			const [infoResponse, perfResponse] = await Promise.all([
				teamSkillsService.getEmployeeInfo(staffId),
				teamSkillsService.getEmployeePerformance(staffId)
			]);
			
			setEmployeeInfo(infoResponse);
			setPerformance(perfResponse);
		} catch (error: any) {
			console.error("Error loading employee data:", error);
			toast.error("Failed to load employee information");
		} finally {
			setIsLoading(false);
		}
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-muted-foreground">Loading employee information...</div>
			</div>
		);
	}

	if (!employeeInfo) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-muted-foreground">Employee not found</div>
			</div>
		);
	}

	const employee = employeeInfo.employee;
	const stats = employeeInfo.stats;

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-4">
					<Button
						variant="ghost"
						size="sm"
						onClick={() => navigate("/team-skills/employees")}
					>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Employees
					</Button>
					<Avatar className="h-16 w-16">
						<AvatarFallback className="text-lg">
							{employee.firstName?.[0]}{employee.lastName?.[0]}
						</AvatarFallback>
					</Avatar>
					<div>
						<h1 className="text-3xl font-bold text-gray-900">
							{employee.firstName} {employee.lastName}
						</h1>
						<Text className="text-gray-600 mt-1">
							{employee.role} • {employee.department || 'N/A'} • {employee.email}
						</Text>
					</div>
				</div>
				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => {
							// Open employee control panel in new tab/window if possible
							const employeeId = employee.id || employee.dbId;
							if (employeeId) {
								window.open(`/employee/dashboard?staffId=${employeeId}`, '_blank');
							}
						}}
					>
						<Icon icon="solar:user-id-bold-duotone" size={16} className="mr-2" />
						View Employee Panel
					</Button>
				</div>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Skills</CardTitle>
						<Icon icon="solar:diagram-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{stats?.totalSkills || 0}</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Projects</CardTitle>
						<Icon icon="solar:folder-open-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">{stats?.activeProjects || 0}</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">
							{stats?.completedTasks || 0} / {stats?.totalTasks || 0}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Availability</CardTitle>
						<Icon icon="solar:calendar-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">{Math.round(stats?.averageAvailability || 100)}%</div>
					</CardContent>
				</Card>
			</div>

			<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
				<TabsList className="grid w-full grid-cols-6">
					<TabsTrigger value="overview">Overview</TabsTrigger>
					<TabsTrigger value="skills">Skills</TabsTrigger>
					<TabsTrigger value="projects">Projects</TabsTrigger>
					<TabsTrigger value="tasks">Tasks</TabsTrigger>
					<TabsTrigger value="reports">Work Reports</TabsTrigger>
					<TabsTrigger value="performance">Performance</TabsTrigger>
				</TabsList>

				<TabsContent value="overview" className="mt-4">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Card>
							<CardHeader>
								<CardTitle>Employee Information</CardTitle>
							</CardHeader>
							<CardContent className="space-y-3">
								<div>
									<Text variant="body2" className="text-muted-foreground">Email</Text>
									<Text className="font-medium">{employee.email}</Text>
								</div>
								<div>
									<Text variant="body2" className="text-muted-foreground">Role</Text>
									<Text className="font-medium">{employee.role}</Text>
								</div>
								<div>
									<Text variant="body2" className="text-muted-foreground">Department</Text>
									<Text className="font-medium">{employee.department || 'N/A'}</Text>
								</div>
								<div>
									<Text variant="body2" className="text-muted-foreground">Position</Text>
									<Text className="font-medium">{employee.position || 'N/A'}</Text>
								</div>
								<div>
									<Text variant="body2" className="text-muted-foreground">Status</Text>
									<Badge variant={employee.status === 'active' ? 'default' : 'secondary'}>
										{employee.status}
									</Badge>
								</div>
							</CardContent>
						</Card>

						<Card>
							<CardHeader>
								<CardTitle>Performance Summary</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								{performance && (
									<>
										<div>
											<div className="flex items-center justify-between mb-2">
												<Text className="font-medium">Task Completion Rate</Text>
												<Text className="font-bold">{performance.taskMetrics?.completionRate || 0}%</Text>
											</div>
											<Progress value={performance.taskMetrics?.completionRate || 0} />
										</div>
										<div>
											<div className="flex items-center justify-between mb-2">
												<Text className="font-medium">Deliverable Approval Rate</Text>
												<Text className="font-bold">{performance.deliverableMetrics?.approvalRate || 0}%</Text>
											</div>
											<Progress value={performance.deliverableMetrics?.approvalRate || 0} />
										</div>
										<div>
											<div className="flex items-center justify-between mb-2">
												<Text className="font-medium">Overall Performance Score</Text>
												<Text className="font-bold">{performance.performanceScore || 0}%</Text>
											</div>
											<Progress value={performance.performanceScore || 0} />
										</div>
									</>
								)}
							</CardContent>
						</Card>
					</div>
				</TabsContent>

				<TabsContent value="skills" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Skill Profiles ({employeeInfo.skillProfiles?.length || 0})</CardTitle>
						</CardHeader>
						<CardContent>
							{employeeInfo.skillProfiles && employeeInfo.skillProfiles.length > 0 ? (
								<div className="space-y-3">
									{employeeInfo.skillProfiles.map((profile: any, idx: number) => (
										<div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
											<div>
												<Text className="font-medium">{profile.skillName}</Text>
												<Text className="text-sm text-muted-foreground">{profile.skillCategory || 'N/A'}</Text>
											</div>
											<div className="flex items-center gap-3">
												<Badge variant={
													profile.level >= 4 ? 'default' :
													profile.level >= 3 ? 'secondary' : 'outline'
												}>
													Level {profile.level} {profile.levelLabel ? `(${profile.levelLabel})` : ''}
												</Badge>
												<Text className="text-sm text-muted-foreground">
													{profile.yearsExperience} years
												</Text>
											</div>
										</div>
									))}
								</div>
							) : (
								<Text className="text-muted-foreground">No skill profiles found</Text>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="projects" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Project Assignments ({employeeInfo.projectAssignments?.length || 0})</CardTitle>
						</CardHeader>
						<CardContent>
							{employeeInfo.projectAssignments && employeeInfo.projectAssignments.length > 0 ? (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Project</TableHead>
											<TableHead>Role</TableHead>
											<TableHead>Allocation</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Period</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{employeeInfo.projectAssignments.map((assignment: any) => (
											<TableRow key={assignment.id || assignment.dbId}>
												<TableCell className="font-medium">
													{assignment.projectName || assignment.projectCode || 'N/A'}
												</TableCell>
												<TableCell>{assignment.role || 'N/A'}</TableCell>
												<TableCell>{assignment.allocationPercentage || 0}%</TableCell>
												<TableCell>
													<Badge variant={
														assignment.status === 'active' ? 'default' :
														assignment.status === 'completed' ? 'secondary' : 'outline'
													}>
														{assignment.status}
													</Badge>
												</TableCell>
												<TableCell>
													{assignment.startDate && format(new Date(assignment.startDate), 'MMM dd, yyyy')}
													{assignment.endDate && ` - ${format(new Date(assignment.endDate), 'MMM dd, yyyy')}`}
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							) : (
								<Text className="text-muted-foreground">No project assignments found</Text>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="tasks" className="mt-4">
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle>Tasks ({employeeInfo.tasks?.length || 0})</CardTitle>
								<Button
									variant="outline"
									size="sm"
									onClick={() => {
										const employeeId = employee.id || employee.dbId;
										if (employeeId) {
											window.open(`/employee/tasks?staffId=${employeeId}`, '_blank');
										}
									}}
								>
									<ExternalLink className="mr-1 h-3.5 w-3.5" />
									View All in Employee Panel
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							{employeeInfo.tasks && employeeInfo.tasks.length > 0 ? (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Task</TableHead>
											<TableHead>Project</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Priority</TableHead>
											<TableHead>Progress</TableHead>
											<TableHead>Due Date</TableHead>
											<TableHead>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{employeeInfo.tasks.slice(0, 20).map((task: any) => (
											<TableRow key={task.id || task.dbId}>
												<TableCell className="font-medium">{task.title}</TableCell>
												<TableCell>{task.projectName || 'N/A'}</TableCell>
												<TableCell>
													<Badge variant={
														task.status === 'completed' ? 'default' :
														task.status === 'overdue' ? 'destructive' : 'secondary'
													}>
														{task.status}
													</Badge>
												</TableCell>
												<TableCell>
													<Badge variant={
														task.priority === 'urgent' ? 'destructive' :
														task.priority === 'high' ? 'secondary' : 'outline'
													}>
														{task.priority}
													</Badge>
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														<Progress value={task.progress || 0} className="w-20 h-2" />
														<span>{task.progress || 0}%</span>
													</div>
												</TableCell>
												<TableCell>
													{task.dueDate && format(new Date(task.dueDate), 'MMM dd, yyyy')}
												</TableCell>
												<TableCell>
													<Button
														variant="ghost"
														size="sm"
														onClick={() => {
															const taskId = task.dbId || task.id;
															if (taskId) {
																window.open(`/employee/tasks/${taskId}`, '_blank');
															}
														}}
													>
														<ExternalLink className="h-3.5 w-3.5" />
													</Button>
								<div className="text-center py-8">
									<Text className="text-muted-foreground mb-4">No tasks found</Text>
									<Button
										variant="outline"
										onClick={() => {
											const employeeId = employee.id || employee.dbId;
											if (employeeId) {
												window.open(`/employee/tasks?staffId=${employeeId}`, '_blank');
											}
										}}
									>
										<ExternalLink className="mr-2 h-3.5 w-3.5" />
										View in Employee Panel
									</Button>
								</div>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							) : (
								<div className="text-center py-8">
									<Text className="text-muted-foreground mb-4">No tasks found</Text>
									<Button
										variant="outline"
										onClick={() => {
											const employeeId = employee.id || employee.dbId;
											if (employeeId) {
												window.open(`/employee/tasks?staffId=${employeeId}`, '_blank');
											}
										}}
									>
										<Icon icon="solar:external-link-bold-duotone" size={14} className="mr-2" />
										View in Employee Panel
									</Button>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="reports" className="mt-4">
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle>Work Reports ({employeeInfo.workReports?.length || 0})</CardTitle>
								<Button
									variant="outline"
									size="sm"
									onClick={() => {
										const employeeId = employee.id || employee.dbId;
										if (employeeId) {
											window.open(`/employee/work-reports?staffId=${employeeId}`, '_blank');
										}
									}}
								>
									<ExternalLink className="mr-1 h-3.5 w-3.5" />
									View All in Employee Panel
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							{employeeInfo.workReports && employeeInfo.workReports.length > 0 ? (
								<div className="space-y-3">
									{employeeInfo.workReports.slice(0, 10).map((report: any) => (
										<div key={report.id || report.dbId} className="p-3 border rounded-lg hover:bg-gray-50">
											<div className="flex items-center justify-between mb-2">
												<div>
													<Text className="font-medium">{report.reportId || report.id}</Text>
													<Text className="text-sm text-muted-foreground">
														{report.reportType?.replace(/\b\w/g, l => l.toUpperCase())} • {report.reportDate && format(new Date(report.reportDate), 'MMM dd, yyyy')}
													</Text>
												</div>
												<div className="flex items-center gap-2">
													<Badge variant={
														report.status === 'approved' ? 'default' :
														report.status === 'reviewed' ? 'secondary' : 'outline'
													}>
														{report.status}
													</Badge>
													<Button
														variant="ghost"
														size="sm"
														onClick={() => {
															const reportId = report.dbId || report.id || report.reportId;
															if (reportId) {
																window.open(`/employee/work-reports/${reportId}`, '_blank');
															}
														}}
													>
														<ExternalLink className="h-3.5 w-3.5" />
													</Button>
												</div>
											</div>
											<Text className="text-sm text-muted-foreground line-clamp-2">
												{report.progressSummary}
											</Text>
										</div>
									))}
								</div>
							) : (
								<div className="text-center py-8">
									<Text className="text-muted-foreground mb-4">No work reports found</Text>
									<Button
										variant="outline"
										onClick={() => {
											const employeeId = employee.id || employee.dbId;
											if (employeeId) {
												window.open(`/employee/work-reports?staffId=${employeeId}`, '_blank');
											}
										}}
									>
										<ExternalLink className="mr-2 h-3.5 w-3.5" />
										View in Employee Panel
									</Button>
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="performance" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Performance History</CardTitle>
						</CardHeader>
						<CardContent>
							{performance && performance.performanceHistory && performance.performanceHistory.length > 0 ? (
								<div className="space-y-3">
									{performance.performanceHistory.map((perf: any, idx: number) => (
										<div key={idx} className="p-3 border rounded-lg">
											<div className="flex items-center justify-between mb-2">
												<Text className="font-medium">
													{perf.reviewPeriodStart && perf.reviewPeriodEnd && 
														`${format(new Date(perf.reviewPeriodStart), 'MMM dd')} - ${format(new Date(perf.reviewPeriodEnd), 'MMM dd, yyyy')}`
													}
												</Text>
												<Badge variant="default">
													Score: {perf.performanceScore || perf.overallRating || 0}
												</Badge>
											</div>
											{perf.feedback && (
												<Text className="text-sm text-muted-foreground">
													{perf.feedback}
												</Text>
											)}
										</div>
									))}
								</div>
							) : (
								<Text className="text-muted-foreground">No performance records found</Text>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

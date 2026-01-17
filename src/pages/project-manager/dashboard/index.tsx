import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useStaffInfo } from "@/store/staffStore";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Progress } from "@/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { ScrollArea } from "@/ui/scroll-area";
import {
	CostDonutChart,
	ComparisonBarChart,
	UsageAreaChart,
	HorizontalBarChart,
	GaugeChart,
	ProgressBarsChart,
} from "@/components/dashboard-charts";

// Mock data
const mockProjects = [
	{ id: 1, name: "WASAC Water Supply Expansion", client: "WASAC", phase: "Design", completion: 65, status: "On Track", risk: "Low", progress: 65 },
	{ id: 2, name: "RWB Infrastructure Assessment", client: "RWB", phase: "ESIA", completion: 45, status: "Delayed", risk: "Medium", progress: 45 },
	{ id: 3, name: "REMA Environmental Impact Study", client: "REMA", phase: "Feasibility", completion: 80, status: "On Track", risk: "Low", progress: 80 },
];

const mockTasks = [
	{ id: 1, title: "Complete Design Report", project: "WASAC Water Supply", assignee: "Dr. Sarah Johnson", dueDate: "2024-02-20", status: "In Progress", priority: "High" },
	{ id: 2, title: "ESIA Documentation Review", project: "RWB Infrastructure", assignee: "Dr. Emily Davis", dueDate: "2024-02-18", status: "Overdue", priority: "Urgent" },
	{ id: 3, title: "Feasibility Study Finalization", project: "REMA Impact Study", assignee: "Eng. Michael Brown", dueDate: "2024-02-25", status: "Pending", priority: "Medium" },
];

const mockDeliverables = [
	{ id: 1, project: "WASAC Water Supply", type: "Design Report", status: "Pending Review", date: "2024-02-14", priority: "High" },
	{ id: 2, project: "RWB Infrastructure", type: "ESIA Document", status: "Under Review", date: "2024-02-12", priority: "Urgent" },
	{ id: 3, project: "REMA Impact Study", type: "Feasibility Report", status: "Approved", date: "2024-02-10", priority: "Medium" },
];

const mockRisks = [
	{ id: 1, project: "RWB Infrastructure", risk: "Timeline delay due to client feedback", severity: "High", status: "Active", mitigation: "In Progress" },
	{ id: 2, project: "WASAC Water Supply", risk: "Resource availability constraint", severity: "Medium", status: "Mitigated", mitigation: "Completed" },
];

const mockAlerts = [
	{ id: 1, type: "urgent", message: "ESIA Documentation Review overdue - RWB Infrastructure", time: "2h ago" },
	{ id: 2, type: "warning", message: "Design Report pending review - WASAC Water Supply", time: "5h ago" },
	{ id: 3, type: "info", message: "New deliverable submitted for REMA project", time: "1d ago" },
];

export default function ProjectManagerDashboard() {
	const staff = useStaffInfo();
	const { departmentId, departmentName, departmentCode, hasDepartment } = useCurrentUserDepartment();
	const navigate = useNavigate();
	const [staffInfo, setStaffInfo] = useState<any>(staff);

	useEffect(() => {
		if (!staff || Object.keys(staff).length === 0) {
			const storedStaffInfo = localStorage.getItem('staffInfo');
			if (storedStaffInfo) {
				try {
					const parsed = JSON.parse(storedStaffInfo);
					setStaffInfo(parsed);
				} catch (e) {
					console.error('Error parsing staff info:', e);
				}
			}
		} else {
			setStaffInfo(staff);
		}
	}, [staff]);

	// Calculate KPIs
	const totalProjects = mockProjects.length;
	const activeProjects = mockProjects.filter(p => p.status === "On Track").length;
	const delayedProjects = mockProjects.filter(p => p.status === "Delayed").length;
	const pendingApprovals = mockDeliverables.filter(d => d.status === "Pending Review" || d.status === "Under Review").length;
	const overdueTasks = mockTasks.filter(t => t.status === "Overdue").length;
	const activeRisks = mockRisks.filter(r => r.status === "Active").length;

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Manager Dashboard</h1>
					<Text className="text-gray-600 mt-1">
						Welcome back, {staffInfo?.firstName || staff?.firstName || 'Manager'} {staffInfo?.lastName || staff?.lastName || ''} • Project execution overview
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Badge variant="secondary" className="bg-blue-100 text-blue-800">
						<Icon icon="solar:user-id-bold-duotone" size={16} className="mr-1" />
						{staffInfo?.role || staff?.role || "Project Manager"}
					</Badge>
					{hasDepartment && departmentName && (
						<Badge variant="outline" className="bg-blue-50 text-blue-800">
							<Icon icon="solar:buildings-bold-duotone" size={16} className="mr-1" />
							{departmentName} {departmentCode ? `(${departmentCode})` : ''}
						</Badge>
					)}
					{!hasDepartment && (
						<Badge variant="outline" className="bg-yellow-50 text-yellow-800">
							<Icon icon="solar:info-circle-bold-duotone" size={16} className="mr-1" />
							No Department Assigned
						</Badge>
					)}
					<Button variant="outline" onClick={() => navigate("/collaboration/messenger")}>
						<Icon icon="solar:chat-round-dots-bold-duotone" size={16} className="mr-2" />
						Messenger
					</Button>
				</div>
			</div>

			{/* Key KPI Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Projects</CardTitle>
						<Icon icon="solar:folder-open-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{activeProjects}</div>
						<Text variant="body2" className="text-muted-foreground">
							of {totalProjects} total
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Delayed Projects</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{delayedProjects}</div>
						<Text variant="body2" className="text-muted-foreground">
							Requires attention
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
						<Icon icon="solar:document-text-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">{pendingApprovals}</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting review
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Overdue Tasks</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{overdueTasks}</div>
						<Text variant="body2" className="text-muted-foreground">
							Needs action
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Risks</CardTitle>
						<Icon icon="solar:shield-warning-bold-duotone" size={20} className="text-yellow-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">{activeRisks}</div>
						<Text variant="body2" className="text-muted-foreground">
							Monitor closely
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Key Alerts</CardTitle>
						<Icon icon="solar:bell-bing-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">{mockAlerts.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							Notifications
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Charts Section */}
			<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
				{/* Project Status Breakdown */}
				<CostDonutChart
					title="Project Status Breakdown"
					total={totalProjects}
					data={[
						{
							label: "On Track",
							value: activeProjects,
							color: "#10b981",
						},
						{
							label: "Delayed",
							value: delayedProjects,
							color: "#ef4444",
						},
					]}
					currency=""
				/>

				{/* Task Status Comparison */}
				<ComparisonBarChart
					title="Task Status"
					period1={{ label: "Completed", value: mockTasks.filter(t => t.status !== "Overdue" && t.status !== "Pending").length }}
					period2={{ label: "Overdue", value: overdueTasks }}
					currency=""
					showPercentage={false}
				/>

				{/* Project Phase Distribution */}
				<HorizontalBarChart
					title="Projects by Phase"
					data={[
						{ label: "Design", value: mockProjects.filter(p => p.phase === "Design").length },
						{ label: "ESIA", value: mockProjects.filter(p => p.phase === "ESIA").length },
						{ label: "Feasibility", value: mockProjects.filter(p => p.phase === "Feasibility").length },
					]}
					unit="projects"
					showTopNote={true}
					topNoteText="Top phases make up {percentage}% of projects"
					color="#3b82f6"
				/>

				{/* Project Progress Trend */}
				<UsageAreaChart
					title="Project Progress Trend"
					historicalData={[
						{ date: "Week 1", value: 50 },
						{ date: "Week 2", value: 55 },
						{ date: "Week 3", value: 60 },
						{ date: "Week 4", value: 63 },
					]}
					predictedData={[
						{ date: "Week 5", value: 65 },
					]}
					historicalLabel="Actual"
					predictedLabel="Forecast"
					predictedValue={65}
					unit="%"
				/>

				{/* Overall Completion */}
				<GaugeChart
					title="Overall Completion"
					value={Math.round(mockProjects.reduce((sum, p) => sum + p.progress, 0) / mockProjects.length)}
					maxValue={100}
					unit="%"
					color="#3b82f6"
				/>

				{/* Project Progress Overview */}
				<ProgressBarsChart
					title="Project Progress"
					sections={mockProjects.map(project => ({
						label: project.name,
						current: project.progress,
						target: 100,
						unit: "%",
						showTarget: true,
					}))}
				/>
			</div>

			{/* Main Content Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Left Column - Projects & Tasks */}
				<div className="lg:col-span-2 space-y-6">
					{/* Projects Overview */}
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:folder-open-bold-duotone" size={20} />
									Department Projects
								</CardTitle>
								<Button variant="outline" size="sm" onClick={() => navigate("/project-manager/projects")}>
									View All
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{mockProjects.map((project) => (
									<div key={project.id} className="p-4 rounded-lg border">
										<div className="flex items-start justify-between mb-3">
											<div className="flex-1">
												<div className="flex items-center gap-2 mb-1">
													<Text className="font-semibold">{project.name}</Text>
													<Badge variant={project.status === "On Track" ? "default" : "destructive"}>
														{project.status}
													</Badge>
													<Badge variant={project.risk === "High" ? "destructive" : project.risk === "Medium" ? "secondary" : "default"}>
														{project.risk} Risk
													</Badge>
												</div>
												<Text variant="body2" className="text-muted-foreground mb-2">
													Client: {project.client} • Phase: {project.phase}
												</Text>
												<Progress value={project.progress} className="h-2" />
												<Text variant="body2" className="text-muted-foreground mt-1">
													{project.completion}% completed
												</Text>
											</div>
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>

					{/* Task Oversight */}
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:checklist-bold-duotone" size={20} />
									Task Oversight
								</CardTitle>
								<Button variant="outline" size="sm" onClick={() => navigate("/project-manager/tasks")}>
									View All
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Task</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Assignee</TableHead>
										<TableHead>Due Date</TableHead>
										<TableHead>Priority</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{mockTasks.map((task) => (
										<TableRow key={task.id}>
											<TableCell className="font-medium">{task.title}</TableCell>
											<TableCell>{task.project}</TableCell>
											<TableCell>{task.assignee}</TableCell>
											<TableCell>{new Date(task.dueDate).toLocaleDateString()}</TableCell>
											<TableCell>
												<Badge variant={task.priority === "Urgent" ? "destructive" : task.priority === "High" ? "secondary" : "default"}>
													{task.priority}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={task.status === "Overdue" ? "destructive" : task.status === "In Progress" ? "secondary" : "outline"}>
													{task.status}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</CardContent>
					</Card>
				</div>

				{/* Right Column - Deliverables, Risks, Alerts */}
				<div className="space-y-6">
					{/* Deliverables */}
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:document-text-bold-duotone" size={20} />
									Deliverables
								</CardTitle>
								<Button variant="outline" size="sm" onClick={() => navigate("/project-manager/deliverables")}>
									View All
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								{mockDeliverables.map((deliverable) => (
									<div key={deliverable.id} className="p-3 rounded-lg border">
										<div className="flex items-start justify-between mb-1">
											<Text className="font-medium text-sm">{deliverable.type}</Text>
											<Badge variant={deliverable.priority === "Urgent" ? "destructive" : deliverable.priority === "High" ? "secondary" : "default"}>
												{deliverable.priority}
											</Badge>
										</div>
										<Text variant="body2" className="text-muted-foreground">
											{deliverable.project}
										</Text>
										<Text variant="body2" className="text-xs text-muted-foreground mt-1">
											{deliverable.status} • {new Date(deliverable.date).toLocaleDateString()}
										</Text>
									</div>
								))}
							</div>
						</CardContent>
					</Card>

					{/* Risks & Issues */}
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:shield-warning-bold-duotone" size={20} />
									Risks & Issues
								</CardTitle>
								<Button variant="outline" size="sm" onClick={() => navigate("/project-manager/risks")}>
									View All
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								{mockRisks.map((risk) => (
									<div key={risk.id} className={`p-3 rounded-lg border ${risk.severity === "High" ? "border-red-200 bg-red-50" : "border-yellow-200 bg-yellow-50"}`}>
										<div className="flex items-start justify-between mb-1">
											<Text className="font-medium text-sm">{risk.risk}</Text>
											<Badge variant={risk.severity === "High" ? "destructive" : "secondary"}>
												{risk.severity}
											</Badge>
										</div>
										<Text variant="body2" className="text-muted-foreground">
											{risk.project} • {risk.status}
										</Text>
										<Text variant="body2" className="text-xs text-muted-foreground mt-1">
											Mitigation: {risk.mitigation}
										</Text>
									</div>
								))}
							</div>
						</CardContent>
					</Card>

					{/* Alerts & Notifications */}
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle className="flex items-center gap-2">
									<Icon icon="solar:bell-bing-bold-duotone" size={20} />
									Alerts
								</CardTitle>
								<Button variant="ghost" size="sm" onClick={() => navigate("/project-manager/notifications")}>
									View All
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							<ScrollArea className="h-48">
								<div className="space-y-2">
									{mockAlerts.map((alert) => (
										<div 
											key={alert.id}
											className={`p-3 rounded-lg border ${
												alert.type === "urgent" ? "border-red-200 bg-red-50" :
												alert.type === "warning" ? "border-yellow-200 bg-yellow-50" :
												"border-blue-200 bg-blue-50"
											}`}
										>
											<div className="flex items-start gap-2">
												<Icon 
													icon={
														alert.type === "urgent" ? "solar:danger-triangle-bold-duotone" :
														alert.type === "warning" ? "solar:shield-warning-bold-duotone" :
														"solar:info-circle-bold-duotone"
													} 
													size={16} 
													className={
														alert.type === "urgent" ? "text-red-600" :
														alert.type === "warning" ? "text-yellow-600" :
														"text-blue-600"
													}
												/>
												<div className="flex-1">
													<Text className="text-sm">{alert.message}</Text>
													<Text variant="body2" className="text-xs text-muted-foreground mt-1">
														{alert.time}
													</Text>
												</div>
											</div>
										</div>
									))}
								</div>
							</ScrollArea>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}


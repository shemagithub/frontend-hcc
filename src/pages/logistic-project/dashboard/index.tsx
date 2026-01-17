import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useStaffInfo } from "@/store/staffStore";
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

// Mock data - Project implementation focused
const mockAssignedProjects = [
	{ id: 1, name: "WASAC Water Supply", phase: "Supervision", department: "Water Resources", fieldActivities: 3, delayedTasks: 0, status: "On Track" },
	{ id: 2, name: "RWB Infrastructure", phase: "ESIA", department: "Water Resources", fieldActivities: 2, delayedTasks: 1, status: "At Risk" },
	{ id: 3, name: "REMA Impact Study", phase: "Feasibility", department: "Water Resources", fieldActivities: 1, delayedTasks: 0, status: "On Track" },
];

const mockTodayTrips = [
	{ id: 1, project: "WASAC Water Supply", purpose: "Site Visit", driver: "Mike Johnson", vehicle: "Truck-001", status: "Ongoing", location: "Site A", estimatedTime: "2h 15m" },
	{ id: 2, project: "RWB Infrastructure", purpose: "Supervision", driver: "Alex Rodriguez", vehicle: "Van-002", status: "Planned", location: "Office → Site B", estimatedTime: "1h 30m" },
	{ id: 3, project: "REMA Impact Study", purpose: "Data Collection", driver: "Tom Wilson", vehicle: "Truck-003", status: "Completed", location: "Site C → Office", estimatedTime: "2h 45m" },
];

const mockFuelToday = [
	{ id: 1, vehicle: "Truck-001", project: "WASAC Water Supply", amount: 45, balance: 120, status: "Normal" },
	{ id: 2, vehicle: "Van-002", project: "RWB Infrastructure", amount: 32, balance: 88, status: "Normal" },
	{ id: 3, vehicle: "Truck-003", project: "REMA Impact Study", amount: 55, balance: 65, status: "Warning" },
];

const mockFieldTasks = [
	{ id: 1, project: "WASAC Water Supply", task: "Site visit for supervision", priority: "Urgent", status: "Pending", requiredDate: "2024-02-20", location: "Site A" },
	{ id: 2, project: "RWB Infrastructure", task: "Data collection for ESIA", priority: "High", status: "In Progress", requiredDate: "2024-02-22", location: "Site B" },
	{ id: 3, project: "REMA Impact Study", task: "Equipment delivery", priority: "Normal", status: "Completed", requiredDate: "2024-02-18", location: "Site C" },
];

const mockAlerts = [
	{ id: 1, type: "urgent", message: "Urgent transport needed for WASAC project site visit", project: "WASAC Water Supply", time: "2h ago" },
	{ id: 2, type: "warning", message: "Fuel approval pending for Truck-003", project: "REMA Impact Study", time: "5h ago" },
	{ id: 3, type: "info", message: "Vehicle breakdown alert - Van-002", project: "RWB Infrastructure", time: "1d ago" },
];

export default function LogisticProjectDashboard() {
	const staff = useStaffInfo();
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

	const totalProjects = mockAssignedProjects.length;
	const activeProjects = mockAssignedProjects.filter(p => p.status === "On Track").length;
	const delayedTasks = mockAssignedProjects.reduce((sum, p) => sum + p.delayedTasks, 0);
	const todayTrips = mockTodayTrips.length;
	const ongoingTrips = mockTodayTrips.filter(t => t.status === "Ongoing").length;
	const completedTrips = mockTodayTrips.filter(t => t.status === "Completed").length;
	const pendingFuelLogs = 2;
	const urgentAlerts = mockAlerts.filter(a => a.type === "urgent").length;

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Implementation Dashboard</h1>
					<Text className="text-gray-600 mt-1">
						Welcome back, {staffInfo?.firstName || staff?.firstName || 'User'} {staffInfo?.lastName || staff?.lastName || ''} • Field operations support
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Badge variant="secondary" className="bg-green-100 text-green-800">
						<Icon icon="solar:user-id-bold-duotone" size={16} className="mr-1" />
						{staffInfo?.role || staff?.role || "LogisticProject"}
					</Badge>
					<Badge variant="outline" className="bg-green-50 text-green-800">
						<Icon icon="solar:folder-open-bold-duotone" size={16} className="mr-1" />
						Project-Based Access
					</Badge>
					<Button variant="outline" onClick={() => navigate("/collaboration/messenger")}>
						<Icon icon="solar:chat-round-dots-bold-duotone" size={16} className="mr-2" />
						Messenger
					</Button>
				</div>
			</div>

			{/* Key KPI Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Assigned Projects</CardTitle>
						<Icon icon="solar:folder-open-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{totalProjects}</div>
						<Text variant="body2" className="text-muted-foreground">
							{activeProjects} active, {mockAssignedProjects.filter(p => p.status === "At Risk").length} at risk
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Today's Trips</CardTitle>
						<Icon icon="solar:map-point-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">{todayTrips}</div>
						<Text variant="body2" className="text-muted-foreground">
							{ongoingTrips} ongoing, {completedTrips} completed
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Delayed Tasks</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{delayedTasks}</div>
						<Text variant="body2" className="text-muted-foreground">
							Requires attention
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Urgent Alerts</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">{urgentAlerts}</div>
						<Text variant="body2" className="text-muted-foreground">
							High priority
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Charts Section */}
			<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
				{/* Project Status Breakdown */}
				<CostDonutChart
					title="Project Status"
					total={totalProjects}
					data={[
						{
							label: "On Track",
							value: activeProjects,
							color: "#10b981",
						},
						{
							label: "At Risk",
							value: totalProjects - activeProjects,
							color: "#ef4444",
						},
					]}
					currency=""
				/>

				{/* Trip Status Comparison */}
				<ComparisonBarChart
					title="Trip Status"
					period1={{ label: "Completed", value: completedTrips }}
					period2={{ label: "Ongoing", value: ongoingTrips }}
					currency=""
					showPercentage={false}
				/>

				{/* Projects by Phase */}
				<HorizontalBarChart
					title="Projects by Phase"
					data={[
						{ label: "Supervision", value: mockAssignedProjects.filter(p => p.phase === "Supervision").length },
						{ label: "ESIA", value: mockAssignedProjects.filter(p => p.phase === "ESIA").length },
						{ label: "Feasibility", value: mockAssignedProjects.filter(p => p.phase === "Feasibility").length },
					]}
					unit="projects"
					showTopNote={true}
					topNoteText="Top phases make up {percentage}% of projects"
					color="#3b82f6"
				/>

				{/* Field Activities Trend */}
				<UsageAreaChart
					title="Field Activities Trend"
					historicalData={[
						{ date: "Week 1", value: 4 },
						{ date: "Week 2", value: 5 },
						{ date: "Week 3", value: 6 },
						{ date: "Week 4", value: 5 },
					]}
					predictedData={[
						{ date: "Week 5", value: 6 },
					]}
					historicalLabel="Actual"
					predictedLabel="Forecast"
					predictedValue={6}
					unit="activities"
				/>

				{/* Project Completion Rate */}
				<GaugeChart
					title="Project Completion Rate"
					value={(activeProjects / totalProjects) * 100}
					maxValue={100}
					unit="%"
					color="#10b981"
				/>

				{/* Operational Progress */}
				<ProgressBarsChart
					title="Operational Progress"
					sections={[
						{
							label: "Trips Completed",
							current: completedTrips,
							target: todayTrips,
							unit: "trips",
							showTarget: true,
						},
						{
							label: "Field Activities",
							current: mockAssignedProjects.reduce((sum, p) => sum + p.fieldActivities, 0),
							target: 10,
							unit: "activities",
							showTarget: true,
						},
					]}
				/>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Project Implementation Overview */}
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle>Assigned Projects</CardTitle>
							<Button variant="ghost" size="sm" onClick={() => navigate("/logistic-project/projects")}>
								View All
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{mockAssignedProjects.map((project) => (
								<div key={project.id} className="p-4 rounded-lg border">
									<div className="flex items-start justify-between mb-2">
										<div className="flex-1">
											<Text className="font-semibold text-lg">{project.name}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{project.department} • {project.phase}
											</Text>
										</div>
										<Badge variant={project.status === "On Track" ? "default" : "destructive"}>
											{project.status}
										</Badge>
									</div>
									<div className="flex items-center gap-4 mt-2">
										<div>
											<Text variant="body2" className="text-muted-foreground">Field Activities</Text>
											<Text className="font-medium">{project.fieldActivities}</Text>
										</div>
										<div>
											<Text variant="body2" className="text-muted-foreground">Delayed Tasks</Text>
											<Text className="font-medium text-red-600">{project.delayedTasks}</Text>
										</div>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>

				{/* Transport & Trip Status */}
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle>Today's Trips</CardTitle>
							<Button variant="ghost" size="sm" onClick={() => navigate("/logistic-project/trips")}>
								View All
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Project</TableHead>
									<TableHead>Purpose</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{mockTodayTrips.map((trip) => (
									<TableRow key={trip.id}>
										<TableCell className="font-medium">{trip.project}</TableCell>
										<TableCell>{trip.purpose}</TableCell>
										<TableCell>
											<Badge variant={trip.status === "Completed" ? "default" : trip.status === "Ongoing" ? "secondary" : "outline"}>
												{trip.status}
											</Badge>
										</TableCell>
										<TableCell>
											<Button variant="ghost" size="sm">
												<Icon icon="solar:eye-bold-duotone" size={16} />
											</Button>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Fuel Monitoring */}
				<Card>
					<CardHeader>
						<CardTitle>Fuel Monitoring (Today)</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{mockFuelToday.map((fuel) => (
								<div key={fuel.id} className="p-3 rounded-lg border">
									<div className="flex items-center justify-between mb-2">
										<div>
											<Text className="font-medium">{fuel.vehicle}</Text>
											<Text variant="body2" className="text-muted-foreground">{fuel.project}</Text>
										</div>
										<Badge variant={fuel.status === "Warning" ? "destructive" : "default"}>
											{fuel.status}
										</Badge>
									</div>
									<div className="flex items-center justify-between">
										<div>
											<Text variant="body2" className="text-muted-foreground">Issued Today</Text>
											<Text className="font-medium">{fuel.amount}L</Text>
										</div>
										<div>
											<Text variant="body2" className="text-muted-foreground">Balance</Text>
											<Text className="font-medium">{fuel.balance}L</Text>
										</div>
									</div>
								</div>
							))}
							{pendingFuelLogs > 0 && (
								<div className="p-3 rounded-lg bg-yellow-50 border-yellow-200">
									<Text className="text-sm font-medium text-yellow-800">
										{pendingFuelLogs} pending fuel log entries
									</Text>
								</div>
							)}
						</div>
					</CardContent>
				</Card>

				{/* Field Support Tasks */}
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle>Field Support Tasks</CardTitle>
							<Button variant="ghost" size="sm" onClick={() => navigate("/logistic-project/field-tasks")}>
								View All
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{mockFieldTasks.map((task) => (
								<div key={task.id} className="p-3 rounded-lg border">
									<div className="flex items-start justify-between mb-2">
										<div className="flex-1">
											<Text className="font-medium">{task.task}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{task.project} • {task.location}
											</Text>
										</div>
										<Badge variant={task.priority === "Urgent" ? "destructive" : task.priority === "High" ? "secondary" : "default"}>
											{task.priority}
										</Badge>
									</div>
									<div className="flex items-center justify-between mt-2">
										<Badge variant={task.status === "Completed" ? "default" : task.status === "In Progress" ? "secondary" : "outline"}>
											{task.status}
										</Badge>
										<Text variant="body2" className="text-muted-foreground">
											Due: {new Date(task.requiredDate).toLocaleDateString()}
										</Text>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Quick Actions & Alerts */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>Quick Actions</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-2 gap-3">
							<Button onClick={() => navigate("/logistic-project/trips")} className="h-auto py-4 flex-col">
								<Icon icon="solar:add-circle-bold-duotone" size={24} className="mb-2" />
								Create Trip Request
							</Button>
							<Button variant="outline" onClick={() => navigate("/logistic-project/fuel")} className="h-auto py-4 flex-col">
								<Icon icon="solar:fuel-bold-duotone" size={24} className="mb-2" />
								Add Fuel Log
							</Button>
							<Button variant="outline" onClick={() => navigate("/logistic-project/maintenance")} className="h-auto py-4 flex-col">
								<Icon icon="solar:wrench-bold-duotone" size={24} className="mb-2" />
								Report Vehicle Issue
							</Button>
							<Button variant="outline" onClick={() => navigate("/logistic-project/reports")} className="h-auto py-4 flex-col">
								<Icon icon="solar:document-text-bold-duotone" size={24} className="mb-2" />
								Upload Documents
							</Button>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Alerts & Notifications</CardTitle>
					</CardHeader>
					<CardContent>
						<ScrollArea className="h-[200px]">
							<div className="space-y-3">
								{mockAlerts.map((alert) => (
									<div
										key={alert.id}
										className={`p-3 rounded-lg border ${
											alert.type === "urgent" ? "bg-red-50 border-red-200" :
											alert.type === "warning" ? "bg-yellow-50 border-yellow-200" :
											"bg-blue-50 border-blue-200"
										}`}
									>
										<div className="flex items-start gap-2">
											<Icon
												icon={alert.type === "urgent" ? "solar:danger-triangle-bold-duotone" : "solar:info-circle-bold-duotone"}
												size={18}
												className={alert.type === "urgent" ? "text-red-600 mt-0.5" : "text-blue-600 mt-0.5"}
											/>
											<div className="flex-1">
												<Text className="text-sm font-medium">{alert.message}</Text>
												<Text variant="body2" className="text-muted-foreground text-xs mt-1">
													{alert.project} • {alert.time}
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
	);
}


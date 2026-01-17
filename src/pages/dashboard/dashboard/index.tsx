import avatar1 from "@/assets/images/avatars/avatar-1.png";
import avatar2 from "@/assets/images/avatars/avatar-2.png";
import avatar3 from "@/assets/images/avatars/avatar-3.png";
import avatar4 from "@/assets/images/avatars/avatar-4.png";
import avatar5 from "@/assets/images/avatars/avatar-5.png";
import { Chart, useChart } from "@/components/chart";
import { Icon } from "@/components/icon";
import {
	CostDonutChart,
	ComparisonBarChart,
	UsageAreaChart,
	HorizontalBarChart,
	GaugeChart,
	ProgressBarsChart,
} from "@/components/dashboard-charts";
import { Avatar, AvatarImage } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Progress } from "@/ui/progress";
import { Text, Title } from "@/ui/typography";
import { rgbAlpha } from "@/utils/theme";
import { useStaffInfo } from "@/store/staffStore";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import BannerCard from "./banner-card";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import teamActivityService, { type TeamActivity, type OnlineUser } from "@/api/services/teamActivityService";

// KPI Data
const kpiData = [
	{
		icon: "solar:folder-bold-duotone",
		label: "Total Projects",
		value: "24",
		subValue: "8 Ongoing, 12 Completed, 4 Upcoming",
		percent: 12.5,
		color: "#3b82f6",
		chart: [12, 18, 14, 16, 12, 10, 14, 18, 16, 14, 12, 10],
	},
	{
		icon: "solar:check-circle-bold-duotone",
		label: "Tasks Status",
		value: "156",
		subValue: "89 Completed, 45 In-progress, 22 Overdue",
		percent: 8.2,
		color: "#10b981",
		chart: [8, 12, 10, 14, 18, 16, 14, 12, 10, 14, 18, 16],
	},
	{
		icon: "solar:fuel-bold-duotone",
		label: "Fuel Consumed",
		value: "2,450L",
		subValue: "This Month",
		percent: -5.2,
		color: "#f59e42",
		chart: [10, 14, 12, 16, 18, 14, 12, 10, 14, 18, 16, 12],
	},
	{
		icon: "solar:car-bold-duotone",
		label: "Active Vehicles",
		value: "12",
		subValue: "8 In Use, 4 Idle",
		percent: 0,
		color: "#6366f1",
		chart: [16, 14, 12, 10, 14, 18, 16, 12, 10, 14, 18, 16],
	},
	{
		icon: "solar:dollar-bold-duotone",
		label: "Total Expenses",
		value: "$45,230",
		subValue: "This Month",
		percent: 15.3,
		color: "#ef4444",
		chart: [16, 14, 12, 10, 14, 18, 16, 12, 10, 14, 18, 16],
	},
	{
		icon: "solar:chart-square-bold-duotone",
		label: "Budget Utilization",
		value: "78%",
		subValue: "Used vs Planned",
		percent: 0,
		color: "#8b5cf6",
		chart: [12, 18, 14, 16, 12, 10, 14, 18, 16, 14, 12, 10],
	},
];

// Project Progress Data
const projectProgress = [
	{
		name: "Highway Construction Phase 1",
		progress: 75,
		status: "Ongoing",
		deadline: "2024-03-15",
		budget: "$2.5M",
		spent: "$1.9M",
		team: 12,
	},
	{
		name: "Bridge Renovation Project",
		progress: 45,
		status: "Ongoing",
		deadline: "2024-04-20",
		budget: "$1.2M",
		spent: "$540K",
		team: 8,
	},
	{
		name: "Road Maintenance Program",
		progress: 90,
		status: "Near Completion",
		deadline: "2024-02-28",
		budget: "$800K",
		spent: "$720K",
		team: 6,
	},
	{
		name: "New Infrastructure Development",
		progress: 25,
		status: "Planning",
		deadline: "2024-06-30",
		budget: "$5.0M",
		spent: "$125K",
		team: 15,
	},
];

// Tasks & Deadlines Data
const upcomingTasks = [
	{
		title: "Site Inspection - Highway Phase 1",
		project: "Highway Construction",
		dueDate: "2024-02-15",
		priority: "High",
		assignee: "John Smith",
		status: "Pending",
	},
	{
		title: "Fuel Delivery to Site A",
		project: "Bridge Renovation",
		dueDate: "2024-02-18",
		priority: "Medium",
		assignee: "Mike Johnson",
		status: "In Progress",
	},
	{
		title: "Equipment Maintenance Check",
		project: "Road Maintenance",
		dueDate: "2024-02-20",
		priority: "High",
		assignee: "Sarah Wilson",
		status: "Overdue",
	},
	{
		title: "Budget Review Meeting",
		project: "Infrastructure Development",
		dueDate: "2024-02-22",
		priority: "Medium",
		assignee: "David Brown",
		status: "Pending",
	},
];

// Fuel Consumption Data
const fuelConsumption = {
	series: [
		{
			name: "Fuel Used (L)",
			data: [120, 135, 142, 128, 155, 168, 145, 132, 148, 162, 138, 125],
		},
	],
	categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

const recentTrips = [
	{
		vehicle: "Truck-001",
		driver: "John Smith",
		route: "Site A → Warehouse",
		distance: "45 km",
		fuelUsed: "12L",
		date: "2024-02-14",
	},
	{
		vehicle: "Van-002",
		driver: "Mike Johnson",
		route: "Office → Site B",
		distance: "28 km",
		fuelUsed: "8L",
		date: "2024-02-14",
	},
	{
		vehicle: "Truck-003",
		driver: "Sarah Wilson",
		route: "Site C → Depot",
		distance: "62 km",
		fuelUsed: "16L",
		date: "2024-02-13",
	},
];

// Financial Data
const budgetData = {
	series: [
		{ name: "Planned Budget", data: [200, 400, 350, 500, 490, 700, 910, 600, 500, 550, 600, 650] },
		{ name: "Actual Cost", data: [180, 380, 320, 480, 520, 680, 850, 620, 480, 520, 580, 620] },
	],
	categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

const recentExpenses = [
	{ category: "Fuel", amount: "$2,450", project: "Highway Construction", date: "2024-02-14" },
	{ category: "Equipment", amount: "$1,200", project: "Bridge Renovation", date: "2024-02-13" },
	{ category: "Labor", amount: "$3,800", project: "Road Maintenance", date: "2024-02-12" },
	{ category: "Materials", amount: "$1,650", project: "Infrastructure Dev", date: "2024-02-11" },
];

// Notifications Data
const notifications = [
	{
		type: "warning",
		title: "Budget Overrun Alert",
		message: "Highway Construction project is 15% over budget",
		time: "2 hours ago",
	},
	{
		type: "info",
		title: "Fuel Refill Reminder",
		message: "Truck-001 needs fuel refill (15% remaining)",
		time: "4 hours ago",
	},
	{
		type: "error",
		title: "Overdue Task",
		message: "Equipment Maintenance Check is overdue",
		time: "1 day ago",
	},
	{
		type: "success",
		title: "Project Milestone",
		message: "Road Maintenance Program 90% complete",
		time: "2 days ago",
	},
];

// Helper function to format time ago
const formatTimeAgo = (date: string | Date | null | undefined): string => {
	if (!date) return "Unknown time";
	
	const now = new Date();
	const past = new Date(date);
	const diffMs = now.getTime() - past.getTime();
	const diffMins = Math.floor(diffMs / 60000);
	const diffHours = Math.floor(diffMs / 3600000);
	const diffDays = Math.floor(diffMs / 86400000);

	if (diffMins < 1) return "Just now";
	if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? "min" : "mins"} ago`;
	if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? "hour" : "hours"} ago`;
	if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? "day" : "days"} ago`;
	
	// For older dates, show the date
	return past.toLocaleDateString();
};

export default function Dashboard() {
	const staffInfo = useStaffInfo();
	const userRole = staffInfo?.role || "User";
	const { formatCurrency } = useCurrencyFormat();
	const [teamActivities, setTeamActivities] = useState<TeamActivity[]>([]);
	const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
	const [isLoadingActivity, setIsLoadingActivity] = useState(true);

	// Load team activity data
	useEffect(() => {
		loadTeamActivity();
	}, []);

	const loadTeamActivity = async () => {
		try {
			setIsLoadingActivity(true);
			const data = await teamActivityService.getTeamActivity(20);
			setTeamActivities(data.activities);
			setOnlineUsers(data.onlineUsers);
		} catch (error: any) {
			console.error('Error loading team activity:', error);
			toast.error(error.message || 'Failed to load team activity');
		} finally {
			setIsLoadingActivity(false);
		}
	};
	
	// Convert KPI data to use currency formatting
	const kpiDataWithCurrency = kpiData.map(kpi => {
		if (kpi.label === "Total Expenses") {
			return {
				...kpi,
				value: formatCurrency(45230)
			};
		}
		return kpi;
	});

	// Convert project progress to use currency formatting
	const projectProgressWithCurrency = projectProgress.map(project => {
		const budgetNum = parseFloat(project.budget.replace(/[^0-9.]/g, '')) * (project.budget.includes('M') ? 1000000 : project.budget.includes('K') ? 1000 : 1);
		const spentNum = parseFloat(project.spent.replace(/[^0-9.]/g, '')) * (project.spent.includes('M') ? 1000000 : project.spent.includes('K') ? 1000 : 1);
		return {
			...project,
			budget: formatCurrency(budgetNum),
			spent: formatCurrency(spentNum)
		};
	});

	// Convert recent expenses to use currency formatting
	const recentExpensesWithCurrency = recentExpenses.map(expense => {
		const amountNum = parseFloat(expense.amount.replace(/[^0-9.]/g, ''));
		return {
			...expense,
			amount: formatCurrency(amountNum)
		};
	});
	
	const chartOptions = useChart({
		xaxis: { categories: fuelConsumption.categories },
		chart: { toolbar: { show: false } },
		grid: { show: false },
		stroke: { curve: "smooth" },
		dataLabels: { enabled: false },
		yaxis: { show: false },
		legend: { show: false },
	});

	// Create chart options for KPI cards
	const kpiChartOptions = useChart({
		chart: { sparkline: { enabled: true } },
		grid: { show: false },
		yaxis: { show: false },
		tooltip: { enabled: false },
	});

	const budgetChartOptions = useChart({
		xaxis: { categories: budgetData.categories },
		chart: { toolbar: { show: false } },
		grid: { show: false },
		stroke: { curve: "smooth" },
		dataLabels: { enabled: false },
		yaxis: { show: false },
		legend: { show: true, position: "top" },
	});

	return (
		<div className="flex flex-col gap-4 sm:gap-6 w-full">
			{/* User Role Display */}
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-3">
					<Text className="text-muted-foreground">
						Logged in as: <span className="font-semibold text-foreground">{staffInfo?.firstName || ""} {staffInfo?.lastName || ""}</span>
					</Text>
					<Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
						<Icon icon="solar:user-id-bold-duotone" size={14} className="mr-1" />
						{userRole}
					</Badge>
				</div>
			</div>
			
			<BannerCard />

			{/* Top-Level KPIs */}
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
				{kpiDataWithCurrency.map((kpi) => (
					<Card key={kpi.label} className="flex flex-col justify-between h-full">
						<CardContent className="flex flex-col gap-2 p-4">
							<div className="flex items-center gap-2">
								<div className="rounded-lg p-2" style={{ background: rgbAlpha(kpi.color, 0.1) }}>
									<Icon icon={kpi.icon} size={24} color={kpi.color} />
								</div>
								<Text variant="body2" className="font-semibold">
									{kpi.label}
								</Text>
							</div>
							<div className="flex items-center gap-2 mt-2">
								<Title as="h3" className="text-2xl font-bold">
									{kpi.value}
								</Title>
								<span
									className={`text-xs flex items-center gap-1 font-bold ${kpi.percent > 0 ? "text-green-500" : kpi.percent < 0 ? "text-red-500" : ""}`}
								>
									{kpi.percent > 0 ? (
										<Icon icon="mdi:arrow-up" size={16} />
									) : kpi.percent < 0 ? (
										<Icon icon="mdi:arrow-down" size={16} />
									) : null}
									{kpi.percent !== 0 ? `${Math.abs(kpi.percent)}%` : ""}
								</span>
							</div>
							<Text variant="body2" className="text-muted-foreground text-xs">
								{kpi.subValue}
							</Text>
							<div className="w-full h-8 mt-2">
								<Chart
									type="bar"
									height={32}
									options={{
										...kpiChartOptions,
										colors: [kpi.color],
									}}
									series={[{ data: kpi.chart }]}
								/>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{/* Charts Section */}
			<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
				{/* Project Budget Breakdown */}
				<CostDonutChart
					title="Project Budget Breakdown"
					total={24000000}
					data={[
						{
							label: "Ongoing Projects",
							value: 15000000,
							color: "#3b82f6",
						},
						{
							label: "Completed Projects",
							value: 9000000,
							color: "#10b981",
						},
					]}
					currency="$"
				/>

				{/* Monthly Comparison */}
				<ComparisonBarChart
					title="Monthly Performance"
					period1={{ label: "Last Month", value: 18000000 }}
					period2={{ label: "This Month", value: 24000000 }}
					currency="$"
				/>

				{/* Task Status Distribution */}
				<HorizontalBarChart
					title="Task Status"
					data={[
						{ label: "Completed", value: 89 },
						{ label: "In Progress", value: 45 },
						{ label: "Overdue", value: 22 },
					]}
					unit="tasks"
					showTopNote={true}
					topNoteText="Top 2 statuses make up {percentage}% of tasks"
					color="#8b5cf6"
				/>

				{/* Project Progress Trend */}
				<UsageAreaChart
					title="Project Progress Trend"
					historicalData={[
						{ date: "Jan", value: 65 },
						{ date: "Feb", value: 70 },
						{ date: "Mar", value: 75 },
						{ date: "Apr", value: 78 },
					]}
					predictedData={[
						{ date: "May", value: 82 },
						{ date: "Jun", value: 85 },
					]}
					historicalLabel="Actual"
					predictedLabel="Forecast"
					predictedValue={85}
					unit="%"
				/>

				{/* Overall Progress */}
				<GaugeChart
					title="Overall Progress"
					value={78}
					maxValue={100}
					unit="%"
					color="#3b82f6"
				/>

				{/* Resource Utilization */}
				<ProgressBarsChart
					title="Resource Utilization"
					sections={[
						{
							label: "Budget Utilization",
							current: 18000000,
							target: 24000000,
							unit: "$",
							showTarget: true,
						},
						{
							label: "Team Utilization",
							current: 85,
							target: 100,
							unit: "%",
							showTarget: true,
						},
					]}
				/>
			</div>

			{/* Main Content Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{/* Left Column - Projects & Tasks */}
				<div className="lg:col-span-2 space-y-6">
					{/* Project Progress Overview */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:chart-2-bold-duotone" size={20} />
								Project Progress Overview
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							{projectProgressWithCurrency.map((project) => (
								<div key={project.name} className="space-y-2">
									<div className="flex items-center justify-between">
										<div>
											<Text className="font-semibold">{project.name}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{project.status} • {project.team} team members
											</Text>
										</div>
										<div className="text-right">
											<Text className="font-bold">{project.progress}%</Text>
											<Text variant="body2" className="text-muted-foreground">
												{project.spent} / {project.budget}
											</Text>
										</div>
									</div>
									<Progress value={project.progress} className="h-2" />
									<div className="flex items-center justify-between text-xs text-muted-foreground">
										<span>Deadline: {project.deadline}</span>
										<Button variant="ghost" size="sm">
											<Icon icon="mdi:arrow-right" size={16} />
										</Button>
									</div>
								</div>
							))}
						</CardContent>
					</Card>

					{/* Timeline & Tasks Snapshot */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:calendar-bold-duotone" size={20} />
								Upcoming Tasks & Deadlines
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								{upcomingTasks.map((task) => (
									<div key={task.title} className="flex items-center justify-between p-3 border rounded-lg">
										<div className="flex-1">
											<Text className="font-semibold">{task.title}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{task.project} • {task.assignee}
											</Text>
										</div>
										<div className="flex items-center gap-2">
											<Badge
												variant={
													task.status === "Overdue"
														? "destructive"
														: task.status === "In Progress"
															? "default"
															: "secondary"
												}
											>
												{task.status}
											</Badge>
											<Badge variant={task.priority === "High" ? "destructive" : "outline"}>{task.priority}</Badge>
											<Text variant="body2" className="text-muted-foreground">
												{task.dueDate}
											</Text>
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Right Column - Fuel, Finance, Notifications */}
				<div className="space-y-6">
					{/* Transport & Fuel Monitoring */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:fuel-bold-duotone" size={20} />
								Fuel Consumption
							</CardTitle>
						</CardHeader>
						<CardContent>
							<Chart type="area" height={200} options={chartOptions} series={fuelConsumption.series} />
							<div className="mt-4 space-y-2">
								<Text className="font-semibold">Recent Trips</Text>
								{recentTrips.map((trip) => (
									<div key={trip.vehicle} className="flex items-center justify-between text-sm">
										<div>
											<Text className="font-medium">{trip.vehicle}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{trip.route}
											</Text>
										</div>
										<div className="text-right">
											<Text className="font-medium">{trip.fuelUsed}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{trip.distance}
											</Text>
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>

					{/* Financial Overview */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:dollar-bold-duotone" size={20} />
								Budget vs Actual
							</CardTitle>
						</CardHeader>
						<CardContent>
							<Chart type="line" height={200} options={budgetChartOptions} series={budgetData.series} />
							<div className="mt-4 space-y-2">
								<Text className="font-semibold">Recent Expenses</Text>
								{recentExpensesWithCurrency.map((expense) => (
									<div
										key={`${expense.category}-${expense.project}-${expense.date}`}
										className="flex items-center justify-between text-sm"
									>
										<div>
											<Text className="font-medium">{expense.category}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{expense.project}
											</Text>
										</div>
										<div className="text-right">
											<Text className="font-medium">{expense.amount}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{expense.date}
											</Text>
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>

					{/* Notifications & Alerts */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Icon icon="solar:bell-bing-bold-duotone" size={20} />
								Notifications & Alerts
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								{notifications.map((notification, index) => (
									<div
										key={`${notification.type}-${notification.title}-${index}`}
										className="flex items-start gap-3 p-3 border rounded-lg"
									>
										<div
											className={`w-2 h-2 rounded-full mt-2 ${
												notification.type === "error"
													? "bg-red-500"
													: notification.type === "warning"
														? "bg-yellow-500"
														: notification.type === "success"
															? "bg-green-500"
															: "bg-blue-500"
											}`}
										/>
										<div className="flex-1">
											<Text className="font-semibold">{notification.title}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{notification.message}
											</Text>
											<Text variant="body2" className="text-xs text-muted-foreground mt-1">
												{notification.time}
											</Text>
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</div>
			</div>

			{/* Bottom Row - Team & Reports */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Team & Collaboration Snapshot */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:users-group-rounded-bold-duotone" size={20} />
							Team Activity
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="flex items-center gap-2 mb-4">
								{onlineUsers.length > 0 && (
								<div className="flex -space-x-2">
										{onlineUsers.slice(0, 5).map((user) => (
											<Avatar key={user.id} className="w-8 h-8 border-2 border-background">
												<AvatarImage src={user.avatar || avatar1} alt={user.name} />
										</Avatar>
									))}
								</div>
								)}
								<Text variant="body2" className="text-muted-foreground">
									{onlineUsers.length} team members online
								</Text>
							</div>
							<div className="space-y-2">
								{isLoadingActivity ? (
									<div className="flex items-center justify-center py-4">
										<Icon icon="solar:refresh-bold-duotone" className="h-5 w-5 animate-spin text-muted-foreground" />
										<Text variant="body2" className="text-muted-foreground ml-2">Loading activity...</Text>
									</div>
								) : teamActivities.length === 0 ? (
									<Text variant="body2" className="text-muted-foreground text-center py-4">
										No recent activity
									</Text>
								) : (
									teamActivities.slice(0, 5).map((activity) => {
										// Find user avatar from online users or use default
										const userAvatar = onlineUsers.find(u => u.id === activity.userId)?.avatar || 
											activity.avatar || avatar1;
										
										return (
											<div
												key={activity.id}
										className="flex items-center gap-3 text-sm"
									>
										<Avatar className="w-6 h-6">
													<AvatarImage src={userAvatar} alt={activity.user} />
										</Avatar>
										<div className="flex-1">
											<Text className="font-medium">{activity.user}</Text>
											<Text variant="body2" className="text-muted-foreground">
												{activity.action} - {activity.project}
											</Text>
										</div>
										<Text variant="body2" className="text-muted-foreground text-xs">
													{formatTimeAgo(activity.timestamp)}
										</Text>
									</div>
										);
									})
								)}
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Reports & Downloads */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:download-bold-duotone" size={20} />
							Reports & Downloads
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="grid grid-cols-2 gap-2">
								<Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
									<Icon icon="solar:file-text-bold-duotone" size={24} />
									<span className="text-sm">Project Report</span>
									<span className="text-xs text-muted-foreground">PDF</span>
								</Button>
								<Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
									<Icon icon="solar:chart-square-bold-duotone" size={24} />
									<span className="text-sm">Financial Report</span>
									<span className="text-xs text-muted-foreground">Excel</span>
								</Button>
								<Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
									<Icon icon="solar:fuel-bold-duotone" size={24} />
									<span className="text-sm">Fuel Report</span>
									<span className="text-xs text-muted-foreground">PDF</span>
								</Button>
								<Button variant="outline" className="h-auto p-4 flex flex-col gap-2">
									<Icon icon="solar:calendar-bold-duotone" size={24} />
									<span className="text-sm">Weekly Summary</span>
									<span className="text-xs text-muted-foreground">PDF</span>
								</Button>
							</div>
							<div className="pt-4 border-t">
								<Text className="font-semibold mb-2">Scheduled Reports</Text>
								<div className="space-y-2 text-sm">
									<div className="flex items-center justify-between">
										<Text>Weekly Project Summary</Text>
										<Badge variant="outline">Every Monday</Badge>
									</div>
									<div className="flex items-center justify-between">
										<Text>Monthly Financial Report</Text>
										<Badge variant="outline">1st of month</Badge>
									</div>
									<div className="flex items-center justify-between">
										<Text>Fuel Consumption Report</Text>
										<Badge variant="outline">Every Friday</Badge>
									</div>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { Progress } from "@/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import {
	CostDonutChart,
	ComparisonBarChart,
	UsageAreaChart,
	HorizontalBarChart,
	GaugeChart,
	ProgressBarsChart,
} from "@/components/dashboard-charts";
import { useCurrencyFormat } from "@/hooks/use-currency-format";

interface ProjectSummary {
	id: string;
	title: string;
	status: "planning" | "active" | "on_hold" | "completed";
	progress: number;
	budget: number;
	spent: number;
	startDate: string;
	endDate: string;
	teamSize: number;
	priority: "low" | "medium" | "high" | "critical";
}

interface ProjectMetrics {
	totalProjects: number;
	activeProjects: number;
	completedProjects: number;
	totalBudget: number;
	totalSpent: number;
	averageProgress: number;
	upcomingDeadlines: number;
}

const mockProjects: ProjectSummary[] = [
	{
		id: "PROJ-001",
		title: "Smart City Infrastructure Development",
		status: "active",
		progress: 45,
		budget: 5000000,
		spent: 2250000,
		startDate: "2024-01-15",
		endDate: "2024-12-15",
		teamSize: 12,
		priority: "high",
	},
	{
		id: "PROJ-002",
		title: "Renewable Energy Grid Integration",
		status: "active",
		progress: 75,
		budget: 3200000,
		spent: 2400000,
		startDate: "2024-02-01",
		endDate: "2024-10-01",
		teamSize: 8,
		priority: "critical",
	},
	{
		id: "PROJ-003",
		title: "Digital Healthcare Platform",
		status: "planning",
		progress: 15,
		budget: 1800000,
		spent: 270000,
		startDate: "2024-03-01",
		endDate: "2024-09-01",
		teamSize: 6,
		priority: "medium",
	},
	{
		id: "PROJ-004",
		title: "Transportation Management System",
		status: "active",
		progress: 90,
		budget: 2500000,
		spent: 2250000,
		startDate: "2023-11-01",
		endDate: "2024-05-01",
		teamSize: 10,
		priority: "high",
	},
	{
		id: "PROJ-005",
		title: "Environmental Monitoring System",
		status: "completed",
		progress: 100,
		budget: 950000,
		spent: 950000,
		startDate: "2023-09-01",
		endDate: "2024-02-01",
		teamSize: 4,
		priority: "low",
	},
];

const statusColors = {
	planning: "secondary",
	active: "default",
	on_hold: "warning",
	completed: "success",
} as const;

const priorityColors = {
	low: "secondary",
	medium: "default",
	high: "warning",
	critical: "destructive",
} as const;

export default function ProjectDashboard() {
	const [selectedTab, setSelectedTab] = useState("overview");
	const { formatCurrency, getCurrencySymbol, currency } = useCurrencyFormat();

	const metrics: ProjectMetrics = {
		totalProjects: mockProjects.length,
		activeProjects: mockProjects.filter((p) => p.status === "active").length,
		completedProjects: mockProjects.filter((p) => p.status === "completed").length,
		totalBudget: mockProjects.reduce((sum, p) => sum + p.budget, 0),
		totalSpent: mockProjects.reduce((sum, p) => sum + p.spent, 0),
		averageProgress: Math.round(mockProjects.reduce((sum, p) => sum + p.progress, 0) / mockProjects.length),
		upcomingDeadlines: mockProjects.filter((p) => {
			const endDate = new Date(p.endDate);
			const today = new Date();
			const diffTime = endDate.getTime() - today.getTime();
			const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
			return diffDays <= 30 && p.status !== "completed";
		}).length,
	};

	const getStatusLabel = (status: string) => {
		return status
			.split("_")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const getPriorityLabel = (priority: string) => {
		return priority.charAt(0).toUpperCase() + priority.slice(1);
	};

	const getBudgetUtilization = (spent: number, budget: number) => {
		return Math.round((spent / budget) * 100);
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Project Dashboard</h1>
					<p className="text-muted-foreground">Overview of all project management activities and progress</p>
				</div>
				<Button>
					<Icon icon="solar:add-circle-bold-duotone" className="mr-2 h-4 w-4" />
					New Project
				</Button>
			</div>

			{/* Key Metrics */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Projects</CardTitle>
						<Icon icon="solar:folder-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{metrics.totalProjects}</div>
						<p className="text-xs text-muted-foreground">
							{metrics.activeProjects} active, {metrics.completedProjects} completed
						</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Budget</CardTitle>
						<Icon icon="solar:dollar-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{formatCurrency(metrics.totalBudget)}</div>
						<p className="text-xs text-muted-foreground">{formatCurrency(metrics.totalSpent)} spent</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Progress</CardTitle>
						<Icon icon="solar:chart-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{metrics.averageProgress}%</div>
						<p className="text-xs text-muted-foreground">Across all projects</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Upcoming Deadlines</CardTitle>
						<Icon icon="solar:calendar-bold-duotone" className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{metrics.upcomingDeadlines}</div>
						<p className="text-xs text-muted-foreground">Next 30 days</p>
					</CardContent>
				</Card>
			</div>

			{/* Charts Section */}
			<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
				{/* Budget Breakdown */}
				<CostDonutChart
					title="Budget Breakdown"
					total={metrics.totalBudget}
					data={[
						{
							label: "Spent",
							value: metrics.totalSpent,
							color: "#ef4444",
						},
						{
							label: "Remaining",
							value: metrics.totalBudget - metrics.totalSpent,
							color: "#10b981",
						},
					]}
					currency={getCurrencySymbol()}
				/>

				{/* Project Status Comparison */}
				<ComparisonBarChart
					title="Project Status"
					period1={{ label: "Active", value: metrics.activeProjects * 1000000 }}
					period2={{ label: "Completed", value: metrics.completedProjects * 1000000 }}
					currency={getCurrencySymbol()}
					showPercentage={false}
				/>

				{/* Project Progress by Status */}
				<HorizontalBarChart
					title="Projects by Status"
					data={[
						{ label: "Active", value: metrics.activeProjects },
						{ label: "Completed", value: metrics.completedProjects },
						{ label: "Planning", value: metrics.totalProjects - metrics.activeProjects - metrics.completedProjects },
					]}
					unit="projects"
					showTopNote={true}
					topNoteText="Top 2 statuses make up {percentage}% of all projects"
					color="#3b82f6"
				/>

				{/* Budget Utilization Trend */}
				<UsageAreaChart
					title="Budget Utilization Trend"
					historicalData={[
						{ date: "Week 1", value: metrics.totalSpent * 0.2 },
						{ date: "Week 2", value: metrics.totalSpent * 0.4 },
						{ date: "Week 3", value: metrics.totalSpent * 0.6 },
						{ date: "Week 4", value: metrics.totalSpent * 0.8 },
					]}
					predictedData={[
						{ date: "Week 5", value: metrics.totalSpent },
					]}
					historicalLabel="Actual"
					predictedLabel="Forecast"
					predictedValue={metrics.totalSpent}
					unit={getCurrencySymbol()}
				/>

				{/* Average Progress Gauge */}
				<GaugeChart
					title="Average Progress"
					value={metrics.averageProgress}
					maxValue={100}
					unit="%"
					color="#3b82f6"
				/>

				{/* Project Progress Overview */}
				<ProgressBarsChart
					title="Project Progress"
					sections={[
						{
							label: "Budget Utilization",
							current: metrics.totalSpent,
							target: metrics.totalBudget,
							unit: getCurrencySymbol(),
							showTarget: true,
						},
						{
							label: "Project Completion",
							current: metrics.completedProjects,
							target: metrics.totalProjects,
							unit: "projects",
							showTarget: true,
						},
					]}
				/>
			</div>

			{/* Quick Actions */}
			<Card>
				<CardHeader>
					<CardTitle>Quick Actions</CardTitle>
					<CardDescription>Common project management tasks</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
						<Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
							<Icon icon="solar:target-bold-duotone" className="h-6 w-6" />
							<span>New Opportunity</span>
						</Button>
						<Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
							<Icon icon="solar:document-text-bold-duotone" className="h-6 w-6" />
							<span>Submit EOI</span>
						</Button>
						<Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
							<Icon icon="solar:file-text-bold-duotone" className="h-6 w-6" />
							<span>Create Proposal</span>
						</Button>
						<Button variant="outline" className="h-20 flex flex-col items-center justify-center space-y-2">
							<Icon icon="solar:wallet-money-bold-duotone" className="h-6 w-6" />
							<span>Request Funding</span>
						</Button>
					</div>
				</CardContent>
			</Card>

			{/* Project Overview */}
			<Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
				<TabsList>
					<TabsTrigger value="overview">Project Overview</TabsTrigger>
					<TabsTrigger value="active">Active Projects</TabsTrigger>
					<TabsTrigger value="completed">Completed</TabsTrigger>
					<TabsTrigger value="critical">Critical</TabsTrigger>
				</TabsList>

				<TabsContent value={selectedTab} className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Project Status</CardTitle>
							<CardDescription>Current status of all projects</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{mockProjects
									.filter((project) => {
										if (selectedTab === "active") return project.status === "active";
										if (selectedTab === "completed") return project.status === "completed";
										if (selectedTab === "critical") return project.priority === "critical";
										return true;
									})
									.map((project) => (
										<div key={project.id} className="flex items-center space-x-4 p-4 border rounded-lg">
											<div className="flex-1">
												<div className="flex items-center justify-between mb-2">
													<div>
														<h3 className="font-medium">{project.title}</h3>
														<p className="text-sm text-muted-foreground">{project.id}</p>
													</div>
													<div className="flex items-center space-x-2">
														<Badge variant={statusColors[project.status]}>{getStatusLabel(project.status)}</Badge>
														<Badge variant={priorityColors[project.priority]}>
															{getPriorityLabel(project.priority)}
														</Badge>
													</div>
												</div>
												<div className="space-y-2">
													<div className="flex items-center justify-between text-sm">
														<span>Progress</span>
														<span>{project.progress}%</span>
													</div>
													<Progress value={project.progress} className="w-full" />
												</div>
												<div className="grid grid-cols-2 gap-4 mt-3 text-sm">
													<div>
														<span className="text-muted-foreground">Budget: </span>
														<span className="font-medium">
															{formatCurrency(project.spent)} / {formatCurrency(project.budget)}
														</span>
														<span className="text-muted-foreground ml-1">
															({getBudgetUtilization(project.spent, project.budget)}%)
														</span>
													</div>
													<div>
														<span className="text-muted-foreground">Team: </span>
														<span className="font-medium">{project.teamSize} members</span>
													</div>
												</div>
											</div>
										</div>
									))}
							</div>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

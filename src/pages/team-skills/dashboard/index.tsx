import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { ExternalLink } from "lucide-react";
import { Text } from "@/ui/typography";
import { useStaffInfo } from "@/store/staffStore";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Progress } from "@/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import projectService, { type Project } from "@/api/services/projectService";
import staffService from "@/api/services/staffService";
import teamSkillsService from "@/api/services/teamSkillsService";
import { toast } from "sonner";
import {
	CostDonutChart,
	HorizontalBarChart,
	GaugeChart,
	ProgressBarsChart,
} from "@/components/dashboard-charts";

export default function TeamSkillsDashboard() {
	const staff = useStaffInfo();
	const navigate = useNavigate();
	const [projects, setProjects] = useState<Project[]>([]);
	const [employees, setEmployees] = useState<any[]>([]);
	const [teamStats, setTeamStats] = useState<any>(null);
	const [staffInfo, setStaffInfo] = useState<any>(staff);
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		loadDashboardData();
	}, []);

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

	const loadDashboardData = async () => {
		try {
			setIsLoading(true);
			
			// Load team overview with employee information
			const teamResponse = await teamSkillsService.getTeamOverview();
			if (teamResponse.success && teamResponse.data) {
				setEmployees(teamResponse.data);
				setTeamStats(teamResponse.stats);
			}

			// Load projects assigned to this user
			const params: any = { limit: 100 };
			const response = await projectService.getProjects(params);
			if (response.success && response.data) {
				const projectsData = Array.isArray(response.data) ? response.data : [];
				setProjects(projectsData);
			}
		} catch (error: any) {
			console.error("Error loading dashboard data:", error);
			toast.error("Failed to load dashboard data");
		} finally {
			setIsLoading(false);
		}
	};

	// Calculate KPIs from team stats
	const totalEmployees = teamStats?.totalMembers || employees.length;
	const totalSkills = teamStats?.totalSkills || employees.reduce((sum, emp) => {
		return sum + (emp.totalSkills || 0);
	}, 0);
	const activeProjects = teamStats?.activeProjects || projects.filter(p => p.status === 'ongoing' || p.status === 'planning' || p.status === 'near_completion').length;
	const skillGaps = 0; // Will be loaded from skill gaps API
	const overloadedStaff = teamStats?.overloadedMembers || employees.filter((emp: any) => {
		return (emp.workload || 0) > 3;
	}).length;
	const availableStaff = teamStats?.availableMembers || employees.filter((emp: any) => {
		return (emp.workload || 0) <= 1;
	}).length;

	// Skill Distribution by Category (from employee skills)
	const skillCategories = {
		'Water & Sanitation': employees.filter((e: any) => 
			e.skills?.some((s: any) => s.skillName?.toLowerCase().includes('water'))
		).length,
		'Energy': employees.filter((e: any) => 
			e.skills?.some((s: any) => s.skillName?.toLowerCase().includes('energy'))
		).length,
		'Environment / ESIA': employees.filter((e: any) => 
			e.skills?.some((s: any) => s.skillName?.toLowerCase().includes('esia') || s.skillName?.toLowerCase().includes('environment'))
		).length,
		'Infrastructure': employees.filter((e: any) => 
			e.skills?.some((s: any) => s.skillName?.toLowerCase().includes('infrastructure'))
		).length,
		'GIS / Modelling': employees.filter((e: any) => 
			e.skills?.some((s: any) => s.skillName?.toLowerCase().includes('gis') || s.skillName?.toLowerCase().includes('modelling'))
		).length,
		'Project Management': employees.filter((e: any) => 
			e.role?.toLowerCase().includes('manager') || e.skills?.some((s: any) => s.skillName?.toLowerCase().includes('project management'))
		).length,
	};

	// Skill Levels Distribution
	const skillLevels = {
		'Expert': 5,
		'Senior': 12,
		'Intermediate': 25,
		'Junior': 8,
	};

	// Availability & Utilization
	const averageAvailability = teamStats?.averageAvailability || (employees.length > 0
		? Math.round(employees.reduce((sum: number, emp: any) => sum + (emp.availability || 100), 0) / employees.length)
		: 100);
	const averageUtilization = employees.length > 0
		? Math.round(employees.reduce((sum: number, emp: any) => sum + (emp.activeProjects || 0) * 25, 0) / employees.length)
		: 0;

	// Project-Skill Matching
	const projectSkillMatching = projects.slice(0, 5).map(p => ({
		name: p.name || 'Unnamed Project',
		requiredSkills: 5,
		fulfilledSkills: 3,
		matching: 60,
	}));
	
	// Convert to ProgressBarsChart format
	const projectSkillMatchingSections = projectSkillMatching.map(p => ({
		label: p.name,
		current: p.matching,
		target: 100,
		unit: '%',
		showTarget: true,
	}));

	// Performance Snapshot
	const averagePerformance = 87; // Mock average performance score
	const onTimeDelivery = 92; // Mock on-time delivery rate

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Team Skills Dashboard</h1>
					<Text className="text-gray-600 mt-1">
						Welcome back, {staffInfo?.firstName || staff?.firstName || 'Team Member'} {staffInfo?.lastName || staff?.lastName || ''} • Skills & Capability Management Overview
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Badge variant="secondary" className="bg-purple-100 text-purple-800">
						<Icon icon="solar:user-id-bold-duotone" size={16} className="mr-1" />
						{staffInfo?.role || staff?.role || "Team Skills"}
					</Badge>
					<Button variant="outline" onClick={() => navigate("/team-skills/collaboration/messenger")}>
						<Icon icon="solar:chat-round-dots-bold-duotone" size={16} className="mr-2" />
						Messenger
					</Button>
				</div>
			</div>

			{/* Skills Overview KPIs */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Employees</CardTitle>
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">{totalEmployees}</div>
						<Text variant="body2" className="text-muted-foreground">
							Active staff members
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Skills</CardTitle>
						<Icon icon="solar:diagram-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{totalSkills}</div>
						<Text variant="body2" className="text-muted-foreground">
							Registered skills
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Projects</CardTitle>
						<Icon icon="solar:folder-open-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">{activeProjects}</div>
						<Text variant="body2" className="text-muted-foreground">
							Using skills
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Skill Gaps</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{skillGaps}</div>
						<Text variant="body2" className="text-muted-foreground">
							Critical missing
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Workload Balance</CardTitle>
						<Icon icon="solar:chart-square-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">{overloadedStaff}/{availableStaff}</div>
						<Text variant="body2" className="text-muted-foreground">
							Overloaded/Available
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Skill Distribution & Availability Row */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>Skill Distribution by Category</CardTitle>
					</CardHeader>
					<CardContent>
						<HorizontalBarChart
							data={Object.entries(skillCategories).map(([name, value]) => ({
								label: name,
								value: value as number,
							}))}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Skill Levels Distribution</CardTitle>
					</CardHeader>
					<CardContent>
						<CostDonutChart
							title="Skill Levels Distribution"
							total={Object.values(skillLevels).reduce((sum, val) => sum + (val as number), 0)}
							data={Object.entries(skillLevels).map(([name, value]) => ({
								label: name,
								value: value as number,
								color: name === 'Expert' ? '#10b981' : name === 'Senior' ? '#3b82f6' : name === 'Intermediate' ? '#f59e0b' : '#ef4444',
							}))}
						/>
					</CardContent>
				</Card>
			</div>

			{/* Availability & Utilization */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>Availability & Utilization</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<div className="flex items-center justify-between mb-2">
								<Text className="text-sm font-medium">Average Availability</Text>
								<Text className="text-sm font-bold">{averageAvailability}%</Text>
							</div>
							<Progress value={averageAvailability} />
						</div>
						<div>
							<div className="flex items-center justify-between mb-2">
								<Text className="text-sm font-medium">Average Utilization</Text>
								<Text className="text-sm font-bold">{averageUtilization}%</Text>
							</div>
							<Progress value={averageUtilization} />
						</div>
						<div className="pt-4 border-t">
							<div className="flex items-center justify-between">
								<Text className="text-sm">Overloaded Staff</Text>
								<Badge variant="destructive">{overloadedStaff}</Badge>
							</div>
							<div className="flex items-center justify-between mt-2">
								<Text className="text-sm">Available Staff</Text>
								<Badge variant="success">{availableStaff}</Badge>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Project-Skill Matching</CardTitle>
					</CardHeader>
					<CardContent>
						<ProgressBarsChart
							title="Project-Skill Matching"
							sections={projectSkillMatchingSections}
						/>
					</CardContent>
				</Card>
			</div>

			{/* Performance Snapshot */}
			<Card>
				<CardHeader>
					<CardTitle>Performance Snapshot</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="text-center">
							<GaugeChart value={averagePerformance} />
							<Text className="text-sm font-medium mt-2">Average Performance</Text>
						</div>
						<div className="text-center">
							<GaugeChart value={onTimeDelivery} />
							<Text className="text-sm font-medium mt-2">On-Time Delivery</Text>
						</div>
						<div className="space-y-4">
							<div>
								<Text className="text-sm font-medium mb-2">Project Success Rate</Text>
								<Progress value={92} />
								<Text className="text-xs text-muted-foreground mt-1">92%</Text>
							</div>
							<div>
								<Text className="text-sm font-medium mb-2">Quality Score</Text>
								<Progress value={88} />
								<Text className="text-xs text-muted-foreground mt-1">88%</Text>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Employee Control Panel Integration */}
			<Card className="border-blue-200 bg-blue-50/50">
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:user-id-bold-duotone" size={20} className="text-blue-600" />
							Employee Control Panel Integration
						</CardTitle>
						<Button
							variant="outline"
							size="sm"
							onClick={() => {
								window.open('/employee/dashboard', '_blank');
							}}
						>
							<ExternalLink className="mr-2 h-3.5 w-3.5" />
							Open Employee Panel
						</Button>
					</div>
				</CardHeader>
				<CardContent>
					<Text className="text-sm text-muted-foreground mb-4">
						Access employee work reports, tasks, deliverables, and time tracking from the Employee Control Panel. 
						Team leaders can view and review employee submissions directly.
					</Text>
					<div className="grid grid-cols-1 md:grid-cols-4 gap-3">
						<Button
							variant="outline"
							className="justify-start"
							onClick={() => window.open('/employee/work-reports', '_blank')}
						>
							<Icon icon="solar:document-text-bold-duotone" size={16} className="mr-2" />
							Work Reports
						</Button>
						<Button
							variant="outline"
							className="justify-start"
							onClick={() => window.open('/employee/tasks', '_blank')}
						>
							<Icon icon="solar:checklist-bold-duotone" size={16} className="mr-2" />
							Tasks
						</Button>
						<Button
							variant="outline"
							className="justify-start"
							onClick={() => window.open('/employee/deliverables', '_blank')}
						>
							<Icon icon="solar:file-check-bold-duotone" size={16} className="mr-2" />
							Deliverables
						</Button>
						<Button
							variant="outline"
							className="justify-start"
							onClick={() => window.open('/employee/time-activity', '_blank')}
						>
							<Icon icon="solar:clock-circle-bold-duotone" size={16} className="mr-2" />
							Time & Activity
						</Button>
					</div>
				</CardContent>
			</Card>

			{/* Quick Actions */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate("/team-skills/employees")}>
					<CardContent className="pt-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:users-group-rounded-bold-duotone" size={32} className="text-purple-600" />
							<div>
								<Text className="font-medium">Employee Directory</Text>
								<Text className="text-sm text-muted-foreground">View all employees</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate("/team-skills/skills-matrix")}>
					<CardContent className="pt-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:diagram-bold-duotone" size={32} className="text-blue-600" />
							<div>
								<Text className="font-medium">Skills Matrix</Text>
								<Text className="text-sm text-muted-foreground">View skills overview</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate("/team-skills/skill-gaps")}>
					<CardContent className="pt-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:chart-2-bold-duotone" size={32} className="text-red-600" />
							<div>
								<Text className="font-medium">Skill Gap Analysis</Text>
								<Text className="text-sm text-muted-foreground">Identify gaps</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate("/team-skills/availability")}>
					<CardContent className="pt-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:calendar-bold-duotone" size={32} className="text-green-600" />
							<div>
								<Text className="font-medium">Availability</Text>
								<Text className="text-sm text-muted-foreground">Check workload</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";

// Mock data
const mockWBS = [
	{ id: 1, level: 1, task: "WASAC Water Supply Project", assignee: "Project Manager", duration: "6 months", status: "In Progress", progress: 65 },
	{ id: 2, level: 2, task: "Phase 1: Feasibility Study", assignee: "Dr. Sarah Johnson", duration: "2 months", status: "Completed", progress: 100 },
	{ id: 3, level: 2, task: "Phase 2: Design", assignee: "Eng. David Wilson", duration: "3 months", status: "In Progress", progress: 65 },
	{ id: 4, level: 3, task: "Design Report", assignee: "Eng. David Wilson", duration: "1 month", status: "In Progress", progress: 70 },
	{ id: 5, level: 3, task: "Technical Drawings", assignee: "Eng. Maria Garcia", duration: "2 months", status: "Pending", progress: 0 },
];

const mockMilestones = [
	{ id: 1, name: "Feasibility Study Completion", project: "WASAC Water Supply", targetDate: "2024-01-31", actualDate: "2024-01-28", status: "Completed", phase: "Feasibility" },
	{ id: 2, name: "Design Report Submission", project: "WASAC Water Supply", targetDate: "2024-02-20", actualDate: null, status: "In Progress", phase: "Design" },
	{ id: 3, name: "ESIA Documentation", project: "RWB Infrastructure", targetDate: "2024-02-15", actualDate: null, status: "Delayed", phase: "ESIA" },
	{ id: 4, name: "Client Approval", project: "REMA Impact Study", targetDate: "2024-03-15", actualDate: null, status: "Pending", phase: "Supervision" },
];

export default function PlanningPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/wbs')) return 'wbs';
		if (location.pathname.includes('/milestones')) return 'milestones';
		if (location.pathname.includes('/timelines')) return 'timelines';
		if (location.pathname.includes('/gantt')) return 'gantt';
		return 'wbs';
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Planning</h1>
					<Text className="text-gray-600 mt-1">
						Work Breakdown Structure, Milestones, Timelines, and Gantt Charts
					</Text>
				</div>
				<Button onClick={() => navigate("/project-manager/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Planning Tools</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="wbs">Work Breakdown</TabsTrigger>
							<TabsTrigger value="milestones">Milestones</TabsTrigger>
							<TabsTrigger value="timelines">Timelines</TabsTrigger>
							<TabsTrigger value="gantt">Gantt Chart</TabsTrigger>
						</TabsList>

						<TabsContent value="wbs" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Level</TableHead>
										<TableHead>Task</TableHead>
										<TableHead>Assignee</TableHead>
										<TableHead>Duration</TableHead>
										<TableHead>Progress</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{mockWBS.map((item) => (
										<TableRow key={item.id}>
											<TableCell>
												<div className={`w-${item.level * 4} pl-${item.level * 2}`}>
													{item.level}
												</div>
											</TableCell>
											<TableCell className="font-medium">{item.task}</TableCell>
											<TableCell>{item.assignee}</TableCell>
											<TableCell>{item.duration}</TableCell>
											<TableCell>{item.progress}%</TableCell>
											<TableCell>
												<Badge variant={item.status === "Completed" ? "default" : item.status === "In Progress" ? "secondary" : "outline"}>
													{item.status}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="milestones" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Milestone</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Phase</TableHead>
										<TableHead>Target Date</TableHead>
										<TableHead>Actual Date</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{mockMilestones.map((milestone) => (
										<TableRow key={milestone.id}>
											<TableCell className="font-medium">{milestone.name}</TableCell>
											<TableCell>{milestone.project}</TableCell>
											<TableCell>
												<Badge variant="secondary">{milestone.phase}</Badge>
											</TableCell>
											<TableCell>{new Date(milestone.targetDate).toLocaleDateString()}</TableCell>
											<TableCell>{milestone.actualDate ? new Date(milestone.actualDate).toLocaleDateString() : "-"}</TableCell>
											<TableCell>
												<Badge variant={milestone.status === "Completed" ? "default" : milestone.status === "Delayed" ? "destructive" : milestone.status === "In Progress" ? "secondary" : "outline"}>
													{milestone.status}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="timelines" className="mt-4">
							<div className="space-y-4">
								{mockMilestones.map((milestone) => (
									<Card key={milestone.id}>
										<CardContent className="pt-6">
											<div className="flex items-center justify-between">
												<div>
													<Text className="font-semibold">{milestone.name}</Text>
													<Text variant="body2" className="text-muted-foreground">
														{milestone.project} • {milestone.phase}
													</Text>
												</div>
												<div className="text-right">
													<Text variant="body2" className="text-muted-foreground">Target</Text>
													<Text className="font-medium">{new Date(milestone.targetDate).toLocaleDateString()}</Text>
												</div>
											</div>
										</CardContent>
									</Card>
								))}
							</div>
						</TabsContent>

						<TabsContent value="gantt" className="mt-4">
							<Card>
								<CardContent className="pt-6">
									<div className="h-64 flex items-center justify-center bg-muted/20 rounded-lg">
										<Text className="text-muted-foreground">Gantt Chart View - Interactive timeline visualization</Text>
									</div>
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Progress } from "@/ui/progress";

// Mock data
const costVsProgress = [
	{ project: "WASAC Water Supply", progress: 65, costPercent: 85, variance: 20, status: "Alert", phases: [
		{ phase: "Feasibility", progress: 100, costPercent: 96, variance: -4 },
		{ phase: "Design", progress: 65, costPercent: 85, variance: 20 },
		{ phase: "ESIA", progress: 0, costPercent: 0, variance: 0 },
		{ phase: "Supervision", progress: 0, costPercent: 0, variance: 0 },
	]},
	{ project: "RWB Infrastructure", progress: 45, costPercent: 80, variance: 35, status: "Warning", phases: [
		{ phase: "Feasibility", progress: 100, costPercent: 95, variance: -5 },
		{ phase: "Design", progress: 30, costPercent: 65, variance: 35 },
		{ phase: "ESIA", progress: 45, costPercent: 80, variance: 35 },
		{ phase: "Supervision", progress: 0, costPercent: 0, variance: 0 },
	]},
	{ project: "REMA Impact Study", progress: 80, costPercent: 88, variance: 8, status: "On Track", phases: [
		{ phase: "Feasibility", progress: 100, costPercent: 98, variance: -2 },
		{ phase: "Design", progress: 0, costPercent: 0, variance: 0 },
		{ phase: "ESIA", progress: 0, costPercent: 0, variance: 0 },
		{ phase: "Supervision", progress: 0, costPercent: 0, variance: 0 },
	]},
];

export default function CostVsProgressPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Cost vs Progress</h1>
					<Text className="text-gray-600 mt-1">
						Monitor spending alignment with project progress to prevent overspending
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/finance-project/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<div className="space-y-6">
				{costVsProgress.map((project, index) => (
					<Card key={index}>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle>{project.project}</CardTitle>
								<Badge variant={project.status === "On Track" ? "default" : project.status === "Warning" ? "secondary" : "destructive"}>
									{project.status}
								</Badge>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text variant="body2" className="text-muted-foreground mb-2">Progress</Text>
										<Progress value={project.progress} className="h-3" />
										<Text className="font-medium mt-1">{project.progress}%</Text>
									</div>
									<div>
										<Text variant="body2" className="text-muted-foreground mb-2">Cost Spent</Text>
										<Progress value={project.costPercent} className="h-3" />
										<Text className="font-medium mt-1">{project.costPercent}%</Text>
									</div>
								</div>
								<div className="p-3 rounded-lg bg-yellow-50 border-yellow-200">
									<Text className="text-sm font-medium text-yellow-800">
										Variance: {project.variance}% - {project.variance > 15 ? "Spending exceeds progress significantly" : "Spending slightly ahead of progress"}
									</Text>
								</div>
								<div className="space-y-2">
									<Text className="font-medium">By Phase:</Text>
									{project.phases.map((phase, phaseIndex) => (
										phase.progress > 0 && (
											<div key={phaseIndex} className="p-3 rounded-lg border">
												<div className="flex items-center justify-between mb-2">
													<Text className="font-medium">{phase.phase}</Text>
													<Badge variant={phase.variance > 15 ? "destructive" : phase.variance < -5 ? "default" : "secondary"}>
														{phase.variance > 0 ? "+" : ""}{phase.variance}%
													</Badge>
												</div>
												<div className="grid grid-cols-2 gap-4">
													<div>
														<Text variant="body2" className="text-muted-foreground">Progress: {phase.progress}%</Text>
													</div>
													<div>
														<Text variant="body2" className="text-muted-foreground">Cost: {phase.costPercent}%</Text>
													</div>
												</div>
											</div>
										)
									))}
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>
		</div>
	);
}


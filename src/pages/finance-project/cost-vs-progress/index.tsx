import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Progress } from "@/ui/progress";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import financeProjectService, { type CostVsProgressData } from "@/api/services/financeProjectService";

export default function CostVsProgressPage() {
	const navigate = useNavigate();
	const [costVsProgress, setCostVsProgress] = useState<CostVsProgressData[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		loadCostVsProgress();
	}, []);

	const loadCostVsProgress = async () => {
		try {
			setLoading(true);
			const data = await financeProjectService.getCostVsProgress();
			setCostVsProgress(data);
		} catch (error: any) {
			console.error('Error loading cost vs progress:', error);
			toast.error(error.message || 'Failed to load cost vs progress data');
		} finally {
			setLoading(false);
		}
	};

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
				{loading ? (
					<div className="flex items-center justify-center h-64">
						<Text>Loading cost vs progress data...</Text>
					</div>
				) : costVsProgress.length === 0 ? (
					<div className="flex items-center justify-center h-64">
						<Text className="text-muted-foreground">No data available</Text>
					</div>
				) : (
					costVsProgress.map((project, index) => (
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
					))
				)}
			</div>
		</div>
	);
}


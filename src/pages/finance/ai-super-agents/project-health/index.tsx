import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Progress } from "@/ui/progress";
import { useNavigate } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import { useBasePath } from "@/hooks/use-base-path";

interface ProjectHealth {
	id: string;
	name: string;
	progress: number;
	status: "on-track" | "delayed" | "at-risk";
	delays: string[];
	contractorSlippage: number;
	suggestedActions: string[];
}

export default function ProjectHealthDashboardAgent() {
	const navigate = useNavigate();
	const basePath = useBasePath();
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [projects, setProjects] = useState<ProjectHealth[]>([]);

	const handleAnalyze = async () => {
		setIsAnalyzing(true);
		// Simulate AI analysis
		setTimeout(() => {
			setProjects([
				{
					id: "1",
					name: "WASAC Water Supply Expansion",
					progress: 65,
					status: "on-track",
					delays: [],
					contractorSlippage: 0,
					suggestedActions: ["Continue monitoring", "Schedule progress review"],
				},
				{
					id: "2",
					name: "RWB Infrastructure Assessment",
					progress: 45,
					status: "delayed",
					delays: ["ESIA documentation delayed by 2 weeks", "Client feedback pending"],
					contractorSlippage: 15,
					suggestedActions: ["Escalate to client", "Request additional resources", "Revise timeline"],
				},
				{
					id: "3",
					name: "REMA Environmental Impact Study",
					progress: 80,
					status: "at-risk",
					delays: ["Field data collection behind schedule"],
					contractorSlippage: 10,
					suggestedActions: ["Increase field team", "Extend deadline if needed"],
				},
			]);
			setIsAnalyzing(false);
			toast.success("Project health analysis complete!");
		}, 2000);
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "on-track":
				return "success";
			case "delayed":
				return "destructive";
			case "at-risk":
				return "warning";
			default:
				return "default";
		}
	};

	const getStatusLabel = (status: string) => {
		switch (status) {
			case "on-track":
				return "On Track";
			case "delayed":
				return "Delayed";
			case "at-risk":
				return "At Risk";
			default:
				return status;
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">AI Agent 4 – Project Health Dashboard</h1>
					<Text className="text-gray-600 mt-1">
						Summarize progress %, flag delays, detect contractor slippage, and suggest actions
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate(`${basePath}/ai-super-agents`)}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Configuration
				</Button>
			</div>

			{/* Analyze Button */}
			<div className="flex justify-center">
				<Button 
					size="lg" 
					onClick={handleAnalyze}
					disabled={isAnalyzing}
					className="min-w-[200px]"
				>
					{isAnalyzing ? (
						<>
							<Icon icon="solar:refresh-bold-duotone" size={16} className="mr-2 animate-spin" />
							Analyzing Projects...
						</>
					) : (
						<>
							<Icon icon="solar:chart-square-bold-duotone" size={16} className="mr-2" />
							Analyze Project Health
						</>
					)}
				</Button>
			</div>

			{/* Projects Health Summary */}
			{projects.length > 0 && (
				<div className="grid grid-cols-1 gap-6">
					{projects.map((project) => (
						<Card key={project.id}>
							<CardHeader>
								<div className="flex items-center justify-between">
									<CardTitle>{project.name}</CardTitle>
									<Badge variant={getStatusColor(project.status) as any}>
										{getStatusLabel(project.status)}
									</Badge>
								</div>
							</CardHeader>
							<CardContent className="space-y-4">
								{/* Progress */}
								<div>
									<div className="flex items-center justify-between mb-2">
										<Text className="font-medium">Progress</Text>
										<Text className="text-sm">{project.progress}%</Text>
									</div>
									<Progress value={project.progress} />
								</div>

								{/* Contractor Slippage */}
								{project.contractorSlippage > 0 && (
									<div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
										<div className="flex items-center gap-2">
											<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-yellow-600" />
											<Text className="font-medium text-yellow-800">
												Contractor Slippage: {project.contractorSlippage}%
											</Text>
										</div>
									</div>
								)}

								{/* Delays */}
								{project.delays.length > 0 && (
									<div>
										<Text className="font-medium mb-2">Identified Delays:</Text>
										<ul className="list-disc list-inside space-y-1">
											{project.delays.map((delay, index) => (
												<li key={index} className="text-sm text-gray-600">{delay}</li>
											))}
										</ul>
									</div>
								)}

								{/* Suggested Actions */}
								<div>
									<Text className="font-medium mb-2">Suggested Actions for Client:</Text>
									<ul className="list-disc list-inside space-y-1">
										{project.suggestedActions.map((action, index) => (
											<li key={index} className="text-sm text-gray-600">{action}</li>
										))}
									</ul>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}

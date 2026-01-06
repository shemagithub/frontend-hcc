import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Progress } from "@/ui/progress";
import { Input } from "@/ui/input";

// Mock data
const mockProjects = [
	{ id: 1, name: "WASAC Water Supply", client: "WASAC", department: "Water Resources", budget: 5000000, actual: 4250000, remaining: 750000, health: "On Track", progress: 65 },
	{ id: 2, name: "RWB Infrastructure", client: "RWB", department: "Water Resources", budget: 3500000, actual: 2800000, remaining: 700000, health: "On Track", progress: 45 },
	{ id: 3, name: "REMA Impact Study", client: "REMA", department: "Water Resources", budget: 2500000, actual: 2200000, remaining: 300000, health: "Warning", progress: 80 },
];

export default function ProjectsPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");

	const filteredProjects = mockProjects.filter(p => 
		p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
		p.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
		p.department.toLowerCase().includes(searchTerm.toLowerCase())
	);

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Assigned Projects</h1>
					<Text className="text-gray-600 mt-1">
						Financial overview of projects assigned to your department
					</Text>
				</div>
				<Button onClick={() => navigate("/finance-project/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Card>
				<CardContent className="pt-6">
					<Input
						placeholder="Search projects..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className="w-full"
					/>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Projects Financial Status</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Project Name</TableHead>
								<TableHead>Client</TableHead>
								<TableHead>Department</TableHead>
								<TableHead>Budget</TableHead>
								<TableHead>Actual</TableHead>
								<TableHead>Remaining</TableHead>
								<TableHead>Progress</TableHead>
								<TableHead>Health</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredProjects.map((project) => {
								const spentPercent = (project.actual / project.budget) * 100;
								return (
									<TableRow key={project.id}>
										<TableCell className="font-medium">{project.name}</TableCell>
										<TableCell>{project.client}</TableCell>
										<TableCell>{project.department}</TableCell>
										<TableCell>${(project.budget / 1000).toFixed(0)}K</TableCell>
										<TableCell>${(project.actual / 1000).toFixed(0)}K</TableCell>
										<TableCell>${(project.remaining / 1000).toFixed(0)}K</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={project.progress} className="w-20 h-2" />
												<span>{project.progress}%</span>
											</div>
										</TableCell>
										<TableCell>
											<Badge variant={project.health === "On Track" ? "default" : project.health === "Warning" ? "secondary" : "destructive"}>
												{project.health}
											</Badge>
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	);
}


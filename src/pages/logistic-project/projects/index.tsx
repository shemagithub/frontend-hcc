import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Input } from "@/ui/input";
import { Progress } from "@/ui/progress";

// Mock data - Department and project based
const mockProjects = [
	{ id: 1, name: "WASAC Water Supply", client: "WASAC", phase: "Supervision", department: "Water Resources", completion: 85, status: "On Track", fieldActivities: 3, delayedTasks: 0 },
	{ id: 2, name: "RWB Infrastructure", client: "RWB", phase: "ESIA", department: "Water Resources", completion: 65, status: "At Risk", fieldActivities: 2, delayedTasks: 1 },
	{ id: 3, name: "REMA Impact Study", client: "REMA", phase: "Feasibility", department: "Water Resources", completion: 75, status: "On Track", fieldActivities: 1, delayedTasks: 0 },
];

export default function AssignedProjectsPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState("all");

	const filteredProjects = mockProjects.filter(p => {
		const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			p.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
			p.department.toLowerCase().includes(searchTerm.toLowerCase());
		
		if (activeTab === 'active') return matchesSearch && p.status === "On Track";
		if (activeTab === 'at-risk') return matchesSearch && p.status === "At Risk";
		return matchesSearch;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Assigned Projects</h1>
					<Text className="text-gray-600 mt-1">
						Projects assigned to your department - Field operations support
					</Text>
				</div>
				<Button onClick={() => navigate("/logistic-project/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Filters */}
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
					<CardTitle>Projects</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-3">
							<TabsTrigger value="all">All Projects</TabsTrigger>
							<TabsTrigger value="active">Active</TabsTrigger>
							<TabsTrigger value="at-risk">At Risk</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project Name</TableHead>
										<TableHead>Client</TableHead>
										<TableHead>Phase</TableHead>
										<TableHead>Department</TableHead>
										<TableHead>Progress</TableHead>
										<TableHead>Field Activities</TableHead>
										<TableHead>Delayed Tasks</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredProjects.map((project) => (
										<TableRow key={project.id}>
											<TableCell className="font-medium">{project.name}</TableCell>
											<TableCell>{project.client}</TableCell>
											<TableCell>
												<Badge variant="secondary">{project.phase}</Badge>
											</TableCell>
											<TableCell>{project.department}</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Progress value={project.completion} className="w-20 h-2" />
													<span>{project.completion}%</span>
												</div>
											</TableCell>
											<TableCell>{project.fieldActivities}</TableCell>
											<TableCell>
												{project.delayedTasks > 0 ? (
													<Badge variant="destructive">{project.delayedTasks}</Badge>
												) : (
													<span>0</span>
												)}
											</TableCell>
											<TableCell>
												<Badge variant={project.status === "On Track" ? "default" : "destructive"}>
													{project.status}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


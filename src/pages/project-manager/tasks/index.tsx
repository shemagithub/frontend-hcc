import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Input } from "@/ui/input";
import { Progress } from "@/ui/progress";

// Mock data
const mockTasks = [
	{ id: 1, title: "Complete Design Report", project: "WASAC Water Supply", assignee: "Dr. Sarah Johnson", dueDate: "2024-02-20", status: "In Progress", priority: "High", progress: 70 },
	{ id: 2, title: "ESIA Documentation Review", project: "RWB Infrastructure", assignee: "Dr. Emily Davis", dueDate: "2024-02-18", status: "Overdue", priority: "Urgent", progress: 45 },
	{ id: 3, title: "Feasibility Study Finalization", project: "REMA Impact Study", assignee: "Eng. Michael Brown", dueDate: "2024-02-25", status: "Pending", priority: "Medium", progress: 0 },
	{ id: 4, title: "Technical Drawings Preparation", project: "WASAC Water Supply", assignee: "Eng. Maria Garcia", dueDate: "2024-02-22", status: "In Progress", priority: "High", progress: 30 },
	{ id: 5, title: "Client Presentation", project: "Energy Sector Analysis", assignee: "Project Manager", dueDate: "2024-02-19", status: "Completed", priority: "Medium", progress: 100 },
];

export default function TasksPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/progress')) return 'progress';
		if (location.pathname.includes('/overdue')) return 'overdue';
		if (location.pathname.includes('/reassign')) return 'reassign';
		return 'all';
	});

	const filteredTasks = mockTasks.filter(t => {
		const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
			t.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
			t.assignee.toLowerCase().includes(searchTerm.toLowerCase());
		
		if (activeTab === 'progress') return matchesSearch && t.status === "In Progress";
		if (activeTab === 'overdue') return matchesSearch && t.status === "Overdue";
		return matchesSearch;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Task Oversight</h1>
					<Text className="text-gray-600 mt-1">
						Monitor task progress, reassign tasks, and track overdue items
					</Text>
				</div>
				<Button onClick={() => navigate("/project-manager/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
						<Icon icon="solar:checklist-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{mockTasks.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							All tasks
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">In Progress</CardTitle>
						<Icon icon="solar:play-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{mockTasks.filter(t => t.status === "In Progress").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Active tasks
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Overdue</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{mockTasks.filter(t => t.status === "Overdue").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Requires attention
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Completed</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{mockTasks.filter(t => t.status === "Completed").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Finished tasks
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle>Tasks Management</CardTitle>
						<Input
							placeholder="Search tasks..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="w-64"
						/>
					</div>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="all">All Tasks</TabsTrigger>
							<TabsTrigger value="progress">Task Progress</TabsTrigger>
							<TabsTrigger value="overdue">Overdue Tasks</TabsTrigger>
							<TabsTrigger value="reassign">Task Reassignment</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Task</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Assignee</TableHead>
										<TableHead>Due Date</TableHead>
										<TableHead>Progress</TableHead>
										<TableHead>Priority</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredTasks.map((task) => (
										<TableRow key={task.id}>
											<TableCell className="font-medium">{task.title}</TableCell>
											<TableCell>{task.project}</TableCell>
											<TableCell>{task.assignee}</TableCell>
											<TableCell>{new Date(task.dueDate).toLocaleDateString()}</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Progress value={task.progress} className="w-20 h-2" />
													<span>{task.progress}%</span>
												</div>
											</TableCell>
											<TableCell>
												<Badge variant={task.priority === "Urgent" ? "destructive" : task.priority === "High" ? "secondary" : "default"}>
													{task.priority}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={task.status === "Completed" ? "default" : task.status === "Overdue" ? "destructive" : task.status === "In Progress" ? "secondary" : "outline"}>
													{task.status}
												</Badge>
											</TableCell>
											<TableCell>
												{(activeTab === 'reassign' || task.status === "Overdue") && (
													<Button variant="ghost" size="sm">
														<Icon icon="solar:user-id-bold-duotone" size={16} />
													</Button>
												)}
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


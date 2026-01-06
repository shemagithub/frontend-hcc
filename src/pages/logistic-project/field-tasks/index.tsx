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

// Mock data
const mockFieldTasks = [
	{ id: 1, project: "WASAC Water Supply", task: "Site visit for supervision", requestedBy: "Project Manager", priority: "Urgent", status: "Pending", requiredDate: "2024-02-20", location: "Site A" },
	{ id: 2, project: "RWB Infrastructure", task: "Data collection for ESIA", requestedBy: "Project Manager", priority: "High", status: "In Progress", requiredDate: "2024-02-22", location: "Site B" },
	{ id: 3, project: "REMA Impact Study", task: "Equipment delivery", requestedBy: "Department Director", priority: "Normal", status: "Completed", requiredDate: "2024-02-18", location: "Site C" },
];

export default function FieldTasksPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState("all");

	const filteredTasks = mockFieldTasks.filter(t => {
		const matchesSearch = t.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
			t.task.toLowerCase().includes(searchTerm.toLowerCase());
		
		if (activeTab === 'pending') return matchesSearch && t.status === "Pending";
		if (activeTab === 'in-progress') return matchesSearch && t.status === "In Progress";
		if (activeTab === 'completed') return matchesSearch && t.status === "Completed";
		return matchesSearch;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Field Support Tasks</h1>
					<Text className="text-gray-600 mt-1">
						Logistics tasks requested by Project Managers - Priority and status tracking
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/logistic-project/dashboard")}>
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
						<div className="text-2xl font-bold text-blue-600">{mockFieldTasks.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							All tasks
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{mockFieldTasks.filter(t => t.status === "Pending").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting action
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Urgent</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{mockFieldTasks.filter(t => t.priority === "Urgent").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							High priority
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
							{mockFieldTasks.filter(t => t.status === "Completed").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Finished
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle>Field Support Tasks</CardTitle>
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
							<TabsTrigger value="pending">Pending</TabsTrigger>
							<TabsTrigger value="in-progress">In Progress</TabsTrigger>
							<TabsTrigger value="completed">Completed</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Task</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Requested By</TableHead>
										<TableHead>Priority</TableHead>
										<TableHead>Location</TableHead>
										<TableHead>Required Date</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredTasks.map((task) => (
										<TableRow key={task.id}>
											<TableCell className="font-medium">{task.task}</TableCell>
											<TableCell>{task.project}</TableCell>
											<TableCell>{task.requestedBy}</TableCell>
											<TableCell>
												<Badge variant={task.priority === "Urgent" ? "destructive" : task.priority === "High" ? "secondary" : "default"}>
													{task.priority}
												</Badge>
											</TableCell>
											<TableCell>{task.location}</TableCell>
											<TableCell>{new Date(task.requiredDate).toLocaleDateString()}</TableCell>
											<TableCell>
												<Badge variant={task.status === "Completed" ? "default" : task.status === "In Progress" ? "secondary" : "outline"}>
													{task.status}
												</Badge>
											</TableCell>
											<TableCell>
												<Button variant="ghost" size="sm">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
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


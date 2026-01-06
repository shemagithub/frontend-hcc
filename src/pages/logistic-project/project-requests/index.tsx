import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";

// Mock data
const mockRequests = [
	{ id: 1, project: "WASAC Water Supply", requestType: "Transport Request", requestedBy: "Project Manager", date: "2024-02-20", status: "Pending", priority: "Urgent", description: "Urgent transport needed for site visit" },
	{ id: 2, project: "RWB Infrastructure", requestType: "Fuel Approval", requestedBy: "Project Manager", date: "2024-02-19", status: "Approved", priority: "High", description: "Fuel approval for Truck-003" },
	{ id: 3, project: "REMA Impact Study", requestType: "Vehicle Assignment", requestedBy: "Department Director", date: "2024-02-18", status: "In Progress", priority: "Normal", description: "Vehicle needed for data collection" },
];

export default function ProjectRequestsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("all");

	const filteredRequests = mockRequests.filter(r => {
		if (activeTab === 'pending') return r.status === "Pending";
		if (activeTab === 'approved') return r.status === "Approved";
		if (activeTab === 'in-progress') return r.status === "In Progress";
		return true;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Project Requests</h1>
					<Text className="text-gray-600 mt-1">
						Transport, fuel, and vehicle requests from Project Managers and Department Directors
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
						<CardTitle className="text-sm font-medium">Total Requests</CardTitle>
						<Icon icon="solar:document-add-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{mockRequests.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							All requests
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
							{mockRequests.filter(r => r.status === "Pending").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting action
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">In Progress</CardTitle>
						<Icon icon="solar:play-circle-bold-duotone" size={20} className="text-yellow-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">
							{mockRequests.filter(r => r.status === "In Progress").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Being processed
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Approved</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{mockRequests.filter(r => r.status === "Approved").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Completed
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Project Requests</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="all">All Requests</TabsTrigger>
							<TabsTrigger value="pending">Pending</TabsTrigger>
							<TabsTrigger value="in-progress">In Progress</TabsTrigger>
							<TabsTrigger value="approved">Approved</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Request Type</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Requested By</TableHead>
										<TableHead>Description</TableHead>
										<TableHead>Priority</TableHead>
										<TableHead>Date</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredRequests.map((request) => (
										<TableRow key={request.id}>
											<TableCell className="font-medium">{request.requestType}</TableCell>
											<TableCell>{request.project}</TableCell>
											<TableCell>{request.requestedBy}</TableCell>
											<TableCell className="max-w-xs truncate">{request.description}</TableCell>
											<TableCell>
												<Badge variant={request.priority === "Urgent" ? "destructive" : request.priority === "High" ? "secondary" : "default"}>
													{request.priority}
												</Badge>
											</TableCell>
											<TableCell>{new Date(request.date).toLocaleDateString()}</TableCell>
											<TableCell>
												<Badge variant={request.status === "Approved" ? "default" : request.status === "In Progress" ? "secondary" : "outline"}>
													{request.status}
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


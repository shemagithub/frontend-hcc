import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";

// Mock data
const mockMaintenance = [
	{ id: 1, vehicle: "Truck-001", project: "WASAC Water Supply", issue: "Routine service", status: "Scheduled", date: "2024-03-15", type: "Service" },
	{ id: 2, vehicle: "Truck-003", project: "REMA Impact Study", issue: "Brake repair", status: "In Progress", date: "2024-02-25", type: "Repair" },
	{ id: 3, vehicle: "Van-002", project: "RWB Infrastructure", issue: "Oil change", status: "Completed", date: "2024-02-18", type: "Service" },
];

export default function MaintenancePage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Maintenance</h1>
					<Text className="text-gray-600 mt-1">
						Vehicle maintenance records, service schedules, and issue reporting
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button onClick={() => navigate("/logistic-project/maintenance/report")}>
						<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
						Report Vehicle Issue
					</Button>
					<Button variant="outline" onClick={() => navigate("/logistic-project/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Scheduled</CardTitle>
						<Icon icon="solar:calendar-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">
							{mockMaintenance.filter(m => m.status === "Scheduled").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Upcoming services
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">In Progress</CardTitle>
						<Icon icon="solar:wrench-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{mockMaintenance.filter(m => m.status === "In Progress").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Under service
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
							{mockMaintenance.filter(m => m.status === "Completed").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Finished
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Next Service Due</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-yellow-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">5</div>
						<Text variant="body2" className="text-muted-foreground">
							Vehicles
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Maintenance Records</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Vehicle</TableHead>
								<TableHead>Project</TableHead>
								<TableHead>Issue</TableHead>
								<TableHead>Type</TableHead>
								<TableHead>Date</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{mockMaintenance.map((item) => (
								<TableRow key={item.id}>
									<TableCell className="font-medium">{item.vehicle}</TableCell>
									<TableCell>{item.project}</TableCell>
									<TableCell>{item.issue}</TableCell>
									<TableCell>
										<Badge variant="secondary">{item.type}</Badge>
									</TableCell>
									<TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
									<TableCell>
										<Badge variant={item.status === "Completed" ? "default" : item.status === "In Progress" ? "secondary" : "outline"}>
											{item.status}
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
				</CardContent>
			</Card>
		</div>
	);
}


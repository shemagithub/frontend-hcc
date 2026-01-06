import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Input } from "@/ui/input";

// Mock data
const mockFuelLogs = [
	{ id: 1, vehicle: "Truck-001", project: "WASAC Water Supply", amount: 45, cost: 67.50, date: "2024-02-20", balance: 120, status: "Normal" },
	{ id: 2, vehicle: "Van-002", project: "RWB Infrastructure", amount: 32, cost: 48.00, date: "2024-02-20", balance: 88, status: "Normal" },
	{ id: 3, vehicle: "Truck-003", project: "REMA Impact Study", amount: 55, cost: 82.50, date: "2024-02-19", balance: 65, status: "Warning" },
];

const fuelByProject = [
	{ project: "WASAC Water Supply", totalAmount: 245, totalCost: 367.50, efficiency: "8.5 Km/L" },
	{ project: "RWB Infrastructure", totalAmount: 180, totalCost: 270.00, efficiency: "9.2 Km/L" },
	{ project: "REMA Impact Study", totalAmount: 155, totalCost: 232.50, efficiency: "7.8 Km/L" },
];

export default function FuelPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");

	const filteredLogs = mockFuelLogs.filter(log => 
		log.vehicle.toLowerCase().includes(searchTerm.toLowerCase()) ||
		log.project.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const todayFuel = mockFuelLogs.filter(log => log.date === new Date().toISOString().split('T')[0])
		.reduce((sum, log) => sum + log.amount, 0);
	const weekFuel = mockFuelLogs.reduce((sum, log) => sum + log.amount, 0);

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Fuel Management</h1>
					<Text className="text-gray-600 mt-1">
						Fuel logs, usage per project, and efficiency monitoring
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button onClick={() => navigate("/logistic-project/fuel/add")}>
						<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
						Add Fuel Log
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
						<CardTitle className="text-sm font-medium">Fuel Today</CardTitle>
						<Icon icon="solar:fuel-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{todayFuel}L</div>
						<Text variant="body2" className="text-muted-foreground">
							Issued today
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Fuel This Week</CardTitle>
						<Icon icon="solar:chart-2-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">{weekFuel}L</div>
						<Text variant="body2" className="text-muted-foreground">
							Total usage
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Abnormal Usage</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{mockFuelLogs.filter(log => log.status === "Warning").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Alerts
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Pending Logs</CardTitle>
						<Icon icon="solar:clock-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">2</div>
						<Text variant="body2" className="text-muted-foreground">
							Awaiting entry
						</Text>
					</CardContent>
				</Card>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle>Recent Fuel Logs</CardTitle>
							<Input
								placeholder="Search logs..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-64"
							/>
						</div>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Vehicle</TableHead>
									<TableHead>Project</TableHead>
									<TableHead>Amount</TableHead>
									<TableHead>Balance</TableHead>
									<TableHead>Date</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredLogs.map((log) => (
									<TableRow key={log.id}>
										<TableCell className="font-medium">{log.vehicle}</TableCell>
										<TableCell>{log.project}</TableCell>
										<TableCell>{log.amount}L</TableCell>
										<TableCell>{log.balance}L</TableCell>
										<TableCell>{new Date(log.date).toLocaleDateString()}</TableCell>
										<TableCell>
											<Badge variant={log.status === "Warning" ? "destructive" : "default"}>
												{log.status}
											</Badge>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Fuel Usage by Project</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{fuelByProject.map((item, index) => (
								<div key={index} className="p-4 rounded-lg border">
									<div className="flex items-center justify-between mb-2">
										<Text className="font-medium">{item.project}</Text>
										<Text className="font-bold">{item.totalAmount}L</Text>
									</div>
									<div className="flex items-center justify-between text-sm text-muted-foreground">
										<span>Cost: ${item.totalCost}</span>
										<span>Efficiency: {item.efficiency}</span>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}


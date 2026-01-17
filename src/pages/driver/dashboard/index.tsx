import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useStaffInfo } from "@/store/staffStore";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Progress } from "@/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import {
	CostDonutChart,
	HorizontalBarChart,
	GaugeChart,
	ProgressBarsChart,
} from "@/components/dashboard-charts";

export default function DriverDashboard() {
	const staff = useStaffInfo();
	const navigate = useNavigate();
	const [staffInfo, setStaffInfo] = useState<any>(staff);

	useEffect(() => {
		if (!staff || Object.keys(staff).length === 0) {
			const storedStaffInfo = localStorage.getItem('staffInfo');
			if (storedStaffInfo) {
				try {
					const parsed = JSON.parse(storedStaffInfo);
					setStaffInfo(parsed);
				} catch (e) {
					console.error('Error parsing staff info:', e);
				}
			}
		} else {
			setStaffInfo(staff);
		}
	}, [staff]);

	// Mock data - replace with API calls
	const assignedVehicle = { id: 1, plateNumber: "RAB 123A", model: "Toyota Hilux", fuelLevel: 75 };
	const todayTrips = [
		{ id: 1, project: "WASAC Project", destination: "Kigali - Gikondo", time: "09:00", status: "scheduled" },
		{ id: 2, project: "RWB Infrastructure", destination: "Kigali - Musanze", time: "14:00", status: "scheduled" },
	];
	const activeTrips = todayTrips.filter(t => t.status === 'ongoing' || t.status === 'scheduled').length;
	const completedTrips = 12; // This week
	const fuelBalance = 150000; // RWF
	const totalDistance = 450; // km this week

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Driver Dashboard</h1>
					<Text className="text-gray-600 mt-1">
						Welcome back, {staffInfo?.firstName || 'Driver'} {staffInfo?.lastName || ''} • Your driving overview
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Badge variant="secondary" className="bg-green-100 text-green-800">
						<Icon icon="solar:car-bold-duotone" size={16} className="mr-1" />
						{staffInfo?.role || "Driver"}
					</Badge>
					<Button variant="outline" onClick={() => navigate("/driver/collaboration/messenger")}>
						<Icon icon="solar:chat-round-dots-bold-duotone" size={16} className="mr-2" />
						Messenger
					</Button>
				</div>
			</div>

			{/* Driver Overview KPIs */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Assigned Vehicle</CardTitle>
						<Icon icon="solar:car-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-lg font-bold text-blue-600">{assignedVehicle.plateNumber}</div>
						<Text variant="body2" className="text-muted-foreground">
							{assignedVehicle.model}
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Active Trips Today</CardTitle>
						<Icon icon="solar:route-bold-duotone" size={20} className="text-purple-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-purple-600">{activeTrips}</div>
						<Text variant="body2" className="text-muted-foreground">
							Trips scheduled
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Completed (This Week)</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">{completedTrips}</div>
						<Text variant="body2" className="text-muted-foreground">
							Trips completed
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Fuel Balance</CardTitle>
						<Icon icon="solar:gas-station-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">RWF {fuelBalance.toLocaleString()}</div>
						<Text variant="body2" className="text-muted-foreground">
							Available balance
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Distance (This Week)</CardTitle>
						<Icon icon="solar:route-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">{totalDistance} km</div>
						<Text variant="body2" className="text-muted-foreground">
							Total distance
						</Text>
					</CardContent>
				</Card>
			</div>

			{/* Vehicle Status & Today's Trips */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>Vehicle Status</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div>
							<div className="flex items-center justify-between mb-2">
								<Text className="text-sm font-medium">Fuel Level</Text>
								<Text className="text-sm font-bold">{assignedVehicle.fuelLevel}%</Text>
							</div>
							<Progress value={assignedVehicle.fuelLevel} />
						</div>
						<div className="grid grid-cols-2 gap-4 pt-4 border-t">
							<div>
								<Text className="text-sm text-muted-foreground">Odometer</Text>
								<Text className="text-lg font-bold">45,230 km</Text>
							</div>
							<div>
								<Text className="text-sm text-muted-foreground">Last Maintenance</Text>
								<Text className="text-lg font-bold">2024-01-05</Text>
							</div>
							<div>
								<Text className="text-sm text-muted-foreground">Insurance Valid Until</Text>
								<Text className="text-lg font-bold text-green-600">2024-12-31</Text>
							</div>
							<div>
								<Text className="text-sm text-muted-foreground">Inspection Valid Until</Text>
								<Text className="text-lg font-bold text-green-600">2024-06-30</Text>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle>Today's Assignments</CardTitle>
							<Button variant="outline" size="sm" onClick={() => navigate("/driver/trips")}>
								View All
							</Button>
						</div>
					</CardHeader>
					<CardContent>
						{todayTrips.length === 0 ? (
							<div className="text-center py-8 text-muted-foreground">
								<Icon icon="solar:route-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
								<p>No trips scheduled for today.</p>
							</div>
						) : (
							<div className="space-y-3">
								{todayTrips.map((trip) => (
									<div key={trip.id} className="flex items-center justify-between p-3 border rounded-lg">
										<div>
											<Text className="font-medium">{trip.destination}</Text>
											<Text className="text-sm text-muted-foreground">{trip.project}</Text>
										</div>
										<div className="text-right">
											<Text className="text-sm font-medium">{trip.time}</Text>
											<Badge variant={trip.status === 'ongoing' ? 'default' : 'secondary'}>
												{trip.status}
											</Badge>
										</div>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{/* Quick Actions */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate("/driver/trip-reports/create")}>
					<CardContent className="pt-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:document-text-bold-duotone" size={32} className="text-blue-600" />
							<div>
								<Text className="font-medium">Submit Trip Report</Text>
								<Text className="text-sm text-muted-foreground">Report completed trip</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate("/driver/fuel/request")}>
					<CardContent className="pt-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:gas-station-bold-duotone" size={32} className="text-green-600" />
							<div>
								<Text className="font-medium">Request Fuel</Text>
								<Text className="text-sm text-muted-foreground">Request fuel allowance</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate("/driver/inspection/create")}>
					<CardContent className="pt-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:checklist-bold-duotone" size={32} className="text-purple-600" />
							<div>
								<Text className="font-medium">Vehicle Inspection</Text>
								<Text className="text-sm text-muted-foreground">Pre/post trip check</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate("/driver/maintenance/request")}>
					<CardContent className="pt-4">
						<div className="flex items-center gap-3">
							<Icon icon="solar:wrench-bold-duotone" size={32} className="text-orange-600" />
							<div>
								<Text className="font-medium">Maintenance Request</Text>
								<Text className="text-sm text-muted-foreground">Report vehicle issue</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

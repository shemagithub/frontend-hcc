import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Text } from "@/ui/typography";
import { useState } from "react";
import { useNavigate } from "react-router";

// Mock data for fuel status
const fuelStatusData = {
	today: {
		consumed: 245.5,
		budget: 300.0,
		vehicles: 8,
		trips: 18,
	},
	thisWeek: {
		consumed: 1680.3,
		budget: 2000.0,
		vehicles: 12,
		trips: 127,
	},
	alerts: [
		{
			id: "1",
			type: "warning",
			message: "Vehicle KAB 789C showing high fuel consumption",
			time: "2 hours ago",
		},
		{
			id: "2",
			type: "info",
			message: "Weekly fuel budget at 84%",
			time: "4 hours ago",
		},
		{
			id: "3",
			type: "success",
			message: "All vehicles refueled successfully",
			time: "6 hours ago",
		},
	],
};

export default function FuelStatusSnapshot() {
	const [open, setOpen] = useState(false);
	const navigate = useNavigate();

	const getStatusColor = (type: string) => {
		switch (type) {
			case "warning":
				return "text-orange-600";
			case "info":
				return "text-blue-600";
			case "success":
				return "text-green-600";
			default:
				return "text-gray-600";
		}
	};

	const getStatusIcon = (type: string) => {
		switch (type) {
			case "warning":
				return "solar:danger-triangle-bold-duotone";
			case "info":
				return "solar:info-circle-bold-duotone";
			case "success":
				return "solar:check-circle-bold-duotone";
			default:
				return "solar:bell-bold-duotone";
		}
	};

	const todayPercentage = (fuelStatusData.today.consumed / fuelStatusData.today.budget) * 100;
	const weekPercentage = (fuelStatusData.thisWeek.consumed / fuelStatusData.thisWeek.budget) * 100;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button variant="ghost" size="sm" className="relative">
					<Icon icon="solar:fuel-bold-duotone" size={18} />
					<Badge
						variant="destructive"
						className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
					>
						{fuelStatusData.alerts.length}
					</Badge>
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-80 p-0" align="end">
				<Card className="border-0 shadow-lg">
					<CardContent className="p-4">
						<div className="space-y-4">
							{/* Header */}
							<div className="flex items-center justify-between">
								<Text className="font-semibold">⛽ Fuel Status</Text>
								<Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
									<Icon icon="solar:close-circle-bold-duotone" size={16} />
								</Button>
							</div>

							{/* Today's Summary */}
							<div className="space-y-2">
								<Text className="text-sm font-medium">Today's Usage</Text>
								<div className="grid grid-cols-2 gap-3">
									<div className="p-3 bg-blue-50 rounded-lg">
										<div className="flex items-center gap-2 mb-1">
											<Icon icon="solar:fuel-bold-duotone" size={16} className="text-blue-600" />
											<Text className="text-xs text-blue-600">Fuel Used</Text>
										</div>
										<Text className="text-lg font-bold">{fuelStatusData.today.consumed}L</Text>
										<Text className="text-xs text-muted-foreground">{todayPercentage.toFixed(1)}% of budget</Text>
									</div>
									<div className="p-3 bg-green-50 rounded-lg">
										<div className="flex items-center gap-2 mb-1">
											<Icon icon="solar:truck-bold-duotone" size={16} className="text-green-600" />
											<Text className="text-xs text-green-600">Active</Text>
										</div>
										<Text className="text-lg font-bold">{fuelStatusData.today.vehicles}</Text>
										<Text className="text-xs text-muted-foreground">{fuelStatusData.today.trips} trips</Text>
									</div>
								</div>
							</div>

							{/* Weekly Summary */}
							<div className="space-y-2">
								<Text className="text-sm font-medium">This Week</Text>
								<div className="grid grid-cols-2 gap-3">
									<div className="p-3 bg-orange-50 rounded-lg">
										<div className="flex items-center gap-2 mb-1">
											<Icon icon="solar:chart-bold-duotone" size={16} className="text-orange-600" />
											<Text className="text-xs text-orange-600">Total Used</Text>
										</div>
										<Text className="text-lg font-bold">{fuelStatusData.thisWeek.consumed}L</Text>
										<Text className="text-xs text-muted-foreground">{weekPercentage.toFixed(1)}% of budget</Text>
									</div>
									<div className="p-3 bg-purple-50 rounded-lg">
										<div className="flex items-center gap-2 mb-1">
											<Icon icon="solar:route-bold-duotone" size={16} className="text-purple-600" />
											<Text className="text-xs text-purple-600">Total Trips</Text>
										</div>
										<Text className="text-lg font-bold">{fuelStatusData.thisWeek.trips}</Text>
										<Text className="text-xs text-muted-foreground">{fuelStatusData.thisWeek.vehicles} vehicles</Text>
									</div>
								</div>
							</div>

							{/* Alerts */}
							<div className="space-y-2">
								<Text className="text-sm font-medium">Recent Alerts</Text>
								<div className="space-y-2">
									{fuelStatusData.alerts.slice(0, 3).map((alert) => (
										<div key={alert.id} className="flex items-start gap-2 p-2 bg-gray-50 rounded-lg">
											<Icon
												icon={getStatusIcon(alert.type)}
												size={16}
												className={`mt-0.5 ${getStatusColor(alert.type)}`}
											/>
											<div className="flex-1">
												<Text className="text-xs">{alert.message}</Text>
												<Text className="text-xs text-muted-foreground">{alert.time}</Text>
											</div>
										</div>
									))}
								</div>
							</div>

							{/* Actions */}
							<div className="flex gap-2 pt-2 border-t">
								<Button 
									variant="outline" 
									size="sm" 
									className="flex-1"
									onClick={() => {
										navigate("/reports/fuel-transport");
										setOpen(false);
									}}
								>
									<Icon icon="solar:chart-bold-duotone" size={14} className="mr-1" />
									View Reports
								</Button>
								<Button 
									variant="outline" 
									size="sm" 
									className="flex-1"
									onClick={() => {
										navigate("/transport/fuel");
										setOpen(false);
									}}
								>
									<Icon icon="solar:settings-bold-duotone" size={14} className="mr-1" />
									Fuel Page
								</Button>
							</div>
						</div>
					</CardContent>
				</Card>
			</PopoverContent>
		</Popover>
	);
}

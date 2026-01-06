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
const mockVehicles = [
	{ id: 1, name: "Truck-001", type: "Truck", project: "WASAC Water Supply", status: "In Use", condition: "Good", nextService: "2024-03-15" },
	{ id: 2, name: "Van-002", type: "Van", project: "RWB Infrastructure", status: "Available", condition: "Good", nextService: "2024-03-20" },
	{ id: 3, name: "Truck-003", type: "Truck", project: "REMA Impact Study", status: "Maintenance", condition: "Warning", nextService: "2024-02-25" },
	{ id: 4, name: "Van-004", type: "Van", project: "WASAC Water Supply", status: "Available", condition: "Good", nextService: "2024-04-01" },
];

export default function VehiclesPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState("all");

	const filteredVehicles = mockVehicles.filter(v => {
		const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			v.project.toLowerCase().includes(searchTerm.toLowerCase());
		
		if (activeTab === 'available') return matchesSearch && v.status === "Available";
		if (activeTab === 'in-use') return matchesSearch && v.status === "In Use";
		if (activeTab === 'maintenance') return matchesSearch && v.status === "Maintenance";
		return matchesSearch;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Vehicles</h1>
					<Text className="text-gray-600 mt-1">
						Vehicle availability, condition, and assignment per project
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
						<CardTitle className="text-sm font-medium">Total Vehicles</CardTitle>
						<Icon icon="solar:car-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{mockVehicles.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							All vehicles
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Available</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{mockVehicles.filter(v => v.status === "Available").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Ready for use
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">In Use</CardTitle>
						<Icon icon="solar:play-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{mockVehicles.filter(v => v.status === "In Use").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Currently assigned
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Maintenance</CardTitle>
						<Icon icon="solar:wrench-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{mockVehicles.filter(v => v.status === "Maintenance").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Under service
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle>Vehicle Status</CardTitle>
						<Input
							placeholder="Search vehicles..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="w-64"
						/>
					</div>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="all">All Vehicles</TabsTrigger>
							<TabsTrigger value="available">Available</TabsTrigger>
							<TabsTrigger value="in-use">In Use</TabsTrigger>
							<TabsTrigger value="maintenance">Maintenance</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Vehicle</TableHead>
										<TableHead>Type</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Condition</TableHead>
										<TableHead>Next Service</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredVehicles.map((vehicle) => (
										<TableRow key={vehicle.id}>
											<TableCell className="font-medium">{vehicle.name}</TableCell>
											<TableCell>{vehicle.type}</TableCell>
											<TableCell>{vehicle.project}</TableCell>
											<TableCell>
												<Badge variant={vehicle.status === "Available" ? "default" : vehicle.status === "In Use" ? "secondary" : "destructive"}>
													{vehicle.status}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={vehicle.condition === "Good" ? "default" : "destructive"}>
													{vehicle.condition}
												</Badge>
											</TableCell>
											<TableCell>{new Date(vehicle.nextService).toLocaleDateString()}</TableCell>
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


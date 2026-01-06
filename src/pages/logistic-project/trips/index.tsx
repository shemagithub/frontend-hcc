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
const mockTrips = [
	{ id: 1, project: "WASAC Water Supply", purpose: "Site Visit", driver: "Mike Johnson", vehicle: "Truck-001", status: "Ongoing", date: "2024-02-20", location: "Site A → Depot B", estimatedTime: "2h 15m" },
	{ id: 2, project: "RWB Infrastructure", purpose: "Supervision", driver: "Alex Rodriguez", vehicle: "Van-002", status: "Planned", date: "2024-02-20", location: "Office → Site B", estimatedTime: "1h 30m" },
	{ id: 3, project: "REMA Impact Study", purpose: "Data Collection", driver: "Tom Wilson", vehicle: "Truck-003", status: "Completed", date: "2024-02-19", location: "Site C → Office", estimatedTime: "2h 45m" },
];

export default function TripsPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState("all");

	const filteredTrips = mockTrips.filter(t => {
		const matchesSearch = t.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
			t.driver.toLowerCase().includes(searchTerm.toLowerCase()) ||
			t.vehicle.toLowerCase().includes(searchTerm.toLowerCase());
		
		if (activeTab === 'planned') return matchesSearch && t.status === "Planned";
		if (activeTab === 'ongoing') return matchesSearch && t.status === "Ongoing";
		if (activeTab === 'completed') return matchesSearch && t.status === "Completed";
		return matchesSearch;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Trips Management</h1>
					<Text className="text-gray-600 mt-1">
						Manage transport trips, driver assignments, and trip status
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button onClick={() => navigate("/logistic-project/trips/create")}>
						<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
						Create Trip Request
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
						<CardTitle className="text-sm font-medium">Total Trips</CardTitle>
						<Icon icon="solar:map-point-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{mockTrips.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							All trips
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Ongoing</CardTitle>
						<Icon icon="solar:play-circle-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{mockTrips.filter(t => t.status === "Ongoing").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							In progress
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Planned</CardTitle>
						<Icon icon="solar:calendar-bold-duotone" size={20} className="text-yellow-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">
							{mockTrips.filter(t => t.status === "Planned").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Scheduled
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
							{mockTrips.filter(t => t.status === "Completed").length}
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
						<CardTitle>Trips</CardTitle>
						<Input
							placeholder="Search trips..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="w-64"
						/>
					</div>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="all">All Trips</TabsTrigger>
							<TabsTrigger value="planned">Planned</TabsTrigger>
							<TabsTrigger value="ongoing">Ongoing</TabsTrigger>
							<TabsTrigger value="completed">Completed</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Purpose</TableHead>
										<TableHead>Driver</TableHead>
										<TableHead>Vehicle</TableHead>
										<TableHead>Location</TableHead>
										<TableHead>Date</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredTrips.map((trip) => (
										<TableRow key={trip.id}>
											<TableCell className="font-medium">{trip.project}</TableCell>
											<TableCell>{trip.purpose}</TableCell>
											<TableCell>{trip.driver}</TableCell>
											<TableCell>{trip.vehicle}</TableCell>
											<TableCell>{trip.location}</TableCell>
											<TableCell>{new Date(trip.date).toLocaleDateString()}</TableCell>
											<TableCell>
												<Badge variant={trip.status === "Completed" ? "default" : trip.status === "Ongoing" ? "secondary" : "outline"}>
													{trip.status}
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


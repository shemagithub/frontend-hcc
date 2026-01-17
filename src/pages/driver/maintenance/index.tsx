import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";

export default function DriverMaintenancePage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Maintenance Requests</h1>
					<Text className="text-gray-600 mt-1">Manage vehicle maintenance requests</Text>
				</div>
				<Button onClick={() => navigate("/driver/maintenance/request")}>
					<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
					Request Maintenance
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Maintenance Requests</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Request</TableHead>
								<TableHead>Vehicle</TableHead>
								<TableHead>Type</TableHead>
								<TableHead>Date</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							<TableRow>
								<TableCell colSpan={6} className="text-center text-gray-500 py-8">
									No maintenance requests found
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	);
}

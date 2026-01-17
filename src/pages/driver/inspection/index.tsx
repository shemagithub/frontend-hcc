import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";

export default function DriverInspectionPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Vehicle Inspection</h1>
					<Text className="text-gray-600 mt-1">Manage vehicle inspections</Text>
				</div>
				<Button onClick={() => navigate("/driver/inspection/create")}>
					<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
					Create Inspection
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Inspections</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Inspection</TableHead>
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
									No inspections found
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	);
}

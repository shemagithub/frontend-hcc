import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";

export default function DriverProjectLogsPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Project Support Logs</h1>
					<Text className="text-gray-600 mt-1">Manage project support activities</Text>
				</div>
				<Button onClick={() => navigate("/driver/project-logs/create")}>
					<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
					Create Log
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Project Logs</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Log</TableHead>
								<TableHead>Project</TableHead>
								<TableHead>Activity</TableHead>
								<TableHead>Date</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							<TableRow>
								<TableCell colSpan={6} className="text-center text-gray-500 py-8">
									No project logs found
								</TableCell>
							</TableRow>
						</TableBody>
					</Table>
				</CardContent>
			</Card>
		</div>
	);
}

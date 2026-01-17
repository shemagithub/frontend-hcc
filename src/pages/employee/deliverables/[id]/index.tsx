import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useParams } from "react-router";

export default function EmployeeDeliverableDetailPage() {
	const navigate = useNavigate();
	const { id } = useParams();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Deliverable Details</h1>
					<Text className="text-gray-600 mt-1">View deliverable information</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/employee/deliverables")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Deliverables
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Deliverable {id}</CardTitle>
				</CardHeader>
				<CardContent>
					<Text>Deliverable detail page coming soon...</Text>
				</CardContent>
			</Card>
		</div>
	);
}

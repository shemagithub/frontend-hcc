import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useParams } from "react-router";

export default function DriverTripDetailPage() {
	const navigate = useNavigate();
	const { id } = useParams();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Trip Details</h1>
					<Text className="text-gray-600 mt-1">View trip information</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/driver/trips")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Trips
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Trip {id}</CardTitle>
				</CardHeader>
				<CardContent>
					<Text>Trip detail page coming soon...</Text>
				</CardContent>
			</Card>
		</div>
	);
}

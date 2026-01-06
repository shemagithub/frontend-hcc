import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";

export default function CreateShipmentPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Create Shipment</h1>
					<Text className="text-gray-600 mt-1">
						Create a new shipment entry
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/logistic/shipments")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Shipments
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:box-add-bold-duotone" size={20} />
						Shipment Details
					</CardTitle>
				</CardHeader>
				<CardContent>
					<Text className="text-muted-foreground">
						Create shipment form - coming soon
					</Text>
				</CardContent>
			</Card>
		</div>
	);
}

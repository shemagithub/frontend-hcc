import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";

export default function ShipmentsPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Shipments</h1>
					<Text className="text-gray-600 mt-1">
						Manage and track shipments and deliveries
					</Text>
				</div>
				<Button onClick={() => navigate("/logistic/shipments/create")}>
					<Icon icon="solar:box-add-bold-duotone" size={18} className="mr-2" />
					Create Shipment
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:box-bold-duotone" size={20} />
						Shipments Overview
					</CardTitle>
				</CardHeader>
				<CardContent>
					<Text className="text-muted-foreground">
						Shipments management page - coming soon
					</Text>
				</CardContent>
			</Card>
		</div>
	);
}

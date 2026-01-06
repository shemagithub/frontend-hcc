import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";

export default function WarehousePage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Warehouse</h1>
					<Text className="text-gray-600 mt-1">
						Manage warehouse operations and stock
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/logistic/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={18} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:warehouse-bold-duotone" size={20} />
						Warehouse Overview
					</CardTitle>
				</CardHeader>
				<CardContent>
					<Text className="text-muted-foreground">
						Warehouse management page - coming soon
					</Text>
				</CardContent>
			</Card>
		</div>
	);
}

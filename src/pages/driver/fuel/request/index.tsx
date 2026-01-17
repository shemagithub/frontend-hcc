import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";

export default function DriverRequestFuelPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Request Fuel</h1>
					<Text className="text-gray-600 mt-1">Submit a fuel request</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/driver/fuel")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Fuel
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Fuel Request Form</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						<div>
							<Label>Quantity (Liters)</Label>
							<Input type="number" placeholder="Enter quantity" />
						</div>
						<div>
							<Label>Notes</Label>
							<Textarea placeholder="Enter request notes" rows={4} />
						</div>
						<Button>Submit Request</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

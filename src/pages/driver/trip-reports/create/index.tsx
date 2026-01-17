import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";

export default function DriverCreateTripReportPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Create Trip Report</h1>
					<Text className="text-gray-600 mt-1">Submit a new trip report</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/driver/trip-reports")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Reports
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Trip Report Form</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						<div>
							<Label>Start Odometer</Label>
							<Input type="number" placeholder="Enter start odometer reading" />
						</div>
						<div>
							<Label>End Odometer</Label>
							<Input type="number" placeholder="Enter end odometer reading" />
						</div>
						<div>
							<Label>Notes</Label>
							<Textarea placeholder="Enter trip notes" rows={5} />
						</div>
						<Button>Submit Report</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

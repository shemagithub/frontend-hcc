import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";

export default function DriverCreateInspectionPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Create Inspection</h1>
					<Text className="text-gray-600 mt-1">Submit a new vehicle inspection</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/driver/inspection")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Inspections
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Inspection Form</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						<div>
							<Label>Inspection Type</Label>
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Select type" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="pre-trip">Pre-Trip</SelectItem>
									<SelectItem value="post-trip">Post-Trip</SelectItem>
									<SelectItem value="routine">Routine</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label>Odometer Reading</Label>
							<Input type="number" placeholder="Enter odometer reading" />
						</div>
						<div>
							<Label>Issues Found</Label>
							<Textarea placeholder="Describe any issues found" rows={5} />
						</div>
						<Button>Submit Inspection</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

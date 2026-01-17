import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";

export default function DriverCreateProjectLogPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Create Project Log</h1>
					<Text className="text-gray-600 mt-1">Submit a new project support log</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/driver/project-logs")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Logs
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Project Log Form</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						<div>
							<Label>Activity Type</Label>
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Select activity type" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="transport">Transport</SelectItem>
									<SelectItem value="delivery">Delivery</SelectItem>
									<SelectItem value="support">Support</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label>Description</Label>
							<Textarea placeholder="Describe the activity" rows={5} />
						</div>
						<div>
							<Label>Location</Label>
							<Input placeholder="Enter location" />
						</div>
						<Button>Submit Log</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

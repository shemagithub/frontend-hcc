import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Textarea } from "@/ui/textarea";

export default function EmployeeBrainAIAssistantPage() {
	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Brain AI Assistant</h1>
					<Text className="text-gray-600 mt-1">Your intelligent assistant for work-related questions</Text>
				</div>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Chat with Brain AI</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						<div className="p-4 bg-gray-100 rounded">
							<Text>Hello! I'm Brain AI Assistant. How can I help you today?</Text>
						</div>
						<Textarea placeholder="Type your message here..." rows={5} />
						<Button>Send Message</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

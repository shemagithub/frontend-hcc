import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";

export default function TeamSkillsDeliverablesPage() {
	const navigate = useNavigate();

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">My Deliverables</h1>
					<Text className="text-gray-600 mt-1">
						Deliverables from your assigned projects
					</Text>
				</div>
				<Button onClick={() => navigate("/team-skills/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Deliverables</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="text-center py-8 text-muted-foreground">
						<Icon icon="solar:document-text-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
						<p>Deliverables management feature coming soon.</p>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

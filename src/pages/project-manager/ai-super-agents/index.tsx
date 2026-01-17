import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useStaffInfo } from "@/store/staffStore";
import { useBasePath } from "@/hooks/use-base-path";

export default function AISuperAgentsConfiguration() {
	const navigate = useNavigate();
	const staff = useStaffInfo();
	const basePath = useBasePath();

	const aiAgents = [
		{
			id: 1,
			name: "Invoice Checker",
			description: "Compares timesheet vs MM in invoice, flags mismatches, and generates comment responses to KECC/WASAC",
			icon: "solar:document-check-bold-duotone",
			color: "bg-blue-500",
			path: `${basePath}/ai-super-agents/invoice-checker`,
			features: [
				"Compare timesheet vs MM in invoice",
				"Flag mismatches automatically",
				"Generate comment responses to KECC/WASAC",
			],
			status: "active",
		},
		{
			id: 2,
			name: "Proposal Builder",
			description: "Generates methodology, converts TOR → technical approach, extracts required experts, and builds compliance tables",
			icon: "solar:document-add-bold-duotone",
			color: "bg-green-500",
			path: `${basePath}/ai-super-agents/proposal-builder`,
			features: [
				"Generate methodology",
				"Convert TOR → technical approach",
				"Extract required experts",
				"Build compliance tables",
			],
			status: "active",
		},
		{
			id: 3,
			name: "Contract & Addendum Analyzer",
			description: "Highlights missing clauses, suggests risky terms, and prepares negotiation points",
			icon: "solar:document-text-bold-duotone",
			color: "bg-purple-500",
			path: `${basePath}/ai-super-agents/contract-analyzer`,
			features: [
				"Highlight missing clauses",
				"Suggest risky terms",
				"Prepare negotiation points",
			],
			status: "active",
		},
		{
			id: 4,
			name: "Project Health Dashboard",
			description: "Summarizes progress %, flags delays, detects contractor slippage, and suggests action to client",
			icon: "solar:chart-square-bold-duotone",
			color: "bg-orange-500",
			path: `${basePath}/ai-super-agents/project-health`,
			features: [
				"Summarize progress %",
				"Flag delays",
				"Detect contractor slippage",
				"Suggest action to client",
			],
			status: "active",
		},
	];

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">AI Super Agents™️ Configuration</h1>
					<Text className="text-gray-600 mt-1">
						Set up and manage AI agents for automated workflows
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate(`${basePath}/brain-ai-assistant`)}>
					<Icon icon="solar:brain-bold-duotone" size={16} className="mr-2" />
					Brain AI Assistant
				</Button>
			</div>

			{/* Info Card */}
			<Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
				<CardContent className="pt-6">
					<div className="flex items-start gap-4">
						<Icon icon="solar:info-circle-bold-duotone" size={32} className="text-blue-600 mt-1" />
						<div>
							<Text className="font-semibold text-lg mb-2">About AI Super Agents™️</Text>
							<Text variant="body2" className="text-gray-700">
								AI Super Agents™️ are intelligent automation tools designed to streamline your workflow. 
								Each agent specializes in a specific task and can be configured to work automatically 
								or on-demand. Set up the following agents to enhance your productivity.
							</Text>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* AI Agents Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				{aiAgents.map((agent) => (
					<Card key={agent.id} className="hover:shadow-lg transition-shadow">
						<CardHeader>
							<div className="flex items-start justify-between">
								<div className="flex items-center gap-3">
									<div className={`p-3 rounded-lg ${agent.color} text-white`}>
										<Icon icon={agent.icon} size={24} />
									</div>
									<div>
										<CardTitle className="text-xl">AI Agent {agent.id} – {agent.name}</CardTitle>
										<Badge variant={agent.status === "active" ? "success" : "secondary"} className="mt-2">
											{agent.status === "active" ? "Active" : "Inactive"}
										</Badge>
									</div>
								</div>
							</div>
						</CardHeader>
						<CardContent>
							<Text variant="body2" className="text-gray-600 mb-4">
								{agent.description}
							</Text>
							<div className="space-y-2 mb-4">
								<Text className="font-semibold text-sm mb-2">Features:</Text>
								<ul className="list-disc list-inside space-y-1">
									{agent.features.map((feature, index) => (
										<li key={index} className="text-sm text-gray-600">
											{feature}
										</li>
									))}
								</ul>
							</div>
							<Button 
								className="w-full" 
								onClick={() => navigate(agent.path)}
							>
								<Icon icon="solar:arrow-right-bold-duotone" size={16} className="mr-2" />
								Configure Agent
							</Button>
						</CardContent>
					</Card>
				))}
			</div>
		</div>
	);
}

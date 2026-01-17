import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Textarea } from "@/ui/textarea";
import { Input } from "@/ui/input";
import { useNavigate } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import { useBasePath } from "@/hooks/use-base-path";

export default function ProposalBuilderAgent() {
	const navigate = useNavigate();
	const basePath = useBasePath();
	const [isGenerating, setIsGenerating] = useState(false);
	const [torData, setTorData] = useState("");
	const [methodology, setMethodology] = useState("");
	const [technicalApproach, setTechnicalApproach] = useState("");
	const [experts, setExperts] = useState<string[]>([]);
	const [complianceTable, setComplianceTable] = useState<Array<{requirement: string; response: string; status: string}>>([]);

	const handleGenerate = async () => {
		if (!torData) {
			toast.error("Please provide TOR data");
			return;
		}

		setIsGenerating(true);
		// Simulate AI generation
		setTimeout(() => {
			setMethodology("Our methodology follows a systematic approach including: 1) Initial assessment and data collection, 2) Detailed analysis and evaluation, 3) Solution design and implementation, 4) Monitoring and evaluation.");
			setTechnicalApproach("Based on the TOR requirements, we propose a comprehensive technical approach that integrates best practices in the field, ensuring alignment with international standards and local regulations.");
			setExperts([
				"Senior Water Resources Engineer (Lead)",
				"Environmental Impact Assessment Specialist",
				"Project Management Expert",
				"Financial Analyst",
			]);
			setComplianceTable([
				{ requirement: "Technical Expertise", response: "Team includes certified professionals", status: "Compliant" },
				{ requirement: "Project Timeline", response: "12-month implementation plan", status: "Compliant" },
				{ requirement: "Budget Allocation", response: "Detailed budget breakdown provided", status: "Compliant" },
			]);
			setIsGenerating(false);
			toast.success("Proposal generated successfully!");
		}, 3000);
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">AI Agent 2 – Proposal Builder</h1>
					<Text className="text-gray-600 mt-1">
						Generate methodology, convert TOR → technical approach, extract experts, and build compliance tables
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate(`${basePath}/ai-super-agents`)}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Configuration
				</Button>
			</div>

			{/* TOR Input */}
			<Card>
				<CardHeader>
					<CardTitle>Terms of Reference (TOR)</CardTitle>
				</CardHeader>
				<CardContent>
					<Textarea
						placeholder="Paste TOR document or requirements here..."
						value={torData}
						onChange={(e) => setTorData(e.target.value)}
						className="min-h-[200px]"
					/>
					<Button 
						className="mt-4" 
						onClick={handleGenerate}
						disabled={isGenerating}
					>
						{isGenerating ? (
							<>
								<Icon icon="solar:refresh-bold-duotone" size={16} className="mr-2 animate-spin" />
								Generating...
							</>
						) : (
							<>
								<Icon icon="solar:magic-stick-3-bold-duotone" size={16} className="mr-2" />
								Generate Proposal
							</>
						)}
					</Button>
				</CardContent>
			</Card>

			{/* Generated Content */}
			{methodology && (
				<>
					<Card>
						<CardHeader>
							<CardTitle>Generated Methodology</CardTitle>
						</CardHeader>
						<CardContent>
							<Textarea
								value={methodology}
								onChange={(e) => setMethodology(e.target.value)}
								className="min-h-[150px]"
							/>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Technical Approach</CardTitle>
						</CardHeader>
						<CardContent>
							<Textarea
								value={technicalApproach}
								onChange={(e) => setTechnicalApproach(e.target.value)}
								className="min-h-[150px]"
							/>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Required Experts</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-2">
								{experts.map((expert, index) => (
									<div key={index} className="flex items-center gap-2 p-2 border rounded">
										<Icon icon="solar:user-id-bold-duotone" size={20} className="text-blue-600" />
										<Text>{expert}</Text>
									</div>
								))}
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Compliance Table</CardTitle>
						</CardHeader>
						<CardContent>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Requirement</TableHead>
										<TableHead>Response</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{complianceTable.map((row, index) => (
										<TableRow key={index}>
											<TableCell className="font-medium">{row.requirement}</TableCell>
											<TableCell>{row.response}</TableCell>
											<TableCell>
												<Badge variant={row.status === "Compliant" ? "success" : "warning"}>
													{row.status}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</CardContent>
					</Card>
				</>
			)}
		</div>
	);
}

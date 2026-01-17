import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Textarea } from "@/ui/textarea";
import { useNavigate } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import { useBasePath } from "@/hooks/use-base-path";

interface MissingClause {
	id: string;
	clause: string;
	category: string;
	recommendation: string;
}

interface RiskyTerm {
	id: string;
	term: string;
	risk: string;
	suggestion: string;
	severity: "low" | "medium" | "high";
}

interface NegotiationPoint {
	id: string;
	point: string;
	rationale: string;
	priority: string;
}

export default function ContractAnalyzerAgent() {
	const navigate = useNavigate();
	const basePath = useBasePath();
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [contractData, setContractData] = useState("");
	const [missingClauses, setMissingClauses] = useState<MissingClause[]>([]);
	const [riskyTerms, setRiskyTerms] = useState<RiskyTerm[]>([]);
	const [negotiationPoints, setNegotiationPoints] = useState<NegotiationPoint[]>([]);

	const handleAnalyze = async () => {
		if (!contractData) {
			toast.error("Please provide contract data");
			return;
		}

		setIsAnalyzing(true);
		// Simulate AI analysis
		setTimeout(() => {
			setMissingClauses([
				{
					id: "1",
					clause: "Force Majeure",
					category: "Risk Management",
					recommendation: "Add clause covering natural disasters, pandemics, and government actions",
				},
				{
					id: "2",
					clause: "Intellectual Property Rights",
					category: "Legal",
					recommendation: "Specify ownership of deliverables and background IP",
				},
			]);
			setRiskyTerms([
				{
					id: "1",
					term: "Unlimited liability clause",
					risk: "Exposes company to unlimited financial risk",
					suggestion: "Cap liability to contract value or insurance coverage",
					severity: "high",
				},
				{
					id: "2",
					term: "Payment terms: Net 90",
					risk: "Extended payment period affects cash flow",
					suggestion: "Negotiate to Net 30 or Net 45",
					severity: "medium",
				},
			]);
			setNegotiationPoints([
				{
					id: "1",
					point: "Payment Schedule",
					rationale: "Current terms are unfavorable for cash flow",
					priority: "High",
				},
				{
					id: "2",
					point: "Liability Cap",
					rationale: "Unlimited liability is too risky",
					priority: "High",
				},
			]);
			setIsAnalyzing(false);
			toast.success("Contract analysis complete!");
		}, 2500);
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">AI Agent 3 – Contract & Addendum Analyzer</h1>
					<Text className="text-gray-600 mt-1">
						Highlight missing clauses, suggest risky terms, and prepare negotiation points
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate(`${basePath}/ai-super-agents`)}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Configuration
				</Button>
			</div>

			{/* Contract Input */}
			<Card>
				<CardHeader>
					<CardTitle>Contract or Addendum Document</CardTitle>
				</CardHeader>
				<CardContent>
					<Textarea
						placeholder="Paste contract or addendum text here..."
						value={contractData}
						onChange={(e) => setContractData(e.target.value)}
						className="min-h-[300px]"
					/>
					<Button 
						className="mt-4" 
						onClick={handleAnalyze}
						disabled={isAnalyzing}
					>
						{isAnalyzing ? (
							<>
								<Icon icon="solar:refresh-bold-duotone" size={16} className="mr-2 animate-spin" />
								Analyzing...
							</>
						) : (
							<>
								<Icon icon="solar:magnifier-bold-duotone" size={16} className="mr-2" />
								Analyze Contract
							</>
						)}
					</Button>
				</CardContent>
			</Card>

			{/* Missing Clauses */}
			{missingClauses.length > 0 && (
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle>Missing Clauses</CardTitle>
							<Badge variant="warning">{missingClauses.length} missing</Badge>
						</div>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Clause</TableHead>
									<TableHead>Category</TableHead>
									<TableHead>Recommendation</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{missingClauses.map((clause) => (
									<TableRow key={clause.id}>
										<TableCell className="font-medium">{clause.clause}</TableCell>
										<TableCell>{clause.category}</TableCell>
										<TableCell>{clause.recommendation}</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			)}

			{/* Risky Terms */}
			{riskyTerms.length > 0 && (
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle>Risky Terms</CardTitle>
							<Badge variant="destructive">{riskyTerms.length} risks identified</Badge>
						</div>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Term</TableHead>
									<TableHead>Risk</TableHead>
									<TableHead>Suggestion</TableHead>
									<TableHead>Severity</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{riskyTerms.map((term) => (
									<TableRow key={term.id}>
										<TableCell className="font-medium">{term.term}</TableCell>
										<TableCell>{term.risk}</TableCell>
										<TableCell>{term.suggestion}</TableCell>
										<TableCell>
											<Badge 
												variant={
													term.severity === "high" ? "destructive" :
													term.severity === "medium" ? "warning" : "default"
												}
											>
												{term.severity.toUpperCase()}
											</Badge>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			)}

			{/* Negotiation Points */}
			{negotiationPoints.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle>Negotiation Points</CardTitle>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Point</TableHead>
									<TableHead>Rationale</TableHead>
									<TableHead>Priority</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{negotiationPoints.map((point) => (
									<TableRow key={point.id}>
										<TableCell className="font-medium">{point.point}</TableCell>
										<TableCell>{point.rationale}</TableCell>
										<TableCell>
											<Badge variant={point.priority === "High" ? "destructive" : "default"}>
												{point.priority}
											</Badge>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			)}
		</div>
	);
}

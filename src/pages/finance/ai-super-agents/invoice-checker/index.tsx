import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Input } from "@/ui/input";
import { Textarea } from "@/ui/textarea";
import { useNavigate } from "react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { toast } from "sonner";
import { useBasePath } from "@/hooks/use-base-path";

interface Mismatch {
	id: string;
	item: string;
	timesheetValue: string;
	invoiceValue: string;
	discrepancy: string;
	severity: "low" | "medium" | "high";
}

export default function InvoiceCheckerAgent() {
	const navigate = useNavigate();
	const basePath = useBasePath();
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [mismatches, setMismatches] = useState<Mismatch[]>([]);
	const [invoiceData, setInvoiceData] = useState("");
	const [timesheetData, setTimesheetData] = useState("");
	const [generatedResponse, setGeneratedResponse] = useState("");

	const handleAnalyze = async () => {
		if (!invoiceData || !timesheetData) {
			toast.error("Please provide both invoice and timesheet data");
			return;
		}

		setIsAnalyzing(true);
		// Simulate AI analysis
		setTimeout(() => {
			const mockMismatches: Mismatch[] = [
				{
					id: "1",
					item: "Senior Engineer Hours",
					timesheetValue: "160 hours",
					invoiceValue: "180 hours",
					discrepancy: "+20 hours",
					severity: "high",
				},
				{
					id: "2",
					item: "Junior Engineer Hours",
					timesheetValue: "120 hours",
					invoiceValue: "115 hours",
					discrepancy: "-5 hours",
					severity: "low",
				},
				{
					id: "3",
					item: "Project Manager Hours",
					timesheetValue: "80 hours",
					invoiceValue: "90 hours",
					discrepancy: "+10 hours",
					severity: "medium",
				},
			];
			setMismatches(mockMismatches);
			setIsAnalyzing(false);
			toast.success("Analysis complete! Found " + mockMismatches.length + " mismatches");
		}, 2000);
	};

	const handleGenerateResponse = () => {
		if (mismatches.length === 0) {
			toast.error("Please analyze the invoice first");
			return;
		}

		const response = `Dear KECC/WASAC Team,

We have reviewed the invoice and identified the following discrepancies:

${mismatches.map(m => `- ${m.item}: ${m.discrepancy} (${m.severity} priority)`).join('\n')}

We recommend reviewing these items and adjusting the invoice accordingly.

Best regards,
Finance Team`;

		setGeneratedResponse(response);
		toast.success("Response generated successfully");
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">AI Agent 1 – Invoice Checker</h1>
					<Text className="text-gray-600 mt-1">
						Compare timesheet vs MM in invoice, flag mismatches, and generate responses
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate(`${basePath}/ai-super-agents`)}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Configuration
				</Button>
			</div>

			{/* Input Section */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle>Invoice Data (MM)</CardTitle>
					</CardHeader>
					<CardContent>
						<Textarea
							placeholder="Paste invoice data here..."
							value={invoiceData}
							onChange={(e) => setInvoiceData(e.target.value)}
							className="min-h-[200px]"
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Timesheet Data</CardTitle>
					</CardHeader>
					<CardContent>
						<Textarea
							placeholder="Paste timesheet data here..."
							value={timesheetData}
							onChange={(e) => setTimesheetData(e.target.value)}
							className="min-h-[200px]"
						/>
					</CardContent>
				</Card>
			</div>

			{/* Analyze Button */}
			<div className="flex justify-center">
				<Button 
					size="lg" 
					onClick={handleAnalyze}
					disabled={isAnalyzing}
					className="min-w-[200px]"
				>
					{isAnalyzing ? (
						<>
							<Icon icon="solar:refresh-bold-duotone" size={16} className="mr-2 animate-spin" />
							Analyzing...
						</>
					) : (
						<>
							<Icon icon="solar:magnifier-bold-duotone" size={16} className="mr-2" />
							Analyze Invoice
						</>
					)}
				</Button>
			</div>

			{/* Mismatches Table */}
			{mismatches.length > 0 && (
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<CardTitle>Detected Mismatches</CardTitle>
							<Badge variant="destructive">{mismatches.length} issues found</Badge>
						</div>
					</CardHeader>
					<CardContent>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Item</TableHead>
									<TableHead>Timesheet Value</TableHead>
									<TableHead>Invoice Value</TableHead>
									<TableHead>Discrepancy</TableHead>
									<TableHead>Severity</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{mismatches.map((mismatch) => (
									<TableRow key={mismatch.id}>
										<TableCell className="font-medium">{mismatch.item}</TableCell>
										<TableCell>{mismatch.timesheetValue}</TableCell>
										<TableCell>{mismatch.invoiceValue}</TableCell>
										<TableCell>{mismatch.discrepancy}</TableCell>
										<TableCell>
											<Badge 
												variant={
													mismatch.severity === "high" ? "destructive" :
													mismatch.severity === "medium" ? "warning" : "default"
												}
											>
												{mismatch.severity.toUpperCase()}
											</Badge>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</CardContent>
				</Card>
			)}

			{/* Generate Response */}
			{mismatches.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle>Generated Response to KECC/WASAC</CardTitle>
					</CardHeader>
					<CardContent>
						<Textarea
							value={generatedResponse}
							onChange={(e) => setGeneratedResponse(e.target.value)}
							className="min-h-[200px] mb-4"
							placeholder="Click 'Generate Response' to create a response..."
						/>
						<div className="flex gap-2">
							<Button onClick={handleGenerateResponse}>
								<Icon icon="solar:document-add-bold-duotone" size={16} className="mr-2" />
								Generate Response
							</Button>
							<Button variant="outline" onClick={() => navigator.clipboard.writeText(generatedResponse)}>
								<Icon icon="solar:copy-bold-duotone" size={16} className="mr-2" />
								Copy to Clipboard
							</Button>
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}

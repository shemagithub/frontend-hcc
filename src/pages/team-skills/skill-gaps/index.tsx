import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import teamSkillsService from "@/api/services/teamSkillsService";
import { toast } from "sonner";

export default function SkillGapAnalysisPage() {
	const navigate = useNavigate();
	const [skillGaps, setSkillGaps] = useState<any[]>([]);
	const [stats, setStats] = useState<any>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		loadSkillGaps();
	}, []);

	const loadSkillGaps = async () => {
		try {
			setIsLoading(true);
			const response = await teamSkillsService.getSkillGaps();
			if (response.success && response.data) {
				setSkillGaps(response.data);
				setStats(response.stats);
			}
		} catch (error: any) {
			console.error("Error loading skill gaps:", error);
			toast.error("Failed to load skill gaps");
			setSkillGaps([]);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Skill Gap Analysis</h1>
					<Text className="text-gray-600 mt-1">
						Identify missing skills and get recommendations
					</Text>
				</div>
				<Button onClick={() => navigate("/team-skills/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Tabs defaultValue="projects">
				<TabsList>
					<TabsTrigger value="projects">Project Gaps</TabsTrigger>
					<TabsTrigger value="departments">Department Gaps</TabsTrigger>
					<TabsTrigger value="recommendations">Recommendations</TabsTrigger>
				</TabsList>

				<TabsContent value="projects" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Skill Gaps ({skillGaps.length})</CardTitle>
						</CardHeader>
						<CardContent>
							{isLoading ? (
								<div className="text-center py-8 text-muted-foreground">Loading skill gaps...</div>
							) : skillGaps.length === 0 ? (
								<div className="text-center py-8 text-muted-foreground">
									<Icon icon="solar:check-circle-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
									<p>No skill gaps identified. All required skills are available.</p>
								</div>
							) : (
								<div className="space-y-4">
									{skillGaps.map((gap, idx) => (
										<Card key={idx}>
											<CardHeader>
												<div className="flex items-center justify-between">
													<CardTitle>{gap.skillName}</CardTitle>
													<Badge variant={
														gap.severity === 'high' ? 'destructive' :
														gap.severity === 'medium' ? 'secondary' : 'outline'
													}>
														{gap.severity?.toUpperCase()} - Gap: {gap.gap}
													</Badge>
												</div>
											</CardHeader>
											<CardContent className="space-y-3">
												<div>
													<Text className="font-medium mb-2">Category:</Text>
													<Badge variant="outline">{gap.category || 'N/A'}</Badge>
												</div>
												<div className="grid grid-cols-2 gap-4">
													<div>
														<Text className="font-medium mb-2 text-red-600">Required:</Text>
														<Text className="text-2xl font-bold">{gap.required}</Text>
													</div>
													<div>
														<Text className="font-medium mb-2 text-green-600">Available:</Text>
														<Text className="text-2xl font-bold">{gap.available}</Text>
													</div>
												</div>
												<div className="pt-2 border-t">
													<Text className="font-medium">Recommendation:</Text>
													<Text className="text-sm text-muted-foreground">
														{gap.gap > 0 ? 
															`Need ${gap.gap} more employee(s) with ${gap.skillName} skill. Consider training existing staff or hiring.` :
															'No action needed.'
														}
													</Text>
												</div>
											</CardContent>
										</Card>
									))}
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="departments" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Skill Gap Statistics</CardTitle>
						</CardHeader>
						<CardContent>
							{stats && (
								<div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm">Total Gaps</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="text-2xl font-bold">{stats.totalGaps || 0}</div>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm">Critical</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="text-2xl font-bold text-red-600">{stats.criticalGaps || 0}</div>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm">Medium</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="text-2xl font-bold text-yellow-600">{stats.mediumGaps || 0}</div>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="pb-2">
											<CardTitle className="text-sm">Low</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="text-2xl font-bold text-blue-600">{stats.lowGaps || 0}</div>
										</CardContent>
									</Card>
								</div>
							)}
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Skill</TableHead>
										<TableHead>Category</TableHead>
										<TableHead>Required</TableHead>
										<TableHead>Available</TableHead>
										<TableHead>Gap</TableHead>
										<TableHead>Severity</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{skillGaps.map((gap, idx) => (
										<TableRow key={idx}>
											<TableCell className="font-medium">{gap.skillName}</TableCell>
											<TableCell>{gap.category || 'N/A'}</TableCell>
											<TableCell>{gap.required}</TableCell>
											<TableCell>{gap.available}</TableCell>
											<TableCell>
												<Badge variant="destructive">{gap.gap}</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={
													gap.severity === 'high' ? 'destructive' :
													gap.severity === 'medium' ? 'secondary' : 'outline'
												}>
													{gap.severity}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="recommendations" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Recommendations</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<Card>
									<CardHeader>
										<CardTitle className="text-lg">Internal Reassignment</CardTitle>
									</CardHeader>
									<CardContent>
										<Text>GIS specialist available in Engineering department can be reassigned to RWB Infrastructure project.</Text>
									</CardContent>
								</Card>
								<Card>
									<CardHeader>
										<CardTitle className="text-lg">External Consultant</CardTitle>
									</CardHeader>
									<CardContent>
										<Text>Consider hiring ESIA consultant for WASAC Water Supply project to fill skill gap.</Text>
									</CardContent>
								</Card>
								<Card>
									<CardHeader>
										<CardTitle className="text-lg">Training Program</CardTitle>
									</CardHeader>
									<CardContent>
										<Text>Engineering department would benefit from Advanced GIS and BIM Modeling training programs.</Text>
									</CardContent>
								</Card>
							</div>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

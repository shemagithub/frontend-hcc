import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Progress } from "@/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import teamSkillsService from "@/api/services/teamSkillsService";
import { toast } from "sonner";
import { format } from "date-fns";

export default function PerformancePage() {
	const navigate = useNavigate();
	const [performanceData, setPerformanceData] = useState<any[]>([]);
	const [projectFeedback, setProjectFeedback] = useState<any[]>([]);
	const [lessonsLearned, setLessonsLearned] = useState<any[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		loadPerformanceData();
	}, []);

	const loadPerformanceData = async () => {
		try {
			setIsLoading(true);
			const response = await teamSkillsService.getPerformanceOverview();
			if (response) {
				setPerformanceData(response.performanceData || []);
				setProjectFeedback(response.projectFeedback || []);
				setLessonsLearned(response.lessonsLearned || []);
			}
		} catch (error: any) {
			console.error("Error loading performance data:", error);
			toast.error("Failed to load performance data");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Performance & Feedback</h1>
					<Text className="text-gray-600 mt-1">
						Track employee performance, project success rates, and feedback
					</Text>
				</div>
				<Button onClick={() => navigate("/team-skills/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Tabs defaultValue="overview">
				<TabsList>
					<TabsTrigger value="overview">Performance Overview</TabsTrigger>
					<TabsTrigger value="feedback">Project Feedback</TabsTrigger>
					<TabsTrigger value="lessons">Lessons Learned</TabsTrigger>
				</TabsList>

				<TabsContent value="overview" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Employee Performance Summary ({performanceData.length})</CardTitle>
						</CardHeader>
						<CardContent>
							{isLoading ? (
								<div className="text-center py-8 text-muted-foreground">Loading performance data...</div>
							) : performanceData.length === 0 ? (
								<div className="text-center py-8 text-muted-foreground">
									<Icon icon="solar:medal-ribbons-star-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
									<p>No performance data available.</p>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Employee</TableHead>
											<TableHead>Overall Score</TableHead>
											<TableHead>Projects Completed</TableHead>
											<TableHead>On-Time Delivery</TableHead>
											<TableHead>Quality Score</TableHead>
											<TableHead>Reliability</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{performanceData.map((perf) => (
											<TableRow key={perf.id}>
												<TableCell className="font-medium">{perf.employee || 'Unknown'}</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														<Progress value={perf.overallScore || 0} className="w-20" />
														<span className="font-medium">{perf.overallScore || 0}%</span>
													</div>
												</TableCell>
												<TableCell>{perf.projectsCompleted || 0}</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														<Progress value={perf.onTimeDelivery || 0} className="w-20" />
														<span>{perf.onTimeDelivery || 0}%</span>
													</div>
												</TableCell>
												<TableCell>
													<div className="flex items-center gap-2">
														<Progress value={perf.qualityScore || 0} className="w-20" />
														<span>{perf.qualityScore || 0}%</span>
													</div>
												</TableCell>
												<TableCell>
													<Badge variant={perf.reliability === 'High' ? 'success' : perf.reliability === 'Medium' ? 'warning' : 'secondary'}>
														{perf.reliability || 'N/A'}
													</Badge>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="feedback" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Project-Based Feedback ({projectFeedback.length})</CardTitle>
						</CardHeader>
						<CardContent>
							{projectFeedback.length === 0 ? (
								<div className="text-center py-8 text-muted-foreground">
									<Icon icon="solar:chat-dots-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
									<p>No project feedback available.</p>
								</div>
							) : (
								<div className="space-y-4">
									{projectFeedback.map((item, idx) => (
										<Card key={idx}>
											<CardContent className="pt-4">
												<div className="flex items-start justify-between">
													<div className="flex items-start gap-4">
														<Avatar>
															<AvatarFallback>
																{item.employee ? item.employee.split(' ').map((n: string) => n[0]).join('') : 'U'}
															</AvatarFallback>
														</Avatar>
														<div>
															<Text className="font-medium">{item.project || 'Unknown Project'}</Text>
															<Text className="text-sm text-muted-foreground">{item.employee || 'Unknown'}</Text>
															<Text className="mt-2">{item.feedback || 'No feedback provided'}</Text>
															<div className="flex items-center gap-2 mt-2">
																<Text className="text-sm text-muted-foreground">Rating:</Text>
																<div className="flex">
																	{Array.from({ length: item.rating || 0 }).map((_, i) => (
																		<Icon key={i} icon="solar:star-bold-duotone" size={16} className="text-yellow-500" />
																	))}
																</div>
															</div>
														</div>
													</div>
													<Text className="text-sm text-muted-foreground">
														{item.date ? format(new Date(item.date), 'MMM dd, yyyy') : 'N/A'}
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

				<TabsContent value="lessons" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Lessons Learned ({lessonsLearned.length})</CardTitle>
						</CardHeader>
						<CardContent>
							{lessonsLearned.length === 0 ? (
								<div className="text-center py-8 text-muted-foreground">
									<Icon icon="solar:book-2-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
									<p>No lessons learned recorded yet.</p>
								</div>
							) : (
								<div className="space-y-4">
									{lessonsLearned.map((lesson, idx) => (
										<Card key={idx}>
											<CardHeader>
												<CardTitle className="text-lg">{lesson.project || 'Unknown Project'}</CardTitle>
											</CardHeader>
											<CardContent>
												<Text className="text-sm text-muted-foreground whitespace-pre-wrap">
													{lesson.lessonsLearned || 'No lessons learned recorded.'}
												</Text>
												<Text className="text-xs text-muted-foreground mt-2">
													{lesson.date ? format(new Date(lesson.date), 'MMM dd, yyyy') : ''}
												</Text>
											</CardContent>
										</Card>
									))}
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

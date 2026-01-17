import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useParams } from "react-router";
import { useState, useEffect } from "react";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Progress } from "@/ui/progress";
import staffService from "@/api/services/staffService";
import teamSkillsService from "@/api/services/teamSkillsService";
import { toast } from "sonner";

export default function SkillProfileDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [employee, setEmployee] = useState<any>(null);
	const [skills, setSkills] = useState<any[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		if (id) {
			loadEmployeeProfile();
		}
	}, [id]);

	const loadEmployeeProfile = async () => {
		try {
			setIsLoading(true);
			const staffId = parseInt(id || '0');
			const response = await teamSkillsService.getEmployeeInfo(staffId);
			if (response) {
				setEmployee(response.employee);
				setSkills(response.skillProfiles || []);
			} else {
				toast.error("Employee not found");
				navigate("/team-skills/skill-profiles");
			}
		} catch (error: any) {
			console.error("Error loading employee profile:", error);
			toast.error("Failed to load employee profile");
			navigate("/team-skills/skill-profiles");
		} finally {
			setIsLoading(false);
		}
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-muted-foreground">Loading profile...</div>
			</div>
		);
	}

	if (!employee) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-muted-foreground">Employee not found</div>
			</div>
		);
	}


	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-4">
					<Avatar className="h-16 w-16">
						<AvatarFallback className="text-lg">
							{employee.firstName?.[0]}{employee.lastName?.[0]}
						</AvatarFallback>
					</Avatar>
					<div>
						<h1 className="text-3xl font-bold text-gray-900">
							{employee.firstName} {employee.lastName}
						</h1>
						<Text className="text-gray-600 mt-1">
							{employee.role} • {employee.department || 'N/A'} • {employee.experienceYears || 0} years experience
						</Text>
					</div>
				</div>
				<Button onClick={() => navigate("/team-skills/skill-profiles")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Profiles
				</Button>
			</div>

			<Tabs defaultValue="skills">
				<TabsList>
					<TabsTrigger value="skills">Skills</TabsTrigger>
					<TabsTrigger value="certifications">Certifications</TabsTrigger>
					<TabsTrigger value="projects">Past Projects</TabsTrigger>
					<TabsTrigger value="performance">Performance</TabsTrigger>
				</TabsList>

				<TabsContent value="skills" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Skill Profile</CardTitle>
						</CardHeader>
						<CardContent>
							{skills.length > 0 ? (
								<div className="space-y-4">
									{skills.map((skill, idx) => (
										<Card key={idx}>
											<CardContent className="pt-4">
												<div className="flex items-start justify-between">
													<div className="flex-1">
														<Text className="font-semibold text-lg">{skill.skillName}</Text>
														<Text className="text-sm text-muted-foreground">{skill.skillCategory || 'N/A'}</Text>
														<div className="flex items-center gap-4 mt-3">
															<Badge variant={
																skill.level >= 4 ? 'default' :
																skill.level >= 3 ? 'secondary' :
																skill.level >= 2 ? 'outline' : 'outline'
															}>
																{skill.levelLabel || `Level ${skill.level}`}
															</Badge>
															<Text className="text-sm text-muted-foreground">
																{skill.yearsExperience || 0} years experience
															</Text>
														</div>
														{skill.pastProjects && skill.pastProjects.length > 0 && (
															<div className="mt-3">
																<Text className="text-sm font-medium mb-2">Used in Projects:</Text>
																<div className="flex flex-wrap gap-2">
																	{skill.pastProjects.map((project: string, i: number) => (
																		<Badge key={i} variant="secondary">{project}</Badge>
																	))}
																</div>
															</div>
														)}
														{skill.certifications && skill.certifications.length > 0 && (
															<div className="mt-3">
																<Text className="text-sm font-medium mb-2">Certifications:</Text>
																<div className="flex flex-wrap gap-2">
																	{skill.certifications.map((cert: string, i: number) => (
																		<Badge key={i} variant="outline">{cert}</Badge>
																	))}
																</div>
															</div>
														)}
													</div>
												</div>
											</CardContent>
										</Card>
									))}
								</div>
							) : (
								<Text className="text-muted-foreground">No skills found for this employee</Text>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="certifications" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Certifications & Licenses</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								{['Water Quality Certification', 'Project Management Professional'].map((cert, idx) => (
									<div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
										<div>
											<Text className="font-medium">{cert}</Text>
											<Text className="text-sm text-muted-foreground">Issued: 2022-01-15 • Expires: 2025-01-15</Text>
										</div>
										<Badge variant="outline">Valid</Badge>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="projects" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Past Projects</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								{['WASAC Project', 'RWB Assessment', 'REMA Impact Study'].map((project, idx) => (
									<div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
										<div>
											<Text className="font-medium">{project}</Text>
											<Text className="text-sm text-muted-foreground">Completed: 2023-12-31</Text>
										</div>
										<Badge variant="success">Completed</Badge>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="performance" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Performance Summary</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<div className="flex items-center justify-between mb-2">
									<Text className="font-medium">Overall Performance</Text>
									<Text className="font-bold">92%</Text>
								</div>
								<Progress value={92} />
							</div>
							<div>
								<div className="flex items-center justify-between mb-2">
									<Text className="font-medium">On-Time Delivery</Text>
									<Text className="font-bold">95%</Text>
								</div>
								<Progress value={95} />
							</div>
							<div>
								<div className="flex items-center justify-between mb-2">
									<Text className="font-medium">Quality Score</Text>
									<Text className="font-bold">90%</Text>
								</div>
								<Progress value={90} />
							</div>
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

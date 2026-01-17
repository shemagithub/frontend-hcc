import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Input } from "@/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import staffService from "@/api/services/staffService";
import teamSkillsService from "@/api/services/teamSkillsService";
import skillProfileService from "@/api/services/skillProfileService";
import { toast } from "sonner";

interface SkillProfile {
	id: number;
	employeeName: string;
	email: string;
	role: string;
	department: string;
	skills: Array<{
		category: string;
		skill: string;
		level: 'Junior' | 'Intermediate' | 'Senior' | 'Expert';
		yearsExperience: number;
		certifications?: string[];
		pastProjects?: string[];
	}>;
	experienceYears: number;
	certifications: string[];
}

export default function SkillProfilesPage() {
	const navigate = useNavigate();
	const [profiles, setProfiles] = useState<SkillProfile[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");

	useEffect(() => {
		loadSkillProfiles();
	}, []);

	const loadSkillProfiles = async () => {
		try {
			setIsLoading(true);
			// Get team overview to get employee list with skills
			const teamResponse = await teamSkillsService.getTeamOverview();
			if (teamResponse.success && teamResponse.data) {
				// Transform team members to skill profiles format
				const profilesData = teamResponse.data.map((member: any) => ({
					id: member.id || member.dbId,
					employeeName: `${member.firstName || ''} ${member.lastName || ''}`.trim(),
					email: member.email || '',
					role: member.role || '',
					department: member.department || 'N/A',
					skills: member.skills || [],
					experienceYears: member.skills?.reduce((sum: number, s: any) => sum + (s.yearsExperience || 0), 0) || 0,
					certifications: member.skills?.flatMap((s: any) => s.certifications || []) || [],
				}));
				setProfiles(profilesData);
			}
		} catch (error: any) {
			console.error("Error loading skill profiles:", error);
			toast.error("Failed to load skill profiles");
			setProfiles([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredProfiles = profiles.filter(profile =>
		!searchTerm ||
		profile.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
		profile.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
		profile.role.toLowerCase().includes(searchTerm.toLowerCase())
	);

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Skill Profiles</h1>
					<Text className="text-gray-600 mt-1">
						Detailed skill profiles for each employee
					</Text>
				</div>
				<Button onClick={() => navigate("/team-skills/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Search */}
			<Card>
				<CardContent className="pt-6">
					<Input
						placeholder="Search by name, email, or role..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
					/>
				</CardContent>
			</Card>

			{/* Skill Profiles */}
			{isLoading ? (
				<div className="text-center py-8 text-muted-foreground">Loading skill profiles...</div>
			) : filteredProfiles.length === 0 ? (
				<div className="text-center py-8 text-muted-foreground">
					<Icon icon="solar:user-id-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
					<p>No skill profiles found.</p>
				</div>
			) : (
				<div className="space-y-4">
					{filteredProfiles.map((profile) => (
						<Card key={profile.id}>
							<CardHeader>
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-4">
										<Avatar>
											<AvatarFallback>
												{profile.employeeName.split(' ').map(n => n[0]).join('')}
											</AvatarFallback>
										</Avatar>
										<div>
											<CardTitle>{profile.employeeName}</CardTitle>
											<Text className="text-sm text-muted-foreground">
												{profile.role} • {profile.department} • {profile.experienceYears} years experience
											</Text>
										</div>
									</div>
									<Button
										variant="outline"
										size="sm"
										onClick={() => navigate(`/team-skills/skill-profiles/${profile.id}`)}
									>
										View Full Profile
									</Button>
								</div>
							</CardHeader>
							<CardContent>
								<Tabs defaultValue="skills">
									<TabsList>
										<TabsTrigger value="skills">Skills</TabsTrigger>
										<TabsTrigger value="certifications">Certifications</TabsTrigger>
										<TabsTrigger value="projects">Past Projects</TabsTrigger>
									</TabsList>
									<TabsContent value="skills" className="mt-4">
										<div className="space-y-3">
											{profile.skills && profile.skills.length > 0 ? (
												profile.skills.map((skill: any, idx: number) => (
													<div key={idx} className="flex items-center justify-between p-3 border rounded-lg">
														<div>
															<Text className="font-medium">
																{typeof skill === 'string' ? skill : skill.skillName || 'Unknown Skill'}
															</Text>
															<Text className="text-sm text-muted-foreground">
																{typeof skill === 'object' ? (skill.skillCategory || skill.category || 'N/A') : 'N/A'}
															</Text>
														</div>
														<div className="flex items-center gap-3">
															<Badge variant={
																(typeof skill === 'object' && skill.level >= 4) ? 'default' :
																(typeof skill === 'object' && skill.level >= 3) ? 'secondary' :
																(typeof skill === 'object' && skill.level >= 2) ? 'outline' : 'outline'
															}>
																{typeof skill === 'object' && skill.levelLabel ? skill.levelLabel :
																 typeof skill === 'object' ? `Level ${skill.level}` :
																 typeof skill === 'string' ? 'Unknown' : 'Unknown'}
															</Badge>
															<Text className="text-sm text-muted-foreground">
																{typeof skill === 'object' ? (skill.yearsExperience || 0) : 0} years
															</Text>
														</div>
													</div>
												))
											) : (
												<Text className="text-muted-foreground">No skills listed</Text>
											)}
										</div>
									</TabsContent>
									<TabsContent value="certifications" className="mt-4">
										<div className="space-y-2">
											{profile.certifications.length > 0 ? (
												profile.certifications.map((cert, idx) => (
													<Badge key={idx} variant="outline" className="mr-2">
														{cert}
													</Badge>
												))
											) : (
												<Text className="text-muted-foreground">No certifications listed</Text>
											)}
										</div>
									</TabsContent>
									<TabsContent value="projects" className="mt-4">
										<div className="space-y-2">
											{profile.skills && profile.skills.length > 0 && profile.skills.some((s: any) => s.pastProjects && s.pastProjects.length > 0) ? (
												profile.skills.flatMap((s: any) => s.pastProjects || []).map((project: string, idx: number) => (
													<Badge key={idx} variant="secondary" className="mr-2">
														{project}
													</Badge>
												))
											) : (
												<Text className="text-muted-foreground">No past projects listed</Text>
											)}
										</div>
									</TabsContent>
								</Tabs>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}

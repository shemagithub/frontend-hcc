import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { ExternalLink } from "lucide-react";
import { Text } from "@/ui/typography";
import { Badge } from "@/ui/badge";
import { Progress } from "@/ui/progress";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import teamSkillsService, { type EmployeeTeamsInfo } from "@/api/services/teamSkillsService";
import { useStaffInfo } from "@/store/staffStore";

interface EmployeeTeamSkillsBridgeProps {
	staffId?: number;
	showFullCard?: boolean;
}

export default function EmployeeTeamSkillsBridge({ 
	staffId, 
	showFullCard = false 
}: EmployeeTeamSkillsBridgeProps) {
	const navigate = useNavigate();
	const staff = useStaffInfo();
	const [employeeInfo, setEmployeeInfo] = useState<any>(null);
	const [teamInfo, setTeamInfo] = useState<EmployeeTeamsInfo | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	
	const targetStaffId = staffId || staff?.id || staff?.dbId;

	useEffect(() => {
		if (targetStaffId) {
			loadEmployeeInfo();
			loadEmployeeTeams();
		}
	}, [targetStaffId]);

	const loadEmployeeInfo = async () => {
		if (!targetStaffId) return;
		
		try {
			setIsLoading(true);
			const response = await teamSkillsService.getEmployeeInfo(targetStaffId);
			setEmployeeInfo(response);
		} catch (error: any) {
			console.error("Error loading employee info:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const loadEmployeeTeams = async () => {
		if (!targetStaffId) return;

		try {
			const response = await teamSkillsService.getEmployeeTeams(targetStaffId);
			setTeamInfo(response);
		} catch (error: any) {
			console.error("Error loading employee teams:", error);
		}
	};

	if (!targetStaffId) {
		return null;
	}

	const stats = employeeInfo?.stats || {};
	const skillProfiles = employeeInfo?.skillProfiles || [];
	const primaryTeam = teamInfo?.teams?.[0];

	if (showFullCard) {
		return (
			<Card className="border-purple-200 bg-purple-50/50">
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2">
							<Icon icon="solar:diagram-bold-duotone" size={20} className="text-purple-600" />
							Team Skills Profile
						</CardTitle>
						<Button
							variant="outline"
							size="sm"
							onClick={() => {
								if (targetStaffId) {
									window.open(`/team-skills/employees/${targetStaffId}`, '_blank');
								}
							}}
						>
							<ExternalLink className="mr-2 h-3.5 w-3.5" />
							View Full Profile
						</Button>
					</div>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="text-center py-4 text-muted-foreground">Loading skills profile...</div>
					) : (
						<div className="space-y-4">
							<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
								<div>
									<Text className="text-sm text-muted-foreground">Total Skills</Text>
									<Text className="text-2xl font-bold text-purple-600">{stats.totalSkills || 0}</Text>
								</div>
								<div>
									<Text className="text-sm text-muted-foreground">Active Projects</Text>
									<Text className="text-2xl font-bold text-green-600">{stats.activeProjects || 0}</Text>
								</div>
								<div>
									<Text className="text-sm text-muted-foreground">Task Completion</Text>
									<Text className="text-2xl font-bold text-blue-600">
										{stats.completedTasks || 0} / {stats.totalTasks || 0}
									</Text>
								</div>
								<div>
									<Text className="text-sm text-muted-foreground">Availability</Text>
									<div className="flex items-center gap-2">
										<Progress value={stats.averageAvailability || 100} className="w-20" />
										<Text className="text-2xl font-bold text-orange-600">
											{Math.round(stats.averageAvailability || 100)}%
										</Text>
									</div>
								</div>
							</div>

							{primaryTeam && (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4 mt-2">
									<div>
										<Text className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
											Team & Project
										</Text>
										<Text className="text-sm font-semibold mt-1">
											{primaryTeam.teamName}{" "}
											<Badge variant="outline" className="ml-2 text-[11px]">
												{primaryTeam.role === "leader" ? "Team Leader" : "Member"}
											</Badge>
										</Text>
										{primaryTeam.projectName && (
											<Text className="text-xs text-muted-foreground mt-1">
												Project: {primaryTeam.projectName}
												{primaryTeam.projectCode ? ` (${primaryTeam.projectCode})` : ""}
											</Text>
										)}
										{primaryTeam.projectClient && (
											<Text className="text-xs text-muted-foreground">
												Client: {primaryTeam.projectClient}
											</Text>
										)}
									</div>
									<div>
										<Text className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
											Team Leader
										</Text>
										{primaryTeam.leader ? (
											<div className="mt-1">
												<Text className="text-sm font-semibold">
													{primaryTeam.leader.firstName} {primaryTeam.leader.lastName}
												</Text>
												<Text className="text-xs text-muted-foreground">
													{primaryTeam.leader.position || "Team Leader"}
												</Text>
												<Text className="text-xs text-muted-foreground">
													{primaryTeam.leader.email}
												</Text>
											</div>
										) : (
											<Text className="text-xs text-muted-foreground mt-1">
												No leader assigned yet.
											</Text>
										)}
									</div>
								</div>
							)}
						</div>
					)}
				</CardContent>
			</Card>
		);
	}

	return (
		<div className="flex items-center gap-2 p-2 border rounded-lg hover:bg-gray-50">
			<Icon icon="solar:diagram-bold-duotone" size={20} className="text-purple-600" />
			<div className="flex-1">
				<Text className="text-sm font-medium">Skills Profile</Text>
				<Text className="text-xs text-muted-foreground">
					{stats.totalSkills || 0} skills • {stats.activeProjects || 0} active projects
				</Text>
			</div>
			<Button
				variant="ghost"
				size="sm"
				onClick={() => {
					if (targetStaffId) {
                        window.open(`/team-skills/employees/${targetStaffId}`, '_blank');
                    }
				}}
			>
				<ExternalLink className="h-3.5 w-3.5" />
			</Button>
		</div>
	);
}

import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { Progress } from "@/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Checkbox } from "@/ui/checkbox";
import { ScrollArea } from "@/ui/scroll-area";
import { Textarea } from "@/ui/textarea";

import projectService, { type Project } from "@/api/services/projectService";
import staffService, { type StaffUser } from "@/api/services/staffService";
import teamService, { type TeamEntity } from "@/api/services/teamService";
import { useCurrencyFormat } from "@/hooks/use-currency-format";
import { useStaffInfo } from "@/store/staffStore";

export default function TeamSkillsProjectDetailPage() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { formatCurrency } = useCurrencyFormat();
	const staff = useStaffInfo();
	const [project, setProject] = useState<Project | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	const [teamLoading, setTeamLoading] = useState(false);
	const [teamSaving, setTeamSaving] = useState(false);
	const [staffOptions, setStaffOptions] = useState<StaffUser[]>([]);
	const [existingTeam, setExistingTeam] = useState<TeamEntity | null>(null);
	const [teamName, setTeamName] = useState("");
	const [teamDescription, setTeamDescription] = useState("");
	const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);
	const [leaderId, setLeaderId] = useState<number | null>(null);

	useEffect(() => {
		if (id) {
			loadProject();
		}
	}, [id]);

	const loadProject = async () => {
		try {
			setIsLoading(true);
			const response = await projectService.getProjectById(id || '');
			if (response.success && response.data) {
				setProject(response.data);
				await loadTeamAndStaff(response.data);
			} else {
				toast.error("Project not found");
				navigate("/team-skills/projects");
			}
		} catch (error: any) {
			console.error("Error loading project:", error);
			toast.error("Failed to load project");
			navigate("/team-skills/projects");
		} finally {
			setIsLoading(false);
		}
	};

	const loadTeamAndStaff = async (projectData: Project) => {
		try {
			setTeamLoading(true);

			// Load active staff as potential team members
			const staffResponse = await staffService.getStaffList({ status: "active", limit: 200 });
			const staffList = (staffResponse as any)?.staff || [];
			setStaffOptions(staffList);

			// Load existing team for this project, if any
			const projectNumericId = projectData.dbId || Number(projectData.id);
			if (projectNumericId) {
				const teams = await teamService.getTeams({ projectId: projectNumericId });
				if (teams && teams.length > 0) {
					const team = teams[0];
					setExistingTeam(team);
					setTeamName(team.name || `${projectData.name} Core Team`);
					setTeamDescription((team as any).description || "");

					const members = (team as any).members || [];
					const memberIds = members
						.map((m: any) => m.staffId || m.id)
						.filter((val: unknown): val is number => typeof val === "number");
					setSelectedMemberIds(memberIds);

					const leaderFromMembers = members.find((m: any) => m.role === "leader");
					const leaderCandidate =
						leaderFromMembers?.staffId ||
						leaderFromMembers?.id ||
						(team as any).leaderId;
					setLeaderId(
						typeof leaderCandidate === "number" ? leaderCandidate : null,
					);
				} else {
					// Initialize defaults when no team exists yet
					setExistingTeam(null);
					setTeamName(`${projectData.name} Core Team`);
					setTeamDescription("");

					// If the logged-in staff is available in the list, preselect them
					if (staff && staff.id) {
						setSelectedMemberIds([staff.id]);
						setLeaderId(staff.id);
					}
				}
			}
		} catch (error: any) {
			console.error("Error loading team & resources:", error);
			toast.error("Failed to load team & resources for this project");
		} finally {
			setTeamLoading(false);
		}
	};

	const handleToggleMember = (staffId: number) => {
		setSelectedMemberIds((prev) => {
			if (prev.includes(staffId)) {
				// Remove member
				const updated = prev.filter((id) => id !== staffId);
				// If removed member was leader, clear leaderId
				if (leaderId === staffId) {
					setLeaderId(updated.length > 0 ? updated[0] : null);
				}
				return updated;
			}
			// Add member
			const updated = [...prev, staffId];
			// If no leader yet, set this member as leader
			if (!leaderId) {
				setLeaderId(staffId);
			}
			return updated;
		});
	};

	const handleSaveTeam = async () => {
		if (!project) return;

		if (selectedMemberIds.length === 0) {
			toast.error("Please select at least one team member");
			return;
		}

		if (!leaderId) {
			toast.error("Please select a team leader");
			return;
		}

		try {
			setTeamSaving(true);

			const projectNumericId = project.dbId || Number(project.id);
			const payload = {
				name: teamName || `${project.name} Core Team`,
				projectId: projectNumericId,
				leaderId,
				description: teamDescription || undefined,
				memberIds: selectedMemberIds,
			};

			let savedTeam: TeamEntity;
			if (existingTeam && existingTeam.id) {
				savedTeam = await teamService.updateTeam(existingTeam.id, payload);
				toast.success("Team updated successfully");
			} else {
				savedTeam = await teamService.createTeam(payload);
				toast.success("Team created successfully");
			}

			setExistingTeam(savedTeam);

			const members = (savedTeam as any).members || [];
			const memberIds = members
				.map((m: any) => m.staffId || m.id)
				.filter((val: unknown): val is number => typeof val === "number");
			setSelectedMemberIds(memberIds);

			const leaderFromMembers = members.find((m: any) => m.role === "leader");
			const leaderCandidate =
				leaderFromMembers?.staffId ||
				leaderFromMembers?.id ||
				(savedTeam as any).leaderId;
			setLeaderId(
				typeof leaderCandidate === "number" ? leaderCandidate : leaderId,
			);
		} catch (error: any) {
			console.error("Error saving team:", error);
			toast.error(error.message || "Failed to save team");
		} finally {
			setTeamSaving(false);
		}
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-muted-foreground">Loading project...</div>
			</div>
		);
	}

	if (!project) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-muted-foreground">Project not found</div>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">
						{project.name || "Unnamed Project"}
					</h1>
					<Text className="text-gray-600 mt-1">
						Project details, team and resources
					</Text>
				</div>
				<Button onClick={() => navigate("/team-skills/projects")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Projects
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Project Information</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<Text variant="caption" className="text-muted-foreground">
								Client
							</Text>
							<Text className="font-medium">{project.client || "N/A"}</Text>
						</div>
						<div>
							<Text variant="caption" className="text-muted-foreground">
								Status
							</Text>
							<Badge
								variant={
									project.status === "completed"
										? "success"
										: project.status === "ongoing"
											? "default"
											: project.status === "overdue"
												? "destructive"
												: "secondary"
								}
							>
								{project.status || "Unknown"}
							</Badge>
						</div>
						<div>
							<Text variant="caption" className="text-muted-foreground">
								Progress
							</Text>
							<div className="flex items-center gap-2">
								<Progress value={project.progress || 0} className="w-32" />
								<Text className="text-sm">{project.progress || 0}%</Text>
							</div>
						</div>
						<div>
							<Text variant="caption" className="text-muted-foreground">
								Budget
							</Text>
							<Text className="font-medium">
								{project.budget ? formatCurrency(project.budget) : "N/A"}
							</Text>
						</div>
					</div>
					{project.description && (
						<div>
							<Text variant="caption" className="text-muted-foreground">
								Description
							</Text>
							<Text>{project.description}</Text>
						</div>
					)}
				</CardContent>
			</Card>

			<Card>
				<CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
					<div>
						<CardTitle>Team & Resources</CardTitle>
						<Text className="text-sm text-muted-foreground mt-1">
							Define the core team for this project and assign a team leader. Team
							leaders will be redirected to the Team Skills control panel when
							they log in.
						</Text>
					</div>
					<Button
						onClick={handleSaveTeam}
						disabled={teamSaving || teamLoading}
					>
						{teamSaving ? "Saving..." : existingTeam ? "Update Team" : "Create Team"}
					</Button>
				</CardHeader>
				<CardContent className="space-y-4">
					{teamLoading ? (
						<div className="text-sm text-muted-foreground">
							Loading team & resources...
						</div>
					) : (
						<>
							<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
								<div className="md:col-span-1 space-y-3">
									<div>
										<Text variant="caption" className="text-muted-foreground">
											Team name
										</Text>
										<input
											className="mt-1 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
											value={teamName}
											onChange={(e) => setTeamName(e.target.value)}
											placeholder="e.g. Project Alpha Core Team"
										/>
									</div>
									<div>
										<Text variant="caption" className="text-muted-foreground">
											Team leader
										</Text>
										<Select
											value={leaderId ? String(leaderId) : ""}
											onValueChange={(value) => setLeaderId(Number(value))}
										>
											<SelectTrigger className="mt-1">
												<SelectValue placeholder="Select leader from team members" />
											</SelectTrigger>
											<SelectContent>
												{staffOptions
													.filter((s) => selectedMemberIds.includes(s.id))
													.map((member) => (
														<SelectItem key={member.id} value={String(member.id)}>
															{member.firstName} {member.lastName} ({member.position})
														</SelectItem>
													))}
											</SelectContent>
										</Select>
									</div>
									<div>
										<Text variant="caption" className="text-muted-foreground">
											Notes / description
										</Text>
										<Textarea
											className="mt-1"
											rows={4}
											value={teamDescription}
											onChange={(e) => setTeamDescription(e.target.value)}
											placeholder="Add any notes about this team's responsibilities or focus areas."
										/>
									</div>
								</div>

								<div className="md:col-span-2">
									<Text variant="caption" className="text-muted-foreground mb-2 block">
										Select team members (from all active staff)
									</Text>
									<div className="border rounded-md h-64">
										<ScrollArea className="h-64 p-2">
											{staffOptions.length === 0 ? (
												<div className="text-sm text-muted-foreground px-2 py-4">
													No active staff found.
												</div>
											) : (
												<div className="space-y-2">
													{staffOptions.map((member) => {
														const checked = selectedMemberIds.includes(member.id);
														const isLeader = leaderId === member.id;
														return (
															<label
																key={member.id}
																className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-muted cursor-pointer"
															>
																<div className="flex items-center gap-2">
																	<Checkbox
																		checked={checked}
																		onCheckedChange={() =>
																			handleToggleMember(member.id)
																		}
																	/>
																	<div className="flex flex-col">
																		<span className="text-sm font-medium">
																			{member.firstName} {member.lastName}
																		</span>
																		<span className="text-xs text-muted-foreground">
																			{member.position} · {member.department}
																		</span>
																	</div>
																</div>
																{isLeader && (
																	<Badge variant="outline" className="text-xs">
																		Leader
																	</Badge>
																)}
															</label>
														);
													})}
												</div>
											)}
										</ScrollArea>
									</div>
								</div>
							</div>
						</>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

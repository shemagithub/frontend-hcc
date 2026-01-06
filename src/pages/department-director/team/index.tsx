import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState, useEffect } from "react";
import { Progress } from "@/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Input } from "@/ui/input";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";
import staffService, { type StaffUser } from "@/api/services/staffService";
import { toast } from "sonner";

// Mock skill coverage - will be calculated from real data later
const skillCoverage = [
	{ skill: "Engineering", coverage: 85, members: 3, needed: 1 },
	{ skill: "Project Management", coverage: 75, members: 2, needed: 1 },
	{ skill: "Design", coverage: 80, members: 2, needed: 1 },
];

export default function TeamPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const { departmentId, departmentName, hasDepartment } = useCurrentUserDepartment();
	const [searchTerm, setSearchTerm] = useState("");
	const [teamMembers, setTeamMembers] = useState<StaffUser[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/workload')) return 'workload';
		if (location.pathname.includes('/availability')) return 'availability';
		if (location.pathname.includes('/skills')) return 'skills';
		return 'overview';
	});

	useEffect(() => {
		loadTeamData();
	}, [departmentId, departmentName, location.key]);

	const loadTeamData = async () => {
		try {
			setIsLoading(true);
			
			// Build query params with department filtering
			const params: any = { limit: 1000 };
			
			// Add department filtering if user has a department assigned
			if (hasDepartment && departmentId) {
				params.department = departmentId.toString();
			}
			
			const response = await staffService.getStaffList(params);
			if (response && response.staff) {
				setTeamMembers(Array.isArray(response.staff) ? response.staff : []);
			} else if (Array.isArray(response)) {
				setTeamMembers(response);
			} else {
				setTeamMembers([]);
			}
		} catch (error: any) {
			console.error("Error loading team data:", error);
			toast.error("Failed to load team data");
			setTeamMembers([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredMembers = teamMembers.filter(m => {
		if (!searchTerm) return true;
		const search = searchTerm.toLowerCase();
		const fullName = `${m.firstName || ''} ${m.lastName || ''}`.toLowerCase();
		const position = (m.position || m.role || '').toLowerCase();
		return fullName.includes(search) || position.includes(search);
	});

	// Calculate statistics
	const totalMembers = teamMembers.length;
	const activeMembers = teamMembers.filter(m => m.status === 'active').length;
	const availableMembers = teamMembers.filter(m => m.status === 'active').length; // Using active as available for now
	const averageWorkload = 75; // Mock workload - can be calculated from tasks later

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Team & Resources</h1>
					<Text className="text-gray-600 mt-1">
						Manage team members, workload distribution, and resource allocation
					</Text>
				</div>
				<Button onClick={() => navigate("/department-director/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Team Members</CardTitle>
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{totalMembers}</div>
						<Text variant="body2" className="text-muted-foreground">
							{activeMembers} active staff
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Available</CardTitle>
						<Icon icon="solar:check-circle-bold-duotone" size={20} className="text-green-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{availableMembers}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Ready for assignment
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Workload</CardTitle>
						<Icon icon="solar:chart-2-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">
							{averageWorkload}%
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Across all members
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Skill Gaps</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{skillCoverage.filter(s => s.needed > 0).length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Need attention
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardTitle>Team Management</CardTitle>
						<Input
							placeholder="Search team members..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="w-64"
						/>
					</div>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="overview">Team Overview</TabsTrigger>
							<TabsTrigger value="workload">Workload Distribution</TabsTrigger>
							<TabsTrigger value="availability">Staff Availability</TabsTrigger>
							<TabsTrigger value="skills">Skill Coverage</TabsTrigger>
						</TabsList>

						<TabsContent value="overview" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-12">
									<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
									<Text className="ml-3">Loading team members...</Text>
								</div>
							) : filteredMembers.length === 0 ? (
								<div className="text-center py-12 text-muted-foreground">
									<Icon icon="solar:users-group-rounded-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
									<Text>No team members found.</Text>
									{!hasDepartment && (
										<Text variant="body2" className="mt-2">
											You need to be assigned to a department to view team members.
										</Text>
									)}
								</div>
							) : (
								<div className="space-y-4">
									{filteredMembers.map((member) => (
										<div key={member.id} className="flex items-center justify-between p-4 rounded-lg border">
											<div className="flex items-center gap-4 flex-1">
												<Avatar className="h-12 w-12">
													<AvatarFallback>
														{member.firstName?.[0] || ''}{member.lastName?.[0] || ''}
													</AvatarFallback>
												</Avatar>
												<div className="flex-1">
													<Text className="font-semibold text-lg">
														{member.firstName} {member.lastName}
													</Text>
													<Text variant="body2" className="text-muted-foreground">
														{member.position || member.role || "Staff"} • {member.email || "No email"}
													</Text>
													{member.phone && (
														<Text variant="body2" className="text-muted-foreground">
															{member.phone}
														</Text>
													)}
												</div>
											</div>
											<div className="flex items-center gap-4">
												<div className="text-right">
													<Text variant="body2" className="text-muted-foreground">Status</Text>
													<Badge variant={member.status === "active" ? "default" : "secondary"}>
														{member.status || "N/A"}
													</Badge>
												</div>
												<Button variant="ghost" size="sm">
													<Icon icon="solar:user-id-bold-duotone" size={16} />
												</Button>
											</div>
										</div>
									))}
								</div>
							)}
						</TabsContent>

						<TabsContent value="workload" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-12">
									<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
									<Text className="ml-3">Loading workload data...</Text>
								</div>
							) : filteredMembers.length === 0 ? (
								<div className="text-center py-12 text-muted-foreground">
									<Text>No team members found.</Text>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Team Member</TableHead>
											<TableHead>Position</TableHead>
											<TableHead>Email</TableHead>
											<TableHead>Status</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredMembers.map((member) => (
											<TableRow key={member.id}>
												<TableCell className="font-medium">
													{member.firstName} {member.lastName}
												</TableCell>
												<TableCell>{member.position || member.role || "N/A"}</TableCell>
												<TableCell>{member.email || "N/A"}</TableCell>
												<TableCell>
													<Badge variant={member.status === "active" ? "default" : "secondary"}>
														{member.status || "N/A"}
													</Badge>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</TabsContent>

						<TabsContent value="availability" className="mt-4">
							{isLoading ? (
								<div className="flex items-center justify-center py-12">
									<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
									<Text className="ml-3">Loading availability data...</Text>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<Card>
										<CardHeader>
											<CardTitle>Active Staff</CardTitle>
										</CardHeader>
										<CardContent>
											{filteredMembers.filter(m => m.status === 'active').length === 0 ? (
												<div className="text-center py-8 text-muted-foreground">
													<Text>No active staff found.</Text>
												</div>
											) : (
												<div className="space-y-2">
													{filteredMembers.filter(m => m.status === 'active').map((member) => (
														<div key={member.id} className="flex items-center justify-between p-2 rounded border">
															<div className="flex items-center gap-2">
																<Avatar className="h-8 w-8">
																	<AvatarFallback className="text-xs">
																		{member.firstName?.[0] || ''}{member.lastName?.[0] || ''}
																	</AvatarFallback>
																</Avatar>
																<Text className="text-sm font-medium">
																	{member.firstName} {member.lastName}
																</Text>
															</div>
															<Badge variant="default">Active</Badge>
														</div>
													))}
												</div>
											)}
										</CardContent>
									</Card>

									<Card>
										<CardHeader>
											<CardTitle>Inactive Staff</CardTitle>
										</CardHeader>
										<CardContent>
											{filteredMembers.filter(m => m.status !== 'active').length === 0 ? (
												<div className="text-center py-8 text-muted-foreground">
													<Text>No inactive staff found.</Text>
												</div>
											) : (
												<div className="space-y-2">
													{filteredMembers.filter(m => m.status !== 'active').map((member) => (
														<div key={member.id} className="flex items-center justify-between p-2 rounded border">
															<div className="flex items-center gap-2">
																<Avatar className="h-8 w-8">
																	<AvatarFallback className="text-xs">
																		{member.firstName?.[0] || ''}{member.lastName?.[0] || ''}
																	</AvatarFallback>
																</Avatar>
																<Text className="text-sm font-medium">
																	{member.firstName} {member.lastName}
																</Text>
															</div>
															<Badge variant="secondary">{member.status || "Inactive"}</Badge>
														</div>
													))}
												</div>
											)}
										</CardContent>
									</Card>
								</div>
							)}
						</TabsContent>

						<TabsContent value="skills" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Skill</TableHead>
										<TableHead>Coverage</TableHead>
										<TableHead>Members</TableHead>
										<TableHead>Needed</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{skillCoverage.map((skill, index) => (
										<TableRow key={index}>
											<TableCell className="font-medium">{skill.skill}</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Progress value={skill.coverage} className="w-32 h-2" />
													<span>{skill.coverage}%</span>
												</div>
											</TableCell>
											<TableCell>{skill.members}</TableCell>
											<TableCell>{skill.needed}</TableCell>
											<TableCell>
												<Badge variant={skill.needed > 0 ? "destructive" : "default"}>
													{skill.needed > 0 ? "Gap" : "Adequate"}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


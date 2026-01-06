import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Progress } from "@/ui/progress";
import { Avatar, AvatarFallback } from "@/ui/avatar";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";

// Mock data
const mockTeamMembers = [
	{ id: 1, name: "Dr. Sarah Johnson", role: "Senior Engineer", project: "WASAC Water Supply", workload: 85, availability: "Available", skills: ["Water Engineering", "Design"], email: "sarah.johnson@hcc.com" },
	{ id: 2, name: "Eng. Michael Brown", role: "Project Manager", project: "RWB Infrastructure", workload: 95, availability: "Busy", skills: ["Project Management", "Infrastructure"], email: "michael.brown@hcc.com" },
	{ id: 3, name: "Dr. Emily Davis", role: "ESIA Specialist", project: "REMA Impact Study", workload: 70, availability: "Available", skills: ["ESIA", "Environmental"], email: "emily.davis@hcc.com" },
	{ id: 4, name: "Eng. David Wilson", role: "Design Engineer", project: "Water Treatment Plant", workload: 90, availability: "Busy", skills: ["Design", "Water Treatment"], email: "david.wilson@hcc.com" },
];

const resourceAllocation = [
	{ project: "WASAC Water Supply", engineers: 2, specialists: 1, total: 3, utilization: 75 },
	{ project: "RWB Infrastructure", engineers: 1, specialists: 2, total: 3, utilization: 85 },
	{ project: "REMA Impact Study", engineers: 1, specialists: 1, total: 2, utilization: 70 },
];

const skillGaps = [
	{ skill: "Water Engineering", needed: 1, available: 2, gap: 0 },
	{ skill: "ESIA", needed: 1, available: 1, gap: 0 },
	{ skill: "Supervision", needed: 1, available: 0, gap: 1 },
];

export default function TeamPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [searchTerm, setSearchTerm] = useState("");
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/allocation')) return 'allocation';
		if (location.pathname.includes('/workload')) return 'workload';
		if (location.pathname.includes('/skills')) return 'skills';
		return 'overview';
	});

	const filteredMembers = mockTeamMembers.filter(m => 
		m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
		m.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
		m.project.toLowerCase().includes(searchTerm.toLowerCase())
	);

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Team & Resources</h1>
					<Text className="text-gray-600 mt-1">
						Manage engineers, experts allocation, workload, and skill matching
					</Text>
				</div>
				<Button onClick={() => navigate("/project-manager/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Team Members</CardTitle>
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{mockTeamMembers.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							Total staff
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
							{mockTeamMembers.filter(m => m.availability === "Available").length}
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
							{Math.round(mockTeamMembers.reduce((sum, m) => sum + m.workload, 0) / mockTeamMembers.length)}%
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
							{skillGaps.filter(s => s.gap > 0).length}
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
							<TabsTrigger value="allocation">Resource Allocation</TabsTrigger>
							<TabsTrigger value="workload">Workload Overview</TabsTrigger>
							<TabsTrigger value="skills">Skill Matching</TabsTrigger>
						</TabsList>

						<TabsContent value="overview" className="mt-4">
							<div className="space-y-4">
								{filteredMembers.map((member) => (
									<div key={member.id} className="flex items-center justify-between p-4 rounded-lg border">
										<div className="flex items-center gap-4 flex-1">
											<Avatar className="h-12 w-12">
												<AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
											</Avatar>
											<div className="flex-1">
												<Text className="font-semibold text-lg">{member.name}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{member.role} • {member.project}
												</Text>
												<div className="flex items-center gap-2 mt-2">
													{member.skills.map((skill, idx) => (
														<Badge key={idx} variant="secondary" className="text-xs">{skill}</Badge>
													))}
												</div>
											</div>
										</div>
										<div className="flex items-center gap-4">
											<div className="text-right">
												<Text variant="body2" className="text-muted-foreground">Workload</Text>
												<div className="flex items-center gap-2">
													<Progress value={member.workload} className="w-24 h-2" />
													<span className="font-medium">{member.workload}%</span>
												</div>
											</div>
											<Badge variant={member.availability === "Available" ? "default" : "secondary"}>
												{member.availability}
											</Badge>
										</div>
									</div>
								))}
							</div>
						</TabsContent>

						<TabsContent value="allocation" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Project</TableHead>
										<TableHead>Engineers</TableHead>
										<TableHead>Specialists</TableHead>
										<TableHead>Total</TableHead>
										<TableHead>Utilization</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{resourceAllocation.map((allocation, index) => (
										<TableRow key={index}>
											<TableCell className="font-medium">{allocation.project}</TableCell>
											<TableCell>{allocation.engineers}</TableCell>
											<TableCell>{allocation.specialists}</TableCell>
											<TableCell>{allocation.total}</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Progress value={allocation.utilization} className="w-24 h-2" />
													<span>{allocation.utilization}%</span>
												</div>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="workload" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Team Member</TableHead>
										<TableHead>Role</TableHead>
										<TableHead>Project</TableHead>
										<TableHead>Workload</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredMembers.map((member) => (
										<TableRow key={member.id}>
											<TableCell className="font-medium">{member.name}</TableCell>
											<TableCell>{member.role}</TableCell>
											<TableCell>{member.project}</TableCell>
											<TableCell>
												<div className="flex items-center gap-2">
													<Progress value={member.workload} className="w-32 h-2" />
													<span>{member.workload}%</span>
												</div>
											</TableCell>
											<TableCell>
												<Badge variant={member.workload > 90 ? "destructive" : member.workload > 75 ? "secondary" : "default"}>
													{member.workload > 90 ? "Overloaded" : member.workload > 75 ? "High" : "Normal"}
												</Badge>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</TabsContent>

						<TabsContent value="skills" className="mt-4">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Skill</TableHead>
										<TableHead>Needed</TableHead>
										<TableHead>Available</TableHead>
										<TableHead>Gap</TableHead>
										<TableHead>Status</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{skillGaps.map((skill, index) => (
										<TableRow key={index}>
											<TableCell className="font-medium">{skill.skill}</TableCell>
											<TableCell>{skill.needed}</TableCell>
											<TableCell>{skill.available}</TableCell>
											<TableCell>{skill.gap}</TableCell>
											<TableCell>
												<Badge variant={skill.gap > 0 ? "destructive" : "default"}>
													{skill.gap > 0 ? "Gap" : "Adequate"}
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


import avatar1 from "@/assets/images/avatars/avatar-1.png";
import avatar2 from "@/assets/images/avatars/avatar-2.png";
import avatar3 from "@/assets/images/avatars/avatar-3.png";
import avatar4 from "@/assets/images/avatars/avatar-4.png";
import avatar5 from "@/assets/images/avatars/avatar-5.png";
import { Icon } from "@/components/icon";
import { Avatar, AvatarImage } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Text, Title } from "@/ui/typography";
import { useState } from "react";

// Mock data for team members
const teamMembersData = [
	{
		id: "1",
		name: "John Smith",
		email: "john.smith@company.com",
		phone: "+1 (555) 123-4567",
		role: "Project Manager",
		department: "Construction",
		status: "Active",
		avatar: avatar1,
		permissions: ["project:read", "project:write", "team:read"],
		projectsAssigned: 3,
		joinDate: "2023-01-15",
		lastActive: "2024-02-14",
	},
	{
		id: "2",
		name: "Sarah Wilson",
		email: "sarah.wilson@company.com",
		phone: "+1 (555) 234-5678",
		role: "Site Supervisor",
		department: "Construction",
		status: "Active",
		avatar: avatar2,
		permissions: ["project:read", "team:read"],
		projectsAssigned: 2,
		joinDate: "2023-03-20",
		lastActive: "2024-02-14",
	},
	{
		id: "3",
		name: "Mike Johnson",
		email: "mike.johnson@company.com",
		phone: "+1 (555) 345-6789",
		role: "Driver",
		department: "Transport",
		status: "Active",
		avatar: avatar3,
		permissions: ["transport:read", "transport:write"],
		projectsAssigned: 1,
		joinDate: "2023-06-10",
		lastActive: "2024-02-13",
	},
	{
		id: "4",
		name: "David Brown",
		email: "david.brown@company.com",
		phone: "+1 (555) 456-7890",
		role: "Engineer",
		department: "Engineering",
		status: "Active",
		avatar: avatar4,
		permissions: ["project:read", "project:write", "engineering:read", "engineering:write"],
		projectsAssigned: 2,
		joinDate: "2022-11-05",
		lastActive: "2024-02-14",
	},
	{
		id: "5",
		name: "Lisa Davis",
		email: "lisa.davis@company.com",
		phone: "+1 (555) 567-8901",
		role: "Accountant",
		department: "Finance",
		status: "Active",
		avatar: avatar5,
		permissions: ["finance:read", "finance:write", "project:read"],
		projectsAssigned: 0,
		joinDate: "2023-02-28",
		lastActive: "2024-02-14",
	},
	{
		id: "6",
		name: "Tom Wilson",
		email: "tom.wilson@company.com",
		phone: "+1 (555) 678-9012",
		role: "Safety Officer",
		department: "Safety",
		status: "Inactive",
		avatar: avatar1,
		permissions: ["safety:read", "safety:write", "project:read"],
		projectsAssigned: 1,
		joinDate: "2023-04-12",
		lastActive: "2024-01-30",
	},
];

const departments = [
	"All Departments",
	"Construction",
	"Engineering",
	"Transport",
	"Finance",
	"Safety",
	"Administration",
];

const roles = [
	"All Roles",
	"Project Manager",
	"Site Supervisor",
	"Driver",
	"Engineer",
	"Accountant",
	"Safety Officer",
	"Administrator",
];

const statusOptions = ["All Status", "Active", "Inactive", "Pending"];

const permissionLevels = ["Admin", "Project Manager", "Team Member", "Viewer"];

export default function TeamMembers() {
	const [searchTerm, setSearchTerm] = useState("");
	const [departmentFilter, setDepartmentFilter] = useState("All Departments");
	const [roleFilter, setRoleFilter] = useState("All Roles");
	const [statusFilter, setStatusFilter] = useState("All Status");
	const [showAddMember, setShowAddMember] = useState(false);
	const [editingMember, setEditingMember] = useState(null);

	// Filter team members based on search and filters
	const filteredMembers = teamMembersData.filter((member) => {
		const matchesSearch =
			member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
			member.phone.includes(searchTerm);

		const matchesDepartment = departmentFilter === "All Departments" || member.department === departmentFilter;
		const matchesRole = roleFilter === "All Roles" || member.role === roleFilter;
		const matchesStatus = statusFilter === "All Status" || member.status === statusFilter;

		return matchesSearch && matchesDepartment && matchesRole && matchesStatus;
	});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "Active":
				return "bg-green-100 text-green-800";
			case "Inactive":
				return "bg-red-100 text-red-800";
			case "Pending":
				return "bg-yellow-100 text-yellow-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getRoleColor = (role: string) => {
		switch (role) {
			case "Project Manager":
				return "bg-blue-100 text-blue-800";
			case "Site Supervisor":
				return "bg-purple-100 text-purple-800";
			case "Driver":
				return "bg-orange-100 text-orange-800";
			case "Engineer":
				return "bg-green-100 text-green-800";
			case "Accountant":
				return "bg-pink-100 text-pink-800";
			case "Safety Officer":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">
						Team Members
					</Title>
					<Text className="text-muted-foreground">Manage staff, roles, permissions, and team assignments</Text>
				</div>
				<Button onClick={() => setShowAddMember(true)} className="flex items-center gap-2">
					<Icon icon="solar:user-plus-bold-duotone" size={20} />
					Add Team Member
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:users-group-rounded-bold-duotone" size={24} className="text-blue-500" />
							<div>
								<Text className="text-2xl font-bold">{teamMembersData.length}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Total Members
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:check-circle-bold-duotone" size={24} className="text-green-500" />
							<div>
								<Text className="text-2xl font-bold">
									{teamMembersData.filter((m) => m.status === "Active").length}
								</Text>
								<Text variant="body2" className="text-muted-foreground">
									Active
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:buildings-bold-duotone" size={24} className="text-purple-500" />
							<div>
								<Text className="text-2xl font-bold">{new Set(teamMembersData.map((m) => m.department)).size}</Text>
								<Text variant="body2" className="text-muted-foreground">
									Departments
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Icon icon="solar:clock-circle-bold-duotone" size={24} className="text-orange-500" />
							<div>
								<Text className="text-2xl font-bold">
									{teamMembersData.filter((m) => m.status === "Pending").length}
								</Text>
								<Text variant="body2" className="text-muted-foreground">
									Pending
								</Text>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters and Search */}
			<Card>
				<CardContent className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search by name, email, or phone..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="w-full"
							/>
						</div>
						<Select value={departmentFilter} onValueChange={setDepartmentFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Department" />
							</SelectTrigger>
							<SelectContent>
								{departments.map((dept) => (
									<SelectItem key={dept} value={dept}>
										{dept}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={roleFilter} onValueChange={setRoleFilter}>
							<SelectTrigger className="w-full md:w-48">
								<SelectValue placeholder="Role" />
							</SelectTrigger>
							<SelectContent>
								{roles.map((role) => (
									<SelectItem key={role} value={role}>
										{role}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-full md:w-32">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								{statusOptions.map((status) => (
									<SelectItem key={status} value={status}>
										{status}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Team Members Table */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Icon icon="solar:users-group-rounded-bold-duotone" size={20} />
						Team Members ({filteredMembers.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Member</TableHead>
									<TableHead>Contact</TableHead>
									<TableHead>Role & Department</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Projects</TableHead>
									<TableHead>Permissions</TableHead>
									<TableHead>Last Active</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredMembers.map((member) => (
									<TableRow key={member.id}>
										<TableCell>
											<div className="flex items-center gap-3">
												<Avatar className="w-10 h-10">
													<AvatarImage src={member.avatar} />
												</Avatar>
												<div>
													<Text className="font-semibold">{member.name}</Text>
													<Text variant="body2" className="text-muted-foreground">
														Joined {member.joinDate}
													</Text>
												</div>
											</div>
										</TableCell>
										<TableCell>
											<div>
												<Text className="font-medium">{member.email}</Text>
												<Text variant="body2" className="text-muted-foreground">
													{member.phone}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<div className="space-y-1">
												<Badge className={getRoleColor(member.role)}>{member.role}</Badge>
												<Text variant="body2" className="text-muted-foreground">
													{member.department}
												</Text>
											</div>
										</TableCell>
										<TableCell>
											<Badge className={getStatusColor(member.status)}>{member.status}</Badge>
										</TableCell>
										<TableCell>
											<Text className="font-medium">{member.projectsAssigned}</Text>
											<Text variant="body2" className="text-muted-foreground">
												projects assigned
											</Text>
										</TableCell>
										<TableCell>
											<div className="flex flex-wrap gap-1">
												{member.permissions.slice(0, 2).map((permission, index) => (
													<Badge key={index} variant="outline" className="text-xs">
														{permission.split(":")[0]}
													</Badge>
												))}
												{member.permissions.length > 2 && (
													<Badge variant="outline" className="text-xs">
														+{member.permissions.length - 2}
													</Badge>
												)}
											</div>
										</TableCell>
										<TableCell>
											<Text variant="body2" className="text-muted-foreground">
												{member.lastActive}
											</Text>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Button variant="ghost" size="sm" title="View Profile">
													<Icon icon="solar:eye-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Edit Member">
													<Icon icon="solar:pen-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Manage Permissions">
													<Icon icon="solar:shield-user-bold-duotone" size={16} />
												</Button>
												<Button variant="ghost" size="sm" title="Deactivate">
													<Icon icon="solar:user-block-bold-duotone" size={16} />
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</CardContent>
			</Card>

			{/* Add/Edit Member Modal (simplified) */}
			{(showAddMember || editingMember) && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle className="flex items-center justify-between">
								{editingMember ? "Edit Team Member" : "Add New Team Member"}
								<Button
									variant="ghost"
									size="sm"
									onClick={() => {
										setShowAddMember(false);
										setEditingMember(null);
									}}
								>
									<Icon icon="solar:close-circle-bold-duotone" size={20} />
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Full Name *</Text>
										<Input placeholder="Enter full name" />
									</div>
									<div>
										<Text className="font-medium mb-2">Email *</Text>
										<Input placeholder="Enter email address" type="email" />
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Phone *</Text>
										<Input placeholder="Enter phone number" />
									</div>
									<div>
										<Text className="font-medium mb-2">Department *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select department" />
											</SelectTrigger>
											<SelectContent>
												{departments.slice(1).map((dept) => (
													<SelectItem key={dept} value={dept}>
														{dept}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Text className="font-medium mb-2">Role *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select role" />
											</SelectTrigger>
											<SelectContent>
												{roles.slice(1).map((role) => (
													<SelectItem key={role} value={role}>
														{role}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
									<div>
										<Text className="font-medium mb-2">Permission Level *</Text>
										<Select>
											<SelectTrigger>
												<SelectValue placeholder="Select permission level" />
											</SelectTrigger>
											<SelectContent>
												{permissionLevels.map((level) => (
													<SelectItem key={level} value={level}>
														{level}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>
								<div>
									<Text className="font-medium mb-2">Profile Photo</Text>
									<div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
										<Icon icon="solar:user-bold-duotone" size={32} className="mx-auto text-gray-400 mb-2" />
										<Text variant="body2" className="text-muted-foreground">
											Click to upload or drag and drop
										</Text>
									</div>
								</div>
								<div className="flex justify-end gap-2">
									<Button
										variant="outline"
										onClick={() => {
											setShowAddMember(false);
											setEditingMember(null);
										}}
									>
										Cancel
									</Button>
									<Button>{editingMember ? "Update Member" : "Add Member"}</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	);
}

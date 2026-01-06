import { Icon } from "@/components/icon";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Button } from "@/ui/button";
import { Text, Title } from "@/ui/typography";
import { useNavigate } from "react-router";
import { Badge } from "@/ui/badge";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";

export default function DepartmentDirectorManageProjects() {
	const navigate = useNavigate();
	const { departmentName, hasDepartment } = useCurrentUserDepartment();

	const managementCards = [
		{
			title: "All Projects",
			description: "View and manage all projects in your department",
			icon: "solar:folder-bold-duotone",
			path: "/department-director/projects",
			color: "text-blue-500",
			bgColor: "bg-blue-50 dark:bg-blue-950",
		},
		{
			title: "Create Project",
			description: "Create a new project for your department",
			icon: "solar:add-circle-bold-duotone",
			path: "/department-director/projects/create",
			color: "text-green-500",
			bgColor: "bg-green-50 dark:bg-green-950",
		},
		{
			title: "Active Projects",
			description: "View all active projects in your department",
			icon: "solar:play-circle-bold-duotone",
			path: "/department-director/projects/active",
			color: "text-orange-500",
			bgColor: "bg-orange-50 dark:bg-orange-950",
		},
		{
			title: "Completed Projects",
			description: "View all completed projects in your department",
			icon: "solar:check-circle-bold-duotone",
			path: "/department-director/projects/completed",
			color: "text-purple-500",
			bgColor: "bg-purple-50 dark:bg-purple-950",
		},
		{
			title: "Projects at Risk",
			description: "Monitor projects that need immediate attention",
			icon: "solar:danger-triangle-bold-duotone",
			path: "/department-director/projects/at-risk",
			color: "text-red-500",
			bgColor: "bg-red-50 dark:bg-red-950",
		},
		{
			title: "Project Performance",
			description: "Analyze project performance metrics and timelines",
			icon: "solar:chart-square-bold-duotone",
			path: "/department-director/project-performance",
			color: "text-indigo-500",
			bgColor: "bg-indigo-50 dark:bg-indigo-950",
		},
	];

	return (
		<div className="space-y-6">
			{/* Header */}
			<div>
				<Title as="h1" className="text-3xl font-bold">
					Manage Department Projects
				</Title>
				<Text className="text-muted-foreground">
					{hasDepartment && departmentName ? (
						<>Comprehensive project management tools for <Badge variant="outline">{departmentName}</Badge> department</>
					) : (
						"Comprehensive project management tools for your department"
					)}
				</Text>
			</div>

			{/* Management Cards Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{managementCards.map((card) => (
					<Card 
						key={card.path} 
						className="hover:shadow-lg transition-all duration-200 cursor-pointer group"
						onClick={() => navigate(card.path)}
					>
						<CardHeader>
							<div className={`w-16 h-16 ${card.bgColor} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
								<Icon icon={card.icon} size={32} className={card.color} />
							</div>
							<CardTitle className="text-xl">{card.title}</CardTitle>
						</CardHeader>
						<CardContent>
							<Text variant="body2" className="text-muted-foreground mb-4">
								{card.description}
							</Text>
							<Button 
								className="w-full" 
								variant="outline"
								onClick={(e) => {
									e.stopPropagation();
									navigate(card.path);
								}}
							>
								<Icon icon="solar:arrow-right-bold-duotone" size={16} className="mr-2" />
								Open {card.title}
							</Button>
						</CardContent>
					</Card>
				))}
			</div>
		</div>
	);
}

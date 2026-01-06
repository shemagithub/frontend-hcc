import { Icon } from "@/components/icon";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/popover";
import { Text } from "@/ui/typography";
import { usePathname } from "@/routes/hooks";
import { useState } from "react";

// Mock data for active projects
const projectsData = [
	{
		id: "highway-construction",
		name: "Highway Construction Phase 1",
		status: "active",
		progress: 75,
		manager: "John Smith",
		client: "Ministry of Infrastructure",
		startDate: "2024-01-15",
		endDate: "2024-06-30",
		budget: "RWF 2,500,000",
		spent: "RWF 1,875,000",
	},
	{
		id: "bridge-renovation",
		name: "Bridge Renovation Project",
		status: "active",
		progress: 45,
		manager: "Sarah Wilson",
		client: "City Council",
		startDate: "2024-02-01",
		endDate: "2024-08-15",
		budget: "RWF 1,800,000",
		spent: "RWF 810,000",
	},
	{
		id: "road-maintenance",
		name: "Road Maintenance Program",
		status: "planning",
		progress: 20,
		manager: "Mike Johnson",
		client: "Transport Authority",
		startDate: "2024-03-01",
		endDate: "2024-12-31",
		budget: "RWF 3,200,000",
		spent: "RWF 640,000",
	},
	{
		id: "new-infrastructure",
		name: "New Infrastructure Development",
		status: "active",
		progress: 60,
		manager: "David Chen",
		client: "Development Board",
		startDate: "2024-01-01",
		endDate: "2024-09-30",
		budget: "RWF 4,000,000",
		spent: "RWF 2,400,000",
	},
];

export default function ActiveProjectIndicator() {
	const [open, setOpen] = useState(false);
	const pathname = usePathname();

	// Determine current project based on route
	const getCurrentProject = () => {
		const path = pathname;
		if (path.includes("/projects/")) {
			// Extract project context from URL or return default
			return projectsData[0]; // Default to first project
		}
		return null;
	};

	const currentProject = getCurrentProject();

	const getStatusColor = (status: string) => {
		switch (status) {
			case "active":
				return "bg-green-100 text-green-800";
			case "planning":
				return "bg-blue-100 text-blue-800";
			case "on-hold":
				return "bg-yellow-100 text-yellow-800";
			case "completed":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getProgressColor = (progress: number) => {
		if (progress >= 80) return "bg-green-500";
		if (progress >= 60) return "bg-blue-500";
		if (progress >= 40) return "bg-yellow-500";
		return "bg-red-500";
	};

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button variant="ghost" size="sm" className="flex items-center gap-2">
					<Icon icon="solar:folder-bold-duotone" size={16} />
					{currentProject ? (
						<>
							<Text className="text-sm font-medium max-w-32 truncate">{currentProject.name}</Text>
							<Badge className={getStatusColor(currentProject.status)}>{currentProject.progress}%</Badge>
						</>
					) : (
						<>
							<Text className="text-sm text-muted-foreground">No Active Project</Text>
							<Icon icon="solar:arrow-down-bold-duotone" size={12} />
						</>
					)}
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-80 p-0" align="start">
				<div className="p-4">
					<div className="space-y-4">
						{/* Header */}
						<div className="flex items-center justify-between">
							<Text className="font-semibold">📂 Active Projects</Text>
							<Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
								<Icon icon="solar:close-circle-bold-duotone" size={16} />
							</Button>
						</div>

						{/* Current Project */}
						{currentProject && (
							<div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
								<div className="flex items-center gap-2 mb-2">
									<Icon icon="solar:star-bold-duotone" size={16} className="text-primary" />
									<Text className="text-sm font-medium">Current Project</Text>
								</div>
								<Text className="font-medium text-sm mb-1">{currentProject.name}</Text>
								<div className="flex items-center gap-2 mb-2">
									<Badge className={getStatusColor(currentProject.status)}>{currentProject.status}</Badge>
									<Text className="text-xs text-muted-foreground">{currentProject.progress}% complete</Text>
								</div>
								<div className="w-full bg-gray-200 rounded-full h-2">
									<div
										className={`h-2 rounded-full ${getProgressColor(currentProject.progress)}`}
										style={{ width: `${currentProject.progress}%` }}
									/>
								</div>
							</div>
						)}

						{/* All Projects */}
						<div className="space-y-2">
							<Text className="text-sm font-medium">All Projects</Text>
							<div className="space-y-2 max-h-48 overflow-y-auto">
								{projectsData.map((project) => (
									<div
										key={project.id}
										className={`p-3 rounded-lg border cursor-pointer transition-colors ${
											currentProject?.id === project.id
												? "bg-primary/5 border-primary/20"
												: "bg-gray-50 hover:bg-gray-100"
										}`}
										onClick={() => {
											// Navigate to project or switch context
											console.log(`Switch to project: ${project.id}`);
											setOpen(false);
										}}
									>
										<div className="flex items-start justify-between mb-2">
											<div className="flex-1">
												<Text className="text-sm font-medium">{project.name}</Text>
												<Text className="text-xs text-muted-foreground">
													{project.manager} • {project.client}
												</Text>
											</div>
											<Badge className={getStatusColor(project.status)}>{project.progress}%</Badge>
										</div>
										<div className="w-full bg-gray-200 rounded-full h-1.5">
											<div
												className={`h-1.5 rounded-full ${getProgressColor(project.progress)}`}
												style={{ width: `${project.progress}%` }}
											/>
										</div>
										<div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
											<Text>Budget: {project.budget}</Text>
											<Text>Spent: {project.spent}</Text>
										</div>
									</div>
								))}
							</div>
						</div>

						{/* Quick Actions */}
						<div className="flex gap-2 pt-2 border-t">
							<Button variant="outline" size="sm" className="flex-1">
								<Icon icon="solar:folder-plus-bold-duotone" size={14} className="mr-1" />
								New Project
							</Button>
							<Button variant="outline" size="sm" className="flex-1">
								<Icon icon="solar:chart-bold-duotone" size={14} className="mr-1" />
								View All
							</Button>
						</div>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}

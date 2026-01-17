import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import staffService from "@/api/services/staffService";
import teamSkillsService from "@/api/services/teamSkillsService";
import { toast } from "sonner";

interface SkillMatrixEntry {
	employeeId: number;
	employeeName: string;
	skills: { [skillName: string]: 'Junior' | 'Intermediate' | 'Senior' | 'Expert' | null };
}

const skillCategories = [
	'Water & Sanitation',
	'Energy',
	'Environment / ESIA',
	'Infrastructure',
	'GIS / Modelling',
	'Project Management',
];

const skillLevels = ['Junior', 'Intermediate', 'Senior', 'Expert'];

const getSkillLevelColor = (level: string | null) => {
	if (!level) return 'bg-gray-100';
	switch (level) {
		case 'Expert': return 'bg-green-500 text-white';
		case 'Senior': return 'bg-blue-500 text-white';
		case 'Intermediate': return 'bg-yellow-500 text-white';
		case 'Junior': return 'bg-orange-500 text-white';
		default: return 'bg-gray-100';
	}
};

export default function SkillsMatrixPage() {
	const navigate = useNavigate();
	const [matrix, setMatrix] = useState<SkillMatrixEntry[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [selectedCategory, setSelectedCategory] = useState("all");
	const [selectedDepartment, setSelectedDepartment] = useState("all");

	useEffect(() => {
		loadSkillsMatrix();
	}, []);

	const loadSkillsMatrix = async () => {
		try {
			setIsLoading(true);
			const response = await teamSkillsService.getSkillsMatrix();
			if (response.success && response.data) {
				// Get unique employees from skills matrix
				const employeeMap = new Map();
				response.data.forEach((skillItem: any) => {
					skillItem.employees.forEach((emp: any) => {
						if (!employeeMap.has(emp.staffId)) {
							employeeMap.set(emp.staffId, {
								employeeId: emp.staffId,
								employeeName: emp.staffName,
								skills: {} as any
							});
						}
						const employee = employeeMap.get(emp.staffId);
						// Map skill category to employee skills
						const category = skillItem.category || 'Other';
						const levelLabel = emp.levelLabel || 
							(emp.level >= 4 ? 'Expert' :
							 emp.level >= 3 ? 'Senior' :
							 emp.level >= 2 ? 'Intermediate' : 'Junior');
						employee.skills[category] = levelLabel as any;
					});
				});
				setMatrix(Array.from(employeeMap.values()));
			}
		} catch (error: any) {
			console.error("Error loading skills matrix:", error);
			toast.error("Failed to load skills matrix");
			setMatrix([]);
		} finally {
			setIsLoading(false);
		}
	};

	const filteredMatrix = matrix.filter(entry => {
		if (selectedCategory === "all") return true;
		return entry.skills[selectedCategory] !== null;
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Skills Matrix</h1>
					<Text className="text-gray-600 mt-1">
						View employee skills across all categories and skill levels
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Button variant="outline" onClick={() => navigate("/team-skills/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
					<Button variant="outline">
						<Icon icon="solar:download-bold-duotone" size={16} className="mr-2" />
						Export Matrix
					</Button>
				</div>
			</div>

			{/* Filters */}
			<Card>
				<CardContent className="pt-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Select value={selectedCategory} onValueChange={setSelectedCategory}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by skill category" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Categories</SelectItem>
								{skillCategories.map((category) => (
									<SelectItem key={category} value={category}>
										{category}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
							<SelectTrigger>
								<SelectValue placeholder="Filter by department" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Departments</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</CardContent>
			</Card>

			{/* Skills Matrix Table */}
			<Card>
				<CardHeader>
					<CardTitle>Skills Matrix ({filteredMatrix.length} employees)</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="text-center py-8 text-muted-foreground">Loading skills matrix...</div>
					) : filteredMatrix.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							<Icon icon="solar:diagram-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
							<p>No skills data available.</p>
						</div>
					) : (
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className="sticky left-0 bg-background z-10">Employee</TableHead>
										{skillCategories.map((category) => (
											<TableHead key={category} className="min-w-[150px]">
												{category}
											</TableHead>
										))}
									</TableRow>
								</TableHeader>
								<TableBody>
									{filteredMatrix.map((entry) => (
										<TableRow key={entry.employeeId}>
											<TableCell className="sticky left-0 bg-background z-10 font-medium">
												{entry.employeeName}
											</TableCell>
											{skillCategories.map((category) => {
												const level = entry.skills[category];
												return (
													<TableCell key={category}>
														{level ? (
															<Badge className={getSkillLevelColor(level)}>
																{level}
															</Badge>
														) : (
															<Text className="text-muted-foreground text-sm">-</Text>
														)}
													</TableCell>
												);
											})}
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					)}
				</CardContent>
			</Card>

			{/* Legend */}
			<Card>
				<CardHeader>
					<CardTitle>Skill Level Legend</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="flex flex-wrap gap-4">
						{skillLevels.map((level) => (
							<div key={level} className="flex items-center gap-2">
								<Badge className={getSkillLevelColor(level)}>{level}</Badge>
								<Text className="text-sm text-muted-foreground">
									{level === 'Expert' ? 'Highest proficiency' :
									 level === 'Senior' ? 'Advanced level' :
									 level === 'Intermediate' ? 'Moderate proficiency' :
									 'Entry level'}
								</Text>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

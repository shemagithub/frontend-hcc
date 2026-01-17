import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Progress } from "@/ui/progress";
import { Calendar } from "@/ui/calendar";
import teamSkillsService from "@/api/services/teamSkillsService";
import { toast } from "sonner";

export default function AvailabilityPage() {
	const navigate = useNavigate();
	const [workloadData, setWorkloadData] = useState<any[]>([]);
	const [stats, setStats] = useState<any>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		loadWorkloadData();
	}, []);

	const loadWorkloadData = async () => {
		try {
			setIsLoading(true);
			const response = await teamSkillsService.getEmployeeWorkload();
			if (response.success && response.data) {
				setWorkloadData(response.data);
				setStats(response.stats);
			}
		} catch (error: any) {
			console.error("Error loading workload data:", error);
			toast.error("Failed to load workload data");
			setWorkloadData([]);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Availability & Workload</h1>
					<Text className="text-gray-600 mt-1">
						Monitor employee availability, workload, and capacity
					</Text>
				</div>
				<Button onClick={() => navigate("/team-skills/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Total Employees</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{stats?.totalEmployees || workloadData.length}</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Available</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-green-600">
							{stats?.available || workloadData.filter(e => e.workloadStatus === 'available').length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">Overloaded</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{stats?.overloaded || workloadData.filter(e => e.workloadStatus === 'overloaded').length}
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardTitle className="text-sm font-medium">High Workload</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">
							{stats?.highWorkload || workloadData.filter(e => e.workloadStatus === 'high').length}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Availability Table */}
			<Card>
				<CardHeader>
					<CardTitle>Employee Workload & Availability</CardTitle>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<div className="text-center py-8 text-muted-foreground">Loading workload data...</div>
					) : workloadData.length === 0 ? (
						<div className="text-center py-8 text-muted-foreground">
							<Icon icon="solar:users-group-rounded-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
							<p>No workload data available.</p>
						</div>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Employee</TableHead>
									<TableHead>Role</TableHead>
									<TableHead>Department</TableHead>
									<TableHead>Active Projects</TableHead>
									<TableHead>Total Allocation</TableHead>
									<TableHead>Tasks</TableHead>
									<TableHead>Availability</TableHead>
									<TableHead>Status</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{workloadData.map((emp) => (
									<TableRow key={emp.staffId || emp.dbId}>
										<TableCell className="font-medium">{emp.name}</TableCell>
										<TableCell>{emp.role}</TableCell>
										<TableCell>{emp.department || 'N/A'}</TableCell>
										<TableCell>{emp.activeProjects}</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={emp.totalAllocation} className="w-24" />
												<span className="text-sm">{emp.totalAllocation}%</span>
											</div>
										</TableCell>
										<TableCell>
											<div className="flex flex-col gap-1">
												<Text className="text-sm">Total: {emp.totalTasks}</Text>
												<Text className="text-xs text-green-600">✓ {emp.completedTasks}</Text>
												{emp.overdueTasks > 0 && (
													<Text className="text-xs text-red-600">⚠ {emp.overdueTasks}</Text>
												)}
											</div>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Progress value={emp.availability} className="w-24" />
												<span className="text-sm">{emp.availability}%</span>
											</div>
										</TableCell>
										<TableCell>
											<Badge variant={
												emp.workloadStatus === 'available' ? 'default' :
												emp.workloadStatus === 'overloaded' ? 'destructive' :
												emp.workloadStatus === 'high' ? 'secondary' : 'outline'
											}>
												{emp.workloadStatus?.replace(/\b\w/g, l => l.toUpperCase())}
											</Badge>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

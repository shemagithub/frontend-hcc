import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/ui/dialog";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { Textarea } from "@/ui/textarea";
import teamSkillsService from "@/api/services/teamSkillsService";
import { toast } from "sonner";
import { format } from "date-fns";

export default function TrainingPage() {
	const navigate = useNavigate();
	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
	const [trainingRecords, setTrainingRecords] = useState<any[]>([]);
	const [recommendedTraining, setRecommendedTraining] = useState<any[]>([]);
	const [expiringCertifications, setExpiringCertifications] = useState<any[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		loadTrainingData();
	}, []);

	const loadTrainingData = async () => {
		try {
			setIsLoading(true);
			const response = await teamSkillsService.getTrainingRecords();
			if (response) {
				setTrainingRecords(response.trainingRecords || []);
				setRecommendedTraining(response.recommendedTraining || []);
				setExpiringCertifications(response.expiringCertifications || []);
			}
		} catch (error: any) {
			console.error("Error loading training data:", error);
			toast.error("Failed to load training data");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Training & Development</h1>
					<Text className="text-gray-600 mt-1">
						Manage training records, certifications, and skill development
					</Text>
				</div>
				<div className="flex items-center gap-3">
					<Button onClick={() => navigate("/team-skills/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
					<Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
						<DialogTrigger asChild>
							<Button>
								<Icon icon="solar:add-circle-bold-duotone" size={16} className="mr-2" />
								Add Training Record
							</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>Add Training Record</DialogTitle>
							</DialogHeader>
							<div className="space-y-4">
								<div>
									<Label>Employee</Label>
									<Input placeholder="Select employee" />
								</div>
								<div>
									<Label>Training Name</Label>
									<Input placeholder="e.g., Advanced GIS Techniques" />
								</div>
								<div>
									<Label>Date</Label>
									<Input type="date" />
								</div>
								<div>
									<Label>Certification</Label>
									<Input placeholder="Optional certification name" />
								</div>
								<div className="flex gap-2">
									<Button className="flex-1">Add Record</Button>
									<Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
										Cancel
									</Button>
								</div>
							</div>
						</DialogContent>
					</Dialog>
				</div>
			</div>

			<Tabs defaultValue="records">
				<TabsList>
					<TabsTrigger value="records">Training Records</TabsTrigger>
					<TabsTrigger value="recommended">Recommended Training</TabsTrigger>
					<TabsTrigger value="certifications">Certification Expiry</TabsTrigger>
				</TabsList>

				<TabsContent value="records" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Training Records ({trainingRecords.length})</CardTitle>
						</CardHeader>
						<CardContent>
							{isLoading ? (
								<div className="text-center py-8 text-muted-foreground">Loading training records...</div>
							) : trainingRecords.length === 0 ? (
								<div className="text-center py-8 text-muted-foreground">
									<Icon icon="solar:book-bookmark-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
									<p>No training records found.</p>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Employee</TableHead>
											<TableHead>Training</TableHead>
											<TableHead>Date</TableHead>
											<TableHead>Status</TableHead>
											<TableHead>Certification</TableHead>
											<TableHead>Expiry Date</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{trainingRecords.map((record) => (
											<TableRow key={record.id || record.trainingId}>
												<TableCell className="font-medium">{record.employee || 'Unknown'}</TableCell>
												<TableCell>{record.training || record.trainingType || 'N/A'}</TableCell>
												<TableCell>
													{record.date ? format(new Date(record.date), 'MMM dd, yyyy') : 'N/A'}
												</TableCell>
												<TableCell>
													<Badge variant={
														record.status === 'completed' ? 'success' : 
														record.status === 'in_progress' ? 'warning' : 
														'secondary'
													}>
														{record.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'N/A'}
													</Badge>
												</TableCell>
												<TableCell>{record.certification || 'N/A'}</TableCell>
												<TableCell>
													{record.expiryDate ? format(new Date(record.expiryDate), 'MMM dd, yyyy') : 'N/A'}
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="recommended" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Recommended Training ({recommendedTraining.length})</CardTitle>
						</CardHeader>
						<CardContent>
							{recommendedTraining.length === 0 ? (
								<div className="text-center py-8 text-muted-foreground">
									<Icon icon="solar:check-circle-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
									<p>No recommended training at this time.</p>
								</div>
							) : (
								<div className="space-y-4">
									{recommendedTraining.map((rec, idx) => (
										<Card key={idx}>
											<CardContent className="pt-4">
												<div className="flex items-center justify-between">
													<div>
														<Text className="font-medium">{rec.skill}</Text>
														<Text className="text-sm text-muted-foreground">
															{rec.category || 'General'} • Gap: {rec.gap} employees
														</Text>
													</div>
													<div className="flex items-center gap-3">
														<Badge variant={rec.priority === 'High' ? 'destructive' : rec.priority === 'Medium' ? 'warning' : 'secondary'}>
															{rec.priority} Priority
														</Badge>
														<Button size="sm">Schedule Training</Button>
													</div>
												</div>
											</CardContent>
										</Card>
									))}
								</div>
							)}
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="certifications" className="mt-4">
					<Card>
						<CardHeader>
							<CardTitle>Expiring Certifications ({expiringCertifications.length})</CardTitle>
						</CardHeader>
						<CardContent>
							{expiringCertifications.length === 0 ? (
								<div className="text-center py-8 text-muted-foreground">
									<Icon icon="solar:shield-check-bold-duotone" size={48} className="mx-auto mb-2 opacity-50" />
									<p>No certifications expiring in the next 90 days.</p>
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Employee</TableHead>
											<TableHead>Certification</TableHead>
											<TableHead>Expiry Date</TableHead>
											<TableHead>Days Remaining</TableHead>
											<TableHead>Action</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{expiringCertifications.map((cert, idx) => (
											<TableRow key={cert.id || idx}>
												<TableCell className="font-medium">{cert.employee || 'Unknown'}</TableCell>
												<TableCell>{cert.certification || 'N/A'}</TableCell>
												<TableCell>
													{cert.expiryDate ? format(new Date(cert.expiryDate), 'MMM dd, yyyy') : 'N/A'}
												</TableCell>
												<TableCell>
													<Badge variant={cert.daysRemaining < 60 ? 'destructive' : 'warning'}>
														{cert.daysRemaining} days
													</Badge>
												</TableCell>
												<TableCell>
													<Button size="sm" variant="outline">Renew</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}

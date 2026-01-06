import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Calendar } from "@/ui/calendar";
import { useCurrentUserDepartment } from "@/hooks/use-current-user-department";
import meetingService, { type Meeting } from "@/api/services/meetingService";
import { toast } from "sonner";

export default function MeetingsPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const { departmentId, departmentName, hasDepartment } = useCurrentUserDepartment();
	const [meetings, setMeetings] = useState<Meeting[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/summaries')) return 'summaries';
		if (location.pathname.includes('/actions')) return 'actions';
		return 'upcoming';
	});
	const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

	useEffect(() => {
		loadMeetings();
	}, [departmentId, departmentName, activeTab]);

	const loadMeetings = async () => {
		try {
			setIsLoading(true);
			const params: any = { limit: 1000 };
			
			// Add department filtering if user has a department assigned
			if (hasDepartment && departmentId) {
				params.departmentId = departmentId;
			} else if (hasDepartment && departmentName) {
				params.departmentName = departmentName;
			}

			// Filter by status based on active tab
			if (activeTab === 'upcoming') {
				params.status = 'scheduled';
			} else if (activeTab === 'summaries') {
				params.status = 'completed';
			}

			const response = await meetingService.getMeetings(params);
			if (response.success && response.data) {
				setMeetings(Array.isArray(response.data) ? response.data : []);
			}
		} catch (error: any) {
			console.error("Error loading meetings:", error);
			toast.error("Failed to load meetings");
			setMeetings([]);
		} finally {
			setIsLoading(false);
		}
	};

	const formatDate = (dateString?: string) => {
		if (!dateString) return "N/A";
		try {
			return new Date(dateString).toLocaleDateString("en-US", {
				year: "numeric",
				month: "short",
				day: "numeric",
			});
		} catch {
			return dateString;
		}
	};

	const formatTime = (timeString?: string) => {
		if (!timeString) return "N/A";
		try {
			// Handle both HH:MM:SS and HH:MM formats
			const parts = timeString.split(':');
			if (parts.length >= 2) {
				const hours = parseInt(parts[0]);
				const minutes = parts[1];
				const ampm = hours >= 12 ? 'PM' : 'AM';
				const displayHours = hours % 12 || 12;
				return `${displayHours}:${minutes} ${ampm}`;
			}
			return timeString;
		} catch {
			return timeString;
		}
	};

	const getStatusBadgeVariant = (status?: string) => {
		if (!status) return "secondary";
		const statusMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
			scheduled: "default",
			completed: "default",
			in_progress: "secondary",
			cancelled: "destructive",
			postponed: "outline",
		};
		return statusMap[status] || "secondary";
	};

	// Extract action items from all meetings
	const allActionItems = meetings
		.filter(m => m.actionItems && Array.isArray(m.actionItems) && m.actionItems.length > 0)
		.flatMap(m => 
			m.actionItems!.map((item: any, idx: number) => ({
				id: `${m.id}-${idx}`,
				meeting: m.title,
				action: typeof item === 'string' ? item : item.action || item,
				assignedTo: typeof item === 'object' && item.assignedTo ? item.assignedTo : "N/A",
				dueDate: typeof item === 'object' && item.dueDate ? item.dueDate : "N/A",
				status: typeof item === 'object' && item.status ? item.status : "Open",
				priority: typeof item === 'object' && item.priority ? item.priority : "Medium",
			}))
		);

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Meetings & Actions</h1>
					<Text className="text-gray-600 mt-1">
						Manage meetings, summaries, and action points
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button>
						<Icon icon="solar:calendar-add-bold-duotone" size={16} className="mr-2" />
						Schedule Meeting
					</Button>
					<Button variant="outline" onClick={() => navigate("/department-director/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2">
					<Card>
						<CardHeader>
							<CardTitle>Meetings Management</CardTitle>
						</CardHeader>
						<CardContent>
							<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
								<TabsList className="grid w-full grid-cols-3">
									<TabsTrigger value="upcoming">Upcoming Meetings</TabsTrigger>
									<TabsTrigger value="summaries">Meeting Summaries</TabsTrigger>
									<TabsTrigger value="actions">Action Points</TabsTrigger>
								</TabsList>

								<TabsContent value="upcoming" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-12">
											<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
											<Text className="ml-3">Loading meetings...</Text>
										</div>
									) : meetings.length === 0 ? (
										<div className="text-center py-12 text-muted-foreground">
											<Icon icon="solar:calendar-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
											<Text>No upcoming meetings found.</Text>
											{!hasDepartment && (
												<Text variant="body2" className="mt-2">
													You need to be assigned to a department to view meetings.
												</Text>
											)}
										</div>
									) : (
										<div className="space-y-4">
											{meetings.map((meeting) => (
												<div key={meeting.id || meeting.dbId} className="p-4 rounded-lg border">
													<div className="flex items-start justify-between mb-2">
														<div className="flex-1">
															<Text className="font-semibold text-lg">{meeting.title}</Text>
															<div className="flex items-center gap-4 mt-1">
																<Text variant="body2" className="text-muted-foreground">
																	<Icon icon="solar:calendar-bold-duotone" size={14} className="inline mr-1" />
																	{formatDate(meeting.scheduledDate)} at {formatTime(meeting.scheduledTime)}
																</Text>
																<Badge variant="secondary">{meeting.type || "Internal"}</Badge>
															</div>
															{meeting.location && (
																<Text variant="body2" className="text-muted-foreground mt-1">
																	<Icon icon="solar:map-point-bold-duotone" size={14} className="inline mr-1" />
																	{meeting.location}
																</Text>
															)}
															{meeting.attendees && Array.isArray(meeting.attendees) && meeting.attendees.length > 0 && (
																<Text variant="body2" className="text-muted-foreground mt-2">
																	Attendees: {meeting.attendees.join(", ")}
																</Text>
															)}
														</div>
														<Badge variant={getStatusBadgeVariant(meeting.status)}>
															{meeting.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || "Scheduled"}
														</Badge>
													</div>
													<div className="flex items-center gap-2 mt-3">
														<Button variant="outline" size="sm">
															<Icon icon="solar:eye-bold-duotone" size={14} className="mr-1" />
															View Details
														</Button>
														<Button variant="outline" size="sm">
															<Icon icon="solar:calendar-mark-bold-duotone" size={14} className="mr-1" />
															Add to Calendar
														</Button>
													</div>
												</div>
											))}
										</div>
									)}
								</TabsContent>

								<TabsContent value="summaries" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-12">
											<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
											<Text className="ml-3">Loading meeting summaries...</Text>
										</div>
									) : meetings.length === 0 ? (
										<div className="text-center py-12 text-muted-foreground">
											<Icon icon="solar:document-text-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
											<Text>No meeting summaries found.</Text>
										</div>
									) : (
										<div className="space-y-4">
											{meetings.map((meeting) => (
												<div key={meeting.id || meeting.dbId} className="p-4 rounded-lg border">
													<div className="flex items-start justify-between mb-2">
														<div className="flex-1">
															<Text className="font-semibold text-lg">{meeting.title}</Text>
															<Text variant="body2" className="text-muted-foreground">
																{formatDate(meeting.scheduledDate)} • {meeting.attendees?.length || 0} attendees • {meeting.actionItems?.length || 0} action points
															</Text>
														</div>
													</div>
													{meeting.minutes && (
														<Text variant="body2" className="mt-3 text-muted-foreground">
															{meeting.minutes}
														</Text>
													)}
													{!meeting.minutes && (
														<Text variant="body2" className="mt-3 text-muted-foreground italic">
															No summary available for this meeting.
														</Text>
													)}
													<Button variant="outline" size="sm" className="mt-3">
														<Icon icon="solar:document-text-bold-duotone" size={14} className="mr-1" />
														View Full Summary
													</Button>
												</div>
											))}
										</div>
									)}
								</TabsContent>

								<TabsContent value="actions" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-12">
											<Icon icon="solar:loading-circle-bold-duotone" size={32} className="animate-spin text-primary" />
											<Text className="ml-3">Loading action points...</Text>
										</div>
									) : allActionItems.length === 0 ? (
										<div className="text-center py-12 text-muted-foreground">
											<Icon icon="solar:checklist-bold-duotone" size={48} className="mx-auto mb-4 text-gray-400" />
											<Text>No action points found.</Text>
										</div>
									) : (
										<Table>
											<TableHeader>
												<TableRow>
													<TableHead>Action</TableHead>
													<TableHead>Meeting</TableHead>
													<TableHead>Assigned To</TableHead>
													<TableHead>Due Date</TableHead>
													<TableHead>Priority</TableHead>
													<TableHead>Status</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{allActionItems.map((action) => (
													<TableRow key={action.id}>
														<TableCell className="font-medium">{action.action}</TableCell>
														<TableCell>{action.meeting}</TableCell>
														<TableCell>{action.assignedTo}</TableCell>
														<TableCell>{formatDate(action.dueDate)}</TableCell>
														<TableCell>
															<Badge variant={action.priority === "Urgent" ? "destructive" : action.priority === "High" ? "secondary" : "default"}>
																{action.priority}
															</Badge>
														</TableCell>
														<TableCell>
															<Badge variant={action.status === "Completed" ? "default" : action.status === "In Progress" ? "secondary" : "outline"}>
																{action.status}
															</Badge>
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									)}
								</TabsContent>
							</Tabs>
						</CardContent>
					</Card>
				</div>

				<div>
					<Card>
						<CardHeader>
							<CardTitle>Calendar</CardTitle>
						</CardHeader>
						<CardContent>
							<Calendar
								mode="single"
								selected={selectedDate}
								onSelect={setSelectedDate}
								className="rounded-md border"
							/>
							<div className="mt-4 space-y-2">
								<Text className="font-medium text-sm">Today's Meetings</Text>
								<div className="space-y-1">
									{meetings
										.filter(m => {
											if (!m.scheduledDate) return false;
											const meetingDate = new Date(m.scheduledDate).toDateString();
											return meetingDate === new Date().toDateString();
										})
										.map((meeting) => (
											<div key={meeting.id || meeting.dbId} className="p-2 rounded border text-sm">
												<Text className="font-medium">{meeting.title}</Text>
												<Text variant="body2" className="text-muted-foreground">{formatTime(meeting.scheduledTime)}</Text>
											</div>
										))}
									{meetings.filter(m => {
										if (!m.scheduledDate) return false;
										const meetingDate = new Date(m.scheduledDate).toDateString();
										return meetingDate === new Date().toDateString();
									}).length === 0 && (
										<Text variant="body2" className="text-muted-foreground text-sm">No meetings scheduled for today.</Text>
									)}
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}


import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text, Title } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState, useEffect, useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Calendar } from "@/ui/calendar";
import { Textarea } from "@/ui/textarea";
import { Input } from "@/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/ui/dialog";
import { Label } from "@/ui/label";
import { Progress } from "@/ui/progress";
import { toast } from "sonner";
import meetingService, { type Meeting, type MeetingMinutes, type ActionItem, type Responsibility } from "@/api/services/meetingService";
import projectService, { type Project } from "@/api/services/projectService";
import staffService, { type Staff } from "@/api/services/staffService";
import { format } from "date-fns";

export default function MeetingsPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
	const [activeTab, setActiveTab] = useState(() => {
		if (location.pathname.includes('/minutes')) return 'minutes';
		if (location.pathname.includes('/actions')) return 'actions';
		if (location.pathname.includes('/responsibilities')) return 'responsibilities';
		return 'schedules';
	});
	const [meetings, setMeetings] = useState<Meeting[]>([]);
	const [meetingMinutes, setMeetingMinutes] = useState<MeetingMinutes[]>([]);
	const [actionItems, setActionItems] = useState<ActionItem[]>([]);
	const [responsibilities, setResponsibilities] = useState<Responsibility[]>([]);
	const [projects, setProjects] = useState<Project[]>([]);
	const [staffMembers, setStaffMembers] = useState<Staff[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [stats, setStats] = useState({
		meetings: { total: 0, scheduled: 0, completed: 0, today: 0 },
		minutes: { total: 0, draft: 0, finalized: 0, approved: 0, totalActionPoints: 0 },
		actionItems: { total: 0, open: 0, inProgress: 0, completed: 0, overdue: 0 },
		responsibilities: { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 }
	});
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [showMeetingDialog, setShowMeetingDialog] = useState<Meeting | null>(null);
	const [showMinutesDialog, setShowMinutesDialog] = useState<MeetingMinutes | null>(null);
	const [showActionItemDialog, setShowActionItemDialog] = useState<ActionItem | null>(null);
	const [showResponsibilityDialog, setShowResponsibilityDialog] = useState<Responsibility | null>(null);
	const [showCreateMeetingDialog, setShowCreateMeetingDialog] = useState(false);
	const [showCreateMinutesDialog, setShowCreateMinutesDialog] = useState(false);
	const [showCreateActionItemDialog, setShowCreateActionItemDialog] = useState(false);
	const [showCreateResponsibilityDialog, setShowCreateResponsibilityDialog] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [meetingForm, setMeetingForm] = useState({
		title: "",
		type: "Internal" as const,
		scheduledDate: new Date().toISOString().split('T')[0],
		scheduledTime: "10:00",
		durationMinutes: 60,
		location: "",
		projectId: null as number | null,
		agenda: "",
		attendees: [] as string[]
	});
	const [minutesForm, setMinutesForm] = useState({
		meetingId: null as number | null,
		title: "",
		meetingDate: new Date().toISOString().split('T')[0],
		meetingTime: "10:00",
		attendees: [] as string[],
		agenda: "",
		discussionPoints: "",
		decisionsMade: "",
		actionPointsSummary: "",
		nextSteps: ""
	});
	const [actionItemForm, setActionItemForm] = useState({
		meetingId: null as number | null,
		title: "",
		description: "",
		assignedTo: null as number | null,
		dueDate: "",
		priority: "medium" as const,
		status: "open" as const
	});
	const [responsibilityForm, setResponsibilityForm] = useState({
		actionItemId: null as number | null,
		meetingId: null as number | null,
		title: "",
		description: "",
		assignedTo: null as number | null,
		dueDate: "",
		priority: "medium" as const,
		status: "pending" as const
	});

	useEffect(() => {
		loadProjects();
		loadStaffMembers();
	}, []);

	useEffect(() => {
		loadData();
	}, [activeTab]);

	const loadProjects = async () => {
		try {
			const response = await projectService.getProjects({ limit: 1000 });
			if (response.success) {
				setProjects(response.data || []);
			}
		} catch (error: any) {
			console.error("Failed to load projects:", error);
		}
	};

	const loadStaffMembers = async () => {
		try {
			const response = await staffService.getStaff({ limit: 1000 });
			if (response.success) {
				setStaffMembers(response.data || []);
			}
		} catch (error: any) {
			console.error("Failed to load staff members:", error);
		}
	};

	const loadData = async () => {
		try {
			setIsLoading(true);
			if (activeTab === 'schedules') {
				const response = await meetingService.getMeetings({ limit: 1000, status: statusFilter !== 'all' ? statusFilter : undefined });
				if (response.success) {
					setMeetings(response.data || []);
					setStats(prev => ({ ...prev, meetings: response.stats }));
				}
			} else if (activeTab === 'minutes') {
				const response = await meetingService.getMeetingMinutes({ limit: 1000, status: statusFilter !== 'all' ? statusFilter : undefined });
				if (response.success) {
					setMeetingMinutes(response.data || []);
					setStats(prev => ({ ...prev, minutes: response.stats }));
				}
			} else if (activeTab === 'actions') {
				const response = await meetingService.getActionItems({ limit: 1000, status: statusFilter !== 'all' ? statusFilter : undefined });
				if (response.success) {
					setActionItems(response.data || []);
					setStats(prev => ({ ...prev, actionItems: response.stats }));
				}
			} else if (activeTab === 'responsibilities') {
				const response = await meetingService.getResponsibilities({ limit: 1000, status: statusFilter !== 'all' ? statusFilter : undefined });
				if (response.success) {
					setResponsibilities(response.data || []);
					setStats(prev => ({ ...prev, responsibilities: response.stats }));
				}
			}
		} catch (error: any) {
			console.error("Error loading meeting data:", error);
			toast.error(error.message || "Failed to load meeting data");
		} finally {
			setIsLoading(false);
		}
	};

	const handleCreateMeeting = async () => {
		if (!meetingForm.title || !meetingForm.scheduledDate || !meetingForm.scheduledTime) {
			toast.error("Please fill in all required fields");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await meetingService.createMeeting(meetingForm);

			if (response.success) {
				toast.success("Meeting scheduled successfully");
				setShowCreateMeetingDialog(false);
				setMeetingForm({
					title: "",
					type: "Internal",
					scheduledDate: new Date().toISOString().split('T')[0],
					scheduledTime: "10:00",
					durationMinutes: 60,
					location: "",
					projectId: null,
					agenda: "",
					attendees: []
				});
				loadData();
			} else {
				toast.error(response.message || "Failed to create meeting");
			}
		} catch (error: any) {
			console.error("Error creating meeting:", error);
			toast.error(error.message || "Failed to create meeting");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCreateMinutes = async () => {
		if (!minutesForm.meetingId || !minutesForm.title || !minutesForm.meetingDate) {
			toast.error("Please fill in all required fields");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await meetingService.createMeetingMinutes(minutesForm);

			if (response.success) {
				toast.success("Meeting minutes created successfully");
				setShowCreateMinutesDialog(false);
				setMinutesForm({
					meetingId: null,
					title: "",
					meetingDate: new Date().toISOString().split('T')[0],
					meetingTime: "10:00",
					attendees: [],
					agenda: "",
					discussionPoints: "",
					decisionsMade: "",
					actionPointsSummary: "",
					nextSteps: ""
				});
				loadData();
			} else {
				toast.error(response.message || "Failed to create meeting minutes");
			}
		} catch (error: any) {
			console.error("Error creating meeting minutes:", error);
			toast.error(error.message || "Failed to create meeting minutes");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCreateActionItem = async () => {
		if (!actionItemForm.title) {
			toast.error("Please fill in the action item title");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await meetingService.createActionItem(actionItemForm);

			if (response.success) {
				toast.success("Action item created successfully");
				setShowCreateActionItemDialog(false);
				setActionItemForm({
					meetingId: null,
					title: "",
					description: "",
					assignedTo: null,
					dueDate: "",
					priority: "medium",
					status: "open"
				});
				loadData();
			} else {
				toast.error(response.message || "Failed to create action item");
			}
		} catch (error: any) {
			console.error("Error creating action item:", error);
			toast.error(error.message || "Failed to create action item");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCreateResponsibility = async () => {
		if (!responsibilityForm.title) {
			toast.error("Please fill in the responsibility title");
			return;
		}

		try {
			setIsSubmitting(true);
			const response = await meetingService.createResponsibility(responsibilityForm);

			if (response.success) {
				toast.success("Responsibility created successfully");
				setShowCreateResponsibilityDialog(false);
				setResponsibilityForm({
					actionItemId: null,
					meetingId: null,
					title: "",
					description: "",
					assignedTo: null,
					dueDate: "",
					priority: "medium",
					status: "pending"
				});
				loadData();
			} else {
				toast.error(response.message || "Failed to create responsibility");
			}
		} catch (error: any) {
			console.error("Error creating responsibility:", error);
			toast.error(error.message || "Failed to create responsibility");
		} finally {
			setIsSubmitting(false);
		}
	};

	const filteredMeetings = useMemo(() => {
		let filtered = meetings;
		if (searchTerm) {
			filtered = filtered.filter(m =>
				m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(m.agenda || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
				(m.projectName || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		return filtered;
	}, [meetings, searchTerm]);

	const filteredMinutes = useMemo(() => {
		let filtered = meetingMinutes;
		if (searchTerm) {
			filtered = filtered.filter(m =>
				m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(m.discussionPoints || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
				(m.decisionsMade || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		return filtered;
	}, [meetingMinutes, searchTerm]);

	const filteredActionItems = useMemo(() => {
		let filtered = actionItems;
		if (searchTerm) {
			filtered = filtered.filter(a =>
				a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(a.description || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		return filtered;
	}, [actionItems, searchTerm]);

	const filteredResponsibilities = useMemo(() => {
		let filtered = responsibilities;
		if (searchTerm) {
			filtered = filtered.filter(r =>
				r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(r.description || '').toLowerCase().includes(searchTerm.toLowerCase())
			);
		}
		return filtered;
	}, [responsibilities, searchTerm]);

	const todaysMeetings = useMemo(() => {
		const today = new Date().toISOString().split('T')[0];
		return meetings.filter(m => m.scheduledDate === today);
	}, [meetings]);

	const getStatusColor = (status: string) => {
		switch (status) {
			case "scheduled":
			case "open":
			case "pending":
			case "draft":
				return "bg-blue-100 text-blue-800";
			case "in_progress":
			case "finalized":
				return "bg-yellow-100 text-yellow-800";
			case "completed":
			case "approved":
				return "bg-green-100 text-green-800";
			case "cancelled":
			case "archived":
				return "bg-gray-100 text-gray-800";
			case "postponed":
			case "on_hold":
			case "deferred":
				return "bg-orange-100 text-orange-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusLabel = (status: string) => {
		return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
	};

	const getPriorityColor = (priority: string) => {
		switch (priority) {
			case "urgent":
				return "bg-red-100 text-red-800";
			case "high":
				return "bg-orange-100 text-orange-800";
			case "medium":
				return "bg-yellow-100 text-yellow-800";
			case "low":
				return "bg-green-100 text-green-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<Title as="h1" className="text-3xl font-bold">Meetings & Actions</Title>
					<Text className="text-muted-foreground mt-1">
						Manage meeting schedules, minutes, and action items tracking
					</Text>
				</div>
				<div className="flex items-center gap-2">
					{activeTab === 'schedules' && (
						<Button onClick={() => setShowCreateMeetingDialog(true)}>
							<Icon icon="solar:calendar-add-bold-duotone" size={16} className="mr-2" />
							Schedule Meeting
						</Button>
					)}
					{activeTab === 'minutes' && (
						<Button onClick={() => setShowCreateMinutesDialog(true)}>
							<Icon icon="solar:document-add-bold-duotone" size={16} className="mr-2" />
							Create Minutes
						</Button>
					)}
					{activeTab === 'actions' && (
						<Button onClick={() => setShowCreateActionItemDialog(true)}>
							<Icon icon="solar:checklist-bold-duotone" size={16} className="mr-2" />
							Add Action Item
						</Button>
					)}
					{activeTab === 'responsibilities' && (
						<Button onClick={() => setShowCreateResponsibilityDialog(true)}>
							<Icon icon="solar:user-plus-bold-duotone" size={16} className="mr-2" />
							Assign Responsibility
						</Button>
					)}
					<Button variant="outline" onClick={() => navigate("/project-manager/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="lg:col-span-2">
					<Card>
						<CardHeader>
							<div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
								<CardTitle>Meetings Management</CardTitle>
								<div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
									<Input
										placeholder="Search..."
										value={searchTerm}
										onChange={(e) => setSearchTerm(e.target.value)}
										className="w-full md:w-64"
									/>
									<Select value={statusFilter} onValueChange={setStatusFilter}>
										<SelectTrigger className="w-full md:w-32">
											<SelectValue placeholder="Status" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="all">All Status</SelectItem>
											<SelectItem value="scheduled">Scheduled</SelectItem>
											<SelectItem value="in_progress">In Progress</SelectItem>
											<SelectItem value="completed">Completed</SelectItem>
											<SelectItem value="open">Open</SelectItem>
											<SelectItem value="pending">Pending</SelectItem>
											<SelectItem value="draft">Draft</SelectItem>
											<SelectItem value="finalized">Finalized</SelectItem>
											<SelectItem value="approved">Approved</SelectItem>
										</SelectContent>
									</Select>
								</div>
							</div>
						</CardHeader>
						<CardContent>
							<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
								<TabsList className="grid w-full grid-cols-4">
									<TabsTrigger value="schedules">Meeting Schedules ({stats.meetings.scheduled})</TabsTrigger>
									<TabsTrigger value="minutes">Minutes of Meetings ({stats.minutes.total})</TabsTrigger>
									<TabsTrigger value="actions">Action Items ({stats.actionItems.open + stats.actionItems.inProgress})</TabsTrigger>
									<TabsTrigger value="responsibilities">Responsibilities ({stats.responsibilities.pending + stats.responsibilities.inProgress})</TabsTrigger>
								</TabsList>

								<TabsContent value="schedules" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-8">
											<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
										</div>
									) : filteredMeetings.length === 0 ? (
										<div className="text-center py-8">
											<Text className="text-muted-foreground">No meetings found</Text>
										</div>
									) : (
										<div className="space-y-4">
											{filteredMeetings.map((meeting) => (
												<div key={meeting.id || meeting.dbId} className="p-4 rounded-lg border">
													<div className="flex items-start justify-between mb-2">
														<div className="flex-1">
															<Text className="font-semibold text-lg">{meeting.title}</Text>
															<div className="flex items-center gap-4 mt-1">
																<Text variant="body2" className="text-muted-foreground">
																	<Icon icon="solar:calendar-bold-duotone" size={14} className="inline mr-1" />
																	{meeting.scheduledDate ? format(new Date(meeting.scheduledDate), 'MMM dd, yyyy') : 'N/A'} at {meeting.scheduledTime || 'N/A'}
																</Text>
																<Badge variant="secondary">{meeting.type || 'Internal'}</Badge>
															</div>
															{meeting.projectName && (
																<Text variant="body2" className="text-muted-foreground mt-1">
																	Project: {meeting.projectName} {meeting.projectCode ? `(${meeting.projectCode})` : ''}
																</Text>
															)}
															{meeting.attendees && meeting.attendees.length > 0 && (
																<Text variant="body2" className="text-muted-foreground mt-2">
																	Attendees: {Array.isArray(meeting.attendees) ? meeting.attendees.join(", ") : meeting.attendees}
																</Text>
															)}
															{meeting.organizerName && (
																<Text variant="body2" className="text-muted-foreground mt-1">
																	Organized by: {meeting.organizerName}
																</Text>
															)}
														</div>
														<Badge className={getStatusColor(meeting.status || 'scheduled')}>
															{getStatusLabel(meeting.status || 'scheduled')}
														</Badge>
													</div>
													<div className="flex items-center gap-2 mt-3">
														<Button variant="outline" size="sm" onClick={() => setShowMeetingDialog(meeting)}>
															<Icon icon="solar:eye-bold-duotone" size={14} className="mr-1" />
															View Details
														</Button>
													</div>
												</div>
											))}
										</div>
									)}
								</TabsContent>

								<TabsContent value="minutes" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-8">
											<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
										</div>
									) : filteredMinutes.length === 0 ? (
										<div className="text-center py-8">
											<Text className="text-muted-foreground">No meeting minutes found</Text>
										</div>
									) : (
										<div className="space-y-4">
											{filteredMinutes.map((minute) => (
												<Card key={minute.id || minute.dbId}>
													<CardHeader>
														<CardTitle className="text-lg">{minute.title}</CardTitle>
														<Text variant="body2" className="text-muted-foreground">
															{minute.meetingDate ? format(new Date(minute.meetingDate), 'MMM dd, yyyy') : 'N/A'} • 
															{minute.attendeeCount || 0} attendees • 
															{minute.actionPointsCount || 0} action points
														</Text>
													</CardHeader>
													<CardContent>
														{minute.actionPointsSummary && (
															<Text variant="body2" className="text-muted-foreground line-clamp-2">
																{minute.actionPointsSummary}
															</Text>
														)}
														{minute.discussionPoints && (
															<Text variant="body2" className="text-muted-foreground mt-2 line-clamp-2">
																{minute.discussionPoints}
															</Text>
														)}
														<div className="flex items-center gap-2 mt-3">
															<Badge className={getStatusColor(minute.status || 'draft')}>
																{getStatusLabel(minute.status || 'draft')}
															</Badge>
															<Button variant="outline" size="sm" onClick={() => setShowMinutesDialog(minute)}>
																<Icon icon="solar:document-text-bold-duotone" size={14} className="mr-1" />
																View Full Minutes
															</Button>
														</div>
													</CardContent>
												</Card>
											))}
										</div>
									)}
								</TabsContent>

								<TabsContent value="actions" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-8">
											<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
										</div>
									) : filteredActionItems.length === 0 ? (
										<div className="text-center py-8">
											<Text className="text-muted-foreground">No action items found</Text>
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
													<TableHead>Progress</TableHead>
													<TableHead>Actions</TableHead>
												</TableRow>
											</TableHeader>
											<TableBody>
												{filteredActionItems.map((item) => (
													<TableRow key={item.id || item.dbId}>
														<TableCell className="font-medium">{item.title}</TableCell>
														<TableCell>
															{item.meetingTitle || item.meetingReference || "N/A"}
														</TableCell>
														<TableCell>{item.assignedToName || "Unassigned"}</TableCell>
														<TableCell>
															{item.dueDate ? format(new Date(item.dueDate), 'MMM dd, yyyy') : 'N/A'}
														</TableCell>
														<TableCell>
															<Badge className={getPriorityColor(item.priority || 'medium')}>
																{(item.priority || 'medium').charAt(0).toUpperCase() + (item.priority || 'medium').slice(1)}
															</Badge>
														</TableCell>
														<TableCell>
															<Badge className={getStatusColor(item.status || 'open')}>
																{getStatusLabel(item.status || 'open')}
															</Badge>
														</TableCell>
														<TableCell>
															<div className="flex items-center gap-2 w-24">
																<Progress value={item.completionPercentage || 0} className="h-2" />
																<span className="text-xs">{item.completionPercentage || 0}%</span>
															</div>
														</TableCell>
														<TableCell>
															<Button variant="ghost" size="sm" onClick={() => setShowActionItemDialog(item)}>
																<Icon icon="solar:eye-bold-duotone" size={16} />
															</Button>
														</TableCell>
													</TableRow>
												))}
											</TableBody>
										</Table>
									)}
								</TabsContent>

								<TabsContent value="responsibilities" className="mt-4">
									{isLoading ? (
										<div className="flex items-center justify-center py-8">
											<Icon icon="solar:loading-bold-duotone" className="h-8 w-8 animate-spin" />
										</div>
									) : filteredResponsibilities.length === 0 ? (
										<div className="text-center py-8">
											<Text className="text-muted-foreground">No responsibilities found</Text>
										</div>
									) : (
										<div className="space-y-4">
											{filteredResponsibilities.map((responsibility) => (
												<Card key={responsibility.id || responsibility.dbId}>
													<CardContent className="pt-6">
														<div className="flex items-start justify-between">
															<div className="flex-1">
																<Text className="font-semibold">{responsibility.title}</Text>
																<Text variant="body2" className="text-muted-foreground">
																	{responsibility.meetingTitle && `From: ${responsibility.meetingTitle} • `}
																	{responsibility.actionItemTitle && `Action: ${responsibility.actionItemTitle} • `}
																	Due: {responsibility.dueDate ? format(new Date(responsibility.dueDate), 'MMM dd, yyyy') : 'N/A'}
																</Text>
																{responsibility.description && (
																	<Text variant="body2" className="text-muted-foreground mt-2 line-clamp-2">
																		{responsibility.description}
																	</Text>
																)}
															</div>
															<div className="text-right ml-4">
																<Text className="font-medium">{responsibility.assignedToName || "Unassigned"}</Text>
																<div className="flex items-center gap-2 mt-2">
																	<Badge className={getStatusColor(responsibility.status || 'pending')}>
																		{getStatusLabel(responsibility.status || 'pending')}
																	</Badge>
																	<Badge className={getPriorityColor(responsibility.priority || 'medium')}>
																		{(responsibility.priority || 'medium').charAt(0).toUpperCase() + (responsibility.priority || 'medium').slice(1)}
																	</Badge>
																</div>
																<div className="flex items-center gap-2 mt-2 w-32">
																	<Progress value={responsibility.completionPercentage || 0} className="h-2" />
																	<span className="text-xs">{responsibility.completionPercentage || 0}%</span>
																</div>
															</div>
														</div>
													</CardContent>
												</Card>
											))}
										</div>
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
									{todaysMeetings.length === 0 ? (
										<Text variant="body2" className="text-muted-foreground">No meetings today</Text>
									) : (
										todaysMeetings.map((meeting) => (
											<div key={meeting.id || meeting.dbId} className="p-2 rounded border text-sm">
												<Text className="font-medium">{meeting.title}</Text>
												<Text variant="body2" className="text-muted-foreground">{meeting.scheduledTime || 'N/A'}</Text>
											</div>
										))
									)}
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>

			{/* Create Meeting Dialog */}
			<Dialog open={showCreateMeetingDialog} onOpenChange={setShowCreateMeetingDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Schedule Meeting</DialogTitle>
						<DialogDescription>
							Create a new meeting schedule
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div>
							<Label htmlFor="meetingTitle">Meeting Title *</Label>
							<Input
								id="meetingTitle"
								value={meetingForm.title}
								onChange={(e) => setMeetingForm({ ...meetingForm, title: e.target.value })}
								placeholder="Enter meeting title"
							/>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="meetingType">Type</Label>
								<Select
									value={meetingForm.type}
									onValueChange={(value) => setMeetingForm({ ...meetingForm, type: value as any })}
								>
									<SelectTrigger id="meetingType">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Internal">Internal</SelectItem>
										<SelectItem value="Client">Client</SelectItem>
										<SelectItem value="Department">Department</SelectItem>
										<SelectItem value="Project">Project</SelectItem>
										<SelectItem value="Other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="meetingProject">Project</Label>
								<Select
									value={meetingForm.projectId?.toString() || ""}
									onValueChange={(value) => setMeetingForm({ ...meetingForm, projectId: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="meetingProject">
										<SelectValue placeholder="Select project" />
									</SelectTrigger>
									<SelectContent>
										{projects.map((project) => (
											<SelectItem key={project.id} value={project.dbId?.toString() || project.id}>
												{project.name} ({project.projectCode})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="meetingDate">Date *</Label>
								<Input
									id="meetingDate"
									type="date"
									value={meetingForm.scheduledDate}
									onChange={(e) => setMeetingForm({ ...meetingForm, scheduledDate: e.target.value })}
								/>
							</div>
							<div>
								<Label htmlFor="meetingTime">Time *</Label>
								<Input
									id="meetingTime"
									type="time"
									value={meetingForm.scheduledTime}
									onChange={(e) => setMeetingForm({ ...meetingForm, scheduledTime: e.target.value })}
								/>
							</div>
							<div>
								<Label htmlFor="meetingDuration">Duration (minutes)</Label>
								<Input
									id="meetingDuration"
									type="number"
									value={meetingForm.durationMinutes}
									onChange={(e) => setMeetingForm({ ...meetingForm, durationMinutes: parseInt(e.target.value) || 60 })}
								/>
							</div>
							<div>
								<Label htmlFor="meetingLocation">Location</Label>
								<Input
									id="meetingLocation"
									value={meetingForm.location}
									onChange={(e) => setMeetingForm({ ...meetingForm, location: e.target.value })}
									placeholder="Meeting location"
								/>
							</div>
						</div>
						<div>
							<Label htmlFor="meetingAgenda">Agenda</Label>
							<Textarea
								id="meetingAgenda"
								value={meetingForm.agenda}
								onChange={(e) => setMeetingForm({ ...meetingForm, agenda: e.target.value })}
								placeholder="Meeting agenda"
								rows={4}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setShowCreateMeetingDialog(false)} disabled={isSubmitting}>
							Cancel
						</Button>
						<Button onClick={handleCreateMeeting} disabled={isSubmitting || !meetingForm.title || !meetingForm.scheduledDate || !meetingForm.scheduledTime}>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
									Schedule Meeting
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Create Minutes Dialog */}
			<Dialog open={showCreateMinutesDialog} onOpenChange={setShowCreateMinutesDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Create Meeting Minutes</DialogTitle>
						<DialogDescription>
							Record minutes for a meeting
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div>
							<Label htmlFor="minutesMeeting">Meeting *</Label>
							<Select
								value={minutesForm.meetingId?.toString() || ""}
								onValueChange={(value) => setMinutesForm({ ...minutesForm, meetingId: value ? parseInt(value) : null })}
							>
								<SelectTrigger id="minutesMeeting">
									<SelectValue placeholder="Select meeting" />
								</SelectTrigger>
								<SelectContent>
									{meetings.filter(m => m.status === 'completed' || m.status === 'scheduled').map((meeting) => (
										<SelectItem key={meeting.id} value={meeting.dbId?.toString() || meeting.id}>
											{meeting.title} - {meeting.scheduledDate ? format(new Date(meeting.scheduledDate), 'MMM dd, yyyy') : ''}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label htmlFor="minutesTitle">Title *</Label>
							<Input
								id="minutesTitle"
								value={minutesForm.title}
								onChange={(e) => setMinutesForm({ ...minutesForm, title: e.target.value })}
								placeholder="Enter minutes title"
							/>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="minutesDate">Meeting Date *</Label>
								<Input
									id="minutesDate"
									type="date"
									value={minutesForm.meetingDate}
									onChange={(e) => setMinutesForm({ ...minutesForm, meetingDate: e.target.value })}
								/>
							</div>
							<div>
								<Label htmlFor="minutesTime">Meeting Time</Label>
								<Input
									id="minutesTime"
									type="time"
									value={minutesForm.meetingTime}
									onChange={(e) => setMinutesForm({ ...minutesForm, meetingTime: e.target.value })}
								/>
							</div>
						</div>
						<div>
							<Label htmlFor="minutesAgenda">Agenda</Label>
							<Textarea
								id="minutesAgenda"
								value={minutesForm.agenda}
								onChange={(e) => setMinutesForm({ ...minutesForm, agenda: e.target.value })}
								placeholder="Meeting agenda"
								rows={3}
							/>
						</div>
						<div>
							<Label htmlFor="minutesDiscussion">Discussion Points</Label>
							<Textarea
								id="minutesDiscussion"
								value={minutesForm.discussionPoints}
								onChange={(e) => setMinutesForm({ ...minutesForm, discussionPoints: e.target.value })}
								placeholder="Key discussion points"
								rows={4}
							/>
						</div>
						<div>
							<Label htmlFor="minutesDecisions">Decisions Made</Label>
							<Textarea
								id="minutesDecisions"
								value={minutesForm.decisionsMade}
								onChange={(e) => setMinutesForm({ ...minutesForm, decisionsMade: e.target.value })}
								placeholder="Decisions made during the meeting"
								rows={3}
							/>
						</div>
						<div>
							<Label htmlFor="minutesActions">Action Points Summary</Label>
							<Textarea
								id="minutesActions"
								value={minutesForm.actionPointsSummary}
								onChange={(e) => setMinutesForm({ ...minutesForm, actionPointsSummary: e.target.value })}
								placeholder="Summary of action items"
								rows={3}
							/>
						</div>
						<div>
							<Label htmlFor="minutesNextSteps">Next Steps</Label>
							<Textarea
								id="minutesNextSteps"
								value={minutesForm.nextSteps}
								onChange={(e) => setMinutesForm({ ...minutesForm, nextSteps: e.target.value })}
								placeholder="Next steps and follow-ups"
								rows={3}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setShowCreateMinutesDialog(false)} disabled={isSubmitting}>
							Cancel
						</Button>
						<Button onClick={handleCreateMinutes} disabled={isSubmitting || !minutesForm.meetingId || !minutesForm.title || !minutesForm.meetingDate}>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
									Create Minutes
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Create Action Item Dialog */}
			<Dialog open={showCreateActionItemDialog} onOpenChange={setShowCreateActionItemDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Add Action Item</DialogTitle>
						<DialogDescription>
							Create a new action item from a meeting
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div>
							<Label htmlFor="actionMeeting">Meeting</Label>
							<Select
								value={actionItemForm.meetingId?.toString() || ""}
								onValueChange={(value) => setActionItemForm({ ...actionItemForm, meetingId: value ? parseInt(value) : null })}
							>
								<SelectTrigger id="actionMeeting">
									<SelectValue placeholder="Select meeting" />
								</SelectTrigger>
								<SelectContent>
									{meetings.map((meeting) => (
										<SelectItem key={meeting.id} value={meeting.dbId?.toString() || meeting.id}>
											{meeting.title} - {meeting.scheduledDate ? format(new Date(meeting.scheduledDate), 'MMM dd, yyyy') : ''}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label htmlFor="actionTitle">Action Title *</Label>
							<Input
								id="actionTitle"
								value={actionItemForm.title}
								onChange={(e) => setActionItemForm({ ...actionItemForm, title: e.target.value })}
								placeholder="Enter action item title"
							/>
						</div>
						<div>
							<Label htmlFor="actionDescription">Description</Label>
							<Textarea
								id="actionDescription"
								value={actionItemForm.description}
								onChange={(e) => setActionItemForm({ ...actionItemForm, description: e.target.value })}
								placeholder="Describe the action item"
								rows={4}
							/>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="actionAssignedTo">Assign To</Label>
								<Select
									value={actionItemForm.assignedTo?.toString() || ""}
									onValueChange={(value) => setActionItemForm({ ...actionItemForm, assignedTo: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="actionAssignedTo">
										<SelectValue placeholder="Select assignee" />
									</SelectTrigger>
									<SelectContent>
										{staffMembers.map((staff) => (
											<SelectItem key={staff.id} value={staff.dbId?.toString() || staff.id}>
												{staff.firstName} {staff.lastName}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="actionDueDate">Due Date</Label>
								<Input
									id="actionDueDate"
									type="date"
									value={actionItemForm.dueDate}
									onChange={(e) => setActionItemForm({ ...actionItemForm, dueDate: e.target.value })}
								/>
							</div>
							<div>
								<Label htmlFor="actionPriority">Priority</Label>
								<Select
									value={actionItemForm.priority}
									onValueChange={(value) => setActionItemForm({ ...actionItemForm, priority: value as any })}
								>
									<SelectTrigger id="actionPriority">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="urgent">Urgent</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setShowCreateActionItemDialog(false)} disabled={isSubmitting}>
							Cancel
						</Button>
						<Button onClick={handleCreateActionItem} disabled={isSubmitting || !actionItemForm.title}>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
									Create Action Item
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Create Responsibility Dialog */}
			<Dialog open={showCreateResponsibilityDialog} onOpenChange={setShowCreateResponsibilityDialog}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Assign Responsibility</DialogTitle>
						<DialogDescription>
							Create a new responsibility assignment
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4 py-4">
						<div>
							<Label htmlFor="respActionItem">Action Item</Label>
							<Select
								value={responsibilityForm.actionItemId?.toString() || ""}
								onValueChange={(value) => setResponsibilityForm({ ...responsibilityForm, actionItemId: value ? parseInt(value) : null })}
							>
								<SelectTrigger id="respActionItem">
									<SelectValue placeholder="Select action item" />
								</SelectTrigger>
								<SelectContent>
									{actionItems.filter(a => a.status !== 'completed' && a.status !== 'cancelled').map((item) => (
										<SelectItem key={item.id} value={item.dbId?.toString() || item.id}>
											{item.title}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label htmlFor="respMeeting">Meeting</Label>
							<Select
								value={responsibilityForm.meetingId?.toString() || ""}
								onValueChange={(value) => setResponsibilityForm({ ...responsibilityForm, meetingId: value ? parseInt(value) : null })}
							>
								<SelectTrigger id="respMeeting">
									<SelectValue placeholder="Select meeting" />
								</SelectTrigger>
								<SelectContent>
									{meetings.map((meeting) => (
										<SelectItem key={meeting.id} value={meeting.dbId?.toString() || meeting.id}>
											{meeting.title}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label htmlFor="respTitle">Responsibility Title *</Label>
							<Input
								id="respTitle"
								value={responsibilityForm.title}
								onChange={(e) => setResponsibilityForm({ ...responsibilityForm, title: e.target.value })}
								placeholder="Enter responsibility title"
							/>
						</div>
						<div>
							<Label htmlFor="respDescription">Description</Label>
							<Textarea
								id="respDescription"
								value={responsibilityForm.description}
								onChange={(e) => setResponsibilityForm({ ...responsibilityForm, description: e.target.value })}
								placeholder="Describe the responsibility"
								rows={4}
							/>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<Label htmlFor="respAssignedTo">Assign To</Label>
								<Select
									value={responsibilityForm.assignedTo?.toString() || ""}
									onValueChange={(value) => setResponsibilityForm({ ...responsibilityForm, assignedTo: value ? parseInt(value) : null })}
								>
									<SelectTrigger id="respAssignedTo">
										<SelectValue placeholder="Select assignee" />
									</SelectTrigger>
									<SelectContent>
										{staffMembers.map((staff) => (
											<SelectItem key={staff.id} value={staff.dbId?.toString() || staff.id}>
												{staff.firstName} {staff.lastName}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="respDueDate">Due Date</Label>
								<Input
									id="respDueDate"
									type="date"
									value={responsibilityForm.dueDate}
									onChange={(e) => setResponsibilityForm({ ...responsibilityForm, dueDate: e.target.value })}
								/>
							</div>
							<div>
								<Label htmlFor="respPriority">Priority</Label>
								<Select
									value={responsibilityForm.priority}
									onValueChange={(value) => setResponsibilityForm({ ...responsibilityForm, priority: value as any })}
								>
									<SelectTrigger id="respPriority">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="low">Low</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="high">High</SelectItem>
										<SelectItem value="urgent">Urgent</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setShowCreateResponsibilityDialog(false)} disabled={isSubmitting}>
							Cancel
						</Button>
						<Button onClick={handleCreateResponsibility} disabled={isSubmitting || !responsibilityForm.title}>
							{isSubmitting ? (
								<>
									<Icon icon="solar:loading-bold-duotone" className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>
									<Icon icon="solar:check-circle-bold-duotone" className="mr-2 h-4 w-4" />
									Create Responsibility
								</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Meeting Detail Dialog */}
			<Dialog open={showMeetingDialog !== null} onOpenChange={(open) => {
				if (!open) setShowMeetingDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Meeting Details</DialogTitle>
						<DialogDescription>
							{showMeetingDialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showMeetingDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Meeting ID</Label>
									<Text className="font-mono">{showMeetingDialog.id}</Text>
								</div>
								<div>
									<Label>Type</Label>
									<Badge variant="secondary">{showMeetingDialog.type || 'Internal'}</Badge>
								</div>
								<div>
									<Label>Date</Label>
									<Text>{showMeetingDialog.scheduledDate ? format(new Date(showMeetingDialog.scheduledDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
								<div>
									<Label>Time</Label>
									<Text>{showMeetingDialog.scheduledTime || 'N/A'}</Text>
								</div>
								<div>
									<Label>Duration</Label>
									<Text>{showMeetingDialog.durationMinutes || 60} minutes</Text>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showMeetingDialog.status || 'scheduled')}>
										{getStatusLabel(showMeetingDialog.status || 'scheduled')}
									</Badge>
								</div>
								{showMeetingDialog.projectName && (
									<div>
										<Label>Project</Label>
										<Text>{showMeetingDialog.projectName} {showMeetingDialog.projectCode ? `(${showMeetingDialog.projectCode})` : ''}</Text>
									</div>
								)}
								{showMeetingDialog.location && (
									<div>
										<Label>Location</Label>
										<Text>{showMeetingDialog.location}</Text>
									</div>
								)}
								{showMeetingDialog.organizerName && (
									<div>
										<Label>Organizer</Label>
										<Text>{showMeetingDialog.organizerName}</Text>
									</div>
								)}
							</div>
							{showMeetingDialog.attendees && showMeetingDialog.attendees.length > 0 && (
								<div>
									<Label>Attendees</Label>
									<Text>{Array.isArray(showMeetingDialog.attendees) ? showMeetingDialog.attendees.join(", ") : showMeetingDialog.attendees}</Text>
								</div>
							)}
							{showMeetingDialog.agenda && (
								<div>
									<Label>Agenda</Label>
									<Text>{showMeetingDialog.agenda}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Minutes Detail Dialog */}
			<Dialog open={showMinutesDialog !== null} onOpenChange={(open) => {
				if (!open) setShowMinutesDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Meeting Minutes</DialogTitle>
						<DialogDescription>
							{showMinutesDialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showMinutesDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Minutes ID</Label>
									<Text className="font-mono">{showMinutesDialog.id}</Text>
								</div>
								<div>
									<Label>Meeting</Label>
									<Text>{showMinutesDialog.meetingTitle || showMinutesDialog.meetingReference || 'N/A'}</Text>
								</div>
								<div>
									<Label>Date</Label>
									<Text>{showMinutesDialog.meetingDate ? format(new Date(showMinutesDialog.meetingDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showMinutesDialog.status || 'draft')}>
										{getStatusLabel(showMinutesDialog.status || 'draft')}
									</Badge>
								</div>
								<div>
									<Label>Attendees</Label>
									<Text>{showMinutesDialog.attendeeCount || 0}</Text>
								</div>
								<div>
									<Label>Action Points</Label>
									<Text>{showMinutesDialog.actionPointsCount || 0}</Text>
								</div>
								{showMinutesDialog.recordedByName && (
									<div>
										<Label>Recorded By</Label>
										<Text>{showMinutesDialog.recordedByName}</Text>
									</div>
								)}
								{showMinutesDialog.approvedByName && (
									<div>
										<Label>Approved By</Label>
										<Text>{showMinutesDialog.approvedByName}</Text>
									</div>
								)}
							</div>
							{showMinutesDialog.agenda && (
								<div>
									<Label>Agenda</Label>
									<Text>{showMinutesDialog.agenda}</Text>
								</div>
							)}
							{showMinutesDialog.discussionPoints && (
								<div>
									<Label>Discussion Points</Label>
									<Text>{showMinutesDialog.discussionPoints}</Text>
								</div>
							)}
							{showMinutesDialog.decisionsMade && (
								<div>
									<Label>Decisions Made</Label>
									<Text>{showMinutesDialog.decisionsMade}</Text>
								</div>
							)}
							{showMinutesDialog.actionPointsSummary && (
								<div>
									<Label>Action Points Summary</Label>
									<Text>{showMinutesDialog.actionPointsSummary}</Text>
								</div>
							)}
							{showMinutesDialog.nextSteps && (
								<div>
									<Label>Next Steps</Label>
									<Text>{showMinutesDialog.nextSteps}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Action Item Detail Dialog */}
			<Dialog open={showActionItemDialog !== null} onOpenChange={(open) => {
				if (!open) setShowActionItemDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Action Item Details</DialogTitle>
						<DialogDescription>
							{showActionItemDialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showActionItemDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Action Item ID</Label>
									<Text className="font-mono">{showActionItemDialog.id}</Text>
								</div>
								<div>
									<Label>Meeting</Label>
									<Text>{showActionItemDialog.meetingTitle || showActionItemDialog.meetingReference || 'N/A'}</Text>
								</div>
								<div>
									<Label>Assigned To</Label>
									<Text>{showActionItemDialog.assignedToName || 'Unassigned'}</Text>
								</div>
								<div>
									<Label>Due Date</Label>
									<Text>{showActionItemDialog.dueDate ? format(new Date(showActionItemDialog.dueDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
								<div>
									<Label>Priority</Label>
									<Badge className={getPriorityColor(showActionItemDialog.priority || 'medium')}>
										{(showActionItemDialog.priority || 'medium').charAt(0).toUpperCase() + (showActionItemDialog.priority || 'medium').slice(1)}
									</Badge>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showActionItemDialog.status || 'open')}>
										{getStatusLabel(showActionItemDialog.status || 'open')}
									</Badge>
								</div>
								<div>
									<Label>Completion</Label>
									<div className="flex items-center gap-2">
										<Progress value={showActionItemDialog.completionPercentage || 0} className="w-32 h-2" />
										<span className="text-sm">{showActionItemDialog.completionPercentage || 0}%</span>
									</div>
								</div>
							</div>
							{showActionItemDialog.description && (
								<div>
									<Label>Description</Label>
									<Text>{showActionItemDialog.description}</Text>
								</div>
							)}
							{showActionItemDialog.notes && (
								<div>
									<Label>Notes</Label>
									<Text>{showActionItemDialog.notes}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			{/* Responsibility Detail Dialog */}
			<Dialog open={showResponsibilityDialog !== null} onOpenChange={(open) => {
				if (!open) setShowResponsibilityDialog(null);
			}}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Responsibility Details</DialogTitle>
						<DialogDescription>
							{showResponsibilityDialog?.title}
						</DialogDescription>
					</DialogHeader>
					{showResponsibilityDialog && (
						<div className="space-y-4 py-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label>Responsibility ID</Label>
									<Text className="font-mono">{showResponsibilityDialog.id}</Text>
								</div>
								<div>
									<Label>Type</Label>
									<Text>{showResponsibilityDialog.responsibilityType || 'Action Item'}</Text>
								</div>
								<div>
									<Label>Meeting</Label>
									<Text>{showResponsibilityDialog.meetingTitle || showResponsibilityDialog.meetingReference || 'N/A'}</Text>
								</div>
								<div>
									<Label>Action Item</Label>
									<Text>{showResponsibilityDialog.actionItemTitle || showResponsibilityDialog.actionItemReference || 'N/A'}</Text>
								</div>
								<div>
									<Label>Assigned To</Label>
									<Text>{showResponsibilityDialog.assignedToName || 'Unassigned'}</Text>
								</div>
								<div>
									<Label>Due Date</Label>
									<Text>{showResponsibilityDialog.dueDate ? format(new Date(showResponsibilityDialog.dueDate), 'MMM dd, yyyy') : 'N/A'}</Text>
								</div>
								<div>
									<Label>Priority</Label>
									<Badge className={getPriorityColor(showResponsibilityDialog.priority || 'medium')}>
										{(showResponsibilityDialog.priority || 'medium').charAt(0).toUpperCase() + (showResponsibilityDialog.priority || 'medium').slice(1)}
									</Badge>
								</div>
								<div>
									<Label>Status</Label>
									<Badge className={getStatusColor(showResponsibilityDialog.status || 'pending')}>
										{getStatusLabel(showResponsibilityDialog.status || 'pending')}
									</Badge>
								</div>
								<div>
									<Label>Completion</Label>
									<div className="flex items-center gap-2">
										<Progress value={showResponsibilityDialog.completionPercentage || 0} className="w-32 h-2" />
										<span className="text-sm">{showResponsibilityDialog.completionPercentage || 0}%</span>
									</div>
								</div>
							</div>
							{showResponsibilityDialog.description && (
								<div>
									<Label>Description</Label>
									<Text>{showResponsibilityDialog.description}</Text>
								</div>
							)}
							{showResponsibilityDialog.notes && (
								<div>
									<Label>Notes</Label>
									<Text>{showResponsibilityDialog.notes}</Text>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
}

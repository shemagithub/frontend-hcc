import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate, useLocation } from "react-router";
import { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import { Calendar } from "@/ui/calendar";
import { Textarea } from "@/ui/textarea";

// Mock data
const mockMeetings = [
	{ id: 1, title: "WASAC Project Status Review", date: "2024-02-20", time: "10:00 AM", attendees: ["Project Manager", "Dr. Sarah Johnson", "Client"], type: "Client", status: "Scheduled" },
	{ id: 2, title: "Department Weekly Meeting", date: "2024-02-22", time: "2:00 PM", attendees: ["Department Director", "All Project Managers"], type: "Internal", status: "Scheduled" },
	{ id: 3, title: "RWB Infrastructure Review", date: "2024-02-25", time: "11:00 AM", attendees: ["Project Manager", "Eng. Michael Brown"], type: "Internal", status: "Scheduled" },
];

const mockMinutes = [
	{ id: 1, meeting: "WASAC Project Status Review", date: "2024-02-15", attendees: 5, actionPoints: 3, summary: "Discussed design progress. Client requested additional specifications. Action: Update design by Feb 20." },
	{ id: 2, meeting: "Department Weekly Meeting", date: "2024-02-10", attendees: 8, actionPoints: 5, summary: "Reviewed all active projects. Budget utilization discussed. Action: Prepare detailed budget report." },
];

const actionItems = [
	{ id: 1, meeting: "WASAC Project Status Review", action: "Update design specifications", assignedTo: "Dr. Sarah Johnson", dueDate: "2024-02-20", status: "In Progress", priority: "High" },
	{ id: 2, meeting: "Department Weekly Meeting", action: "Prepare budget report", assignedTo: "Project Manager", dueDate: "2024-02-18", status: "Open", priority: "Medium" },
	{ id: 3, meeting: "RWB Infrastructure Review", action: "Complete ESIA documentation", assignedTo: "Dr. Emily Davis", dueDate: "2024-02-22", status: "Open", priority: "High" },
];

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

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Meetings & Actions</h1>
					<Text className="text-gray-600 mt-1">
						Manage meeting schedules, minutes, and action items tracking
					</Text>
				</div>
				<div className="flex items-center gap-2">
					<Button>
						<Icon icon="solar:calendar-add-bold-duotone" size={16} className="mr-2" />
						Schedule Meeting
					</Button>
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
							<CardTitle>Meetings Management</CardTitle>
						</CardHeader>
						<CardContent>
							<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
								<TabsList className="grid w-full grid-cols-4">
									<TabsTrigger value="schedules">Meeting Schedules</TabsTrigger>
									<TabsTrigger value="minutes">Minutes of Meetings</TabsTrigger>
									<TabsTrigger value="actions">Action Items</TabsTrigger>
									<TabsTrigger value="responsibilities">Responsibilities</TabsTrigger>
								</TabsList>

								<TabsContent value="schedules" className="mt-4">
									<div className="space-y-4">
										{mockMeetings.map((meeting) => (
											<div key={meeting.id} className="p-4 rounded-lg border">
												<div className="flex items-start justify-between mb-2">
													<div className="flex-1">
														<Text className="font-semibold text-lg">{meeting.title}</Text>
														<div className="flex items-center gap-4 mt-1">
															<Text variant="body2" className="text-muted-foreground">
																<Icon icon="solar:calendar-bold-duotone" size={14} className="inline mr-1" />
																{new Date(meeting.date).toLocaleDateString()} at {meeting.time}
															</Text>
															<Badge variant="secondary">{meeting.type}</Badge>
														</div>
														<Text variant="body2" className="text-muted-foreground mt-2">
															Attendees: {meeting.attendees.join(", ")}
														</Text>
													</div>
													<Badge variant="default">{meeting.status}</Badge>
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
								</TabsContent>

								<TabsContent value="minutes" className="mt-4">
									<div className="space-y-4">
										{mockMinutes.map((minute) => (
											<Card key={minute.id}>
												<CardHeader>
													<CardTitle className="text-lg">{minute.meeting}</CardTitle>
													<Text variant="body2" className="text-muted-foreground">
														{new Date(minute.date).toLocaleDateString()} • {minute.attendees} attendees • {minute.actionPoints} action points
													</Text>
												</CardHeader>
												<CardContent>
													<Text variant="body2" className="text-muted-foreground">
														{minute.summary}
													</Text>
													<Button variant="outline" size="sm" className="mt-3">
														<Icon icon="solar:document-text-bold-duotone" size={14} className="mr-1" />
														View Full Minutes
													</Button>
												</CardContent>
											</Card>
										))}
									</div>
								</TabsContent>

								<TabsContent value="actions" className="mt-4">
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
											{actionItems.map((item) => (
												<TableRow key={item.id}>
													<TableCell className="font-medium">{item.action}</TableCell>
													<TableCell>{item.meeting}</TableCell>
													<TableCell>{item.assignedTo}</TableCell>
													<TableCell>{new Date(item.dueDate).toLocaleDateString()}</TableCell>
													<TableCell>
														<Badge variant={item.priority === "High" ? "secondary" : "default"}>
															{item.priority}
														</Badge>
													</TableCell>
													<TableCell>
														<Badge variant={item.status === "In Progress" ? "secondary" : "outline"}>
															{item.status}
														</Badge>
													</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</TabsContent>

								<TabsContent value="responsibilities" className="mt-4">
									<div className="space-y-4">
										{actionItems.map((item) => (
											<Card key={item.id}>
												<CardContent className="pt-6">
													<div className="flex items-start justify-between">
														<div className="flex-1">
															<Text className="font-semibold">{item.action}</Text>
															<Text variant="body2" className="text-muted-foreground">
																From: {item.meeting} • Due: {new Date(item.dueDate).toLocaleDateString()}
															</Text>
														</div>
														<div className="text-right">
															<Text className="font-medium">{item.assignedTo}</Text>
															<Badge variant={item.status === "In Progress" ? "secondary" : "outline"} className="mt-1">
																{item.status}
															</Badge>
														</div>
													</div>
												</CardContent>
											</Card>
										))}
									</div>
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
									{mockMeetings
										.filter(m => new Date(m.date).toDateString() === new Date().toDateString())
										.map((meeting) => (
											<div key={meeting.id} className="p-2 rounded border text-sm">
												<Text className="font-medium">{meeting.title}</Text>
												<Text variant="body2" className="text-muted-foreground">{meeting.time}</Text>
											</div>
										))}
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}


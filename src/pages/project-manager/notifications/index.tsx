import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState } from "react";
import { ScrollArea } from "@/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";

// Mock data
const notifications = [
	{ id: 1, type: "urgent", title: "ESIA Documentation Review overdue", message: "RWB Infrastructure project - Review required immediately", time: "2h ago", read: false, project: "RWB Infrastructure" },
	{ id: 2, type: "warning", title: "Design Report pending review", message: "WASAC Water Supply - Design Report submitted for review", time: "5h ago", read: false, project: "WASAC Water Supply" },
	{ id: 3, type: "info", title: "New deliverable submitted", message: "REMA Impact Study - Feasibility Report submitted", time: "1d ago", read: true, project: "REMA Impact Study" },
	{ id: 4, type: "success", title: "Deliverable approved", message: "REMA Impact Study - Feasibility Report approved by Department Director", time: "2d ago", read: true, project: "REMA Impact Study" },
	{ id: 5, type: "info", title: "Meeting scheduled", message: "WASAC Project Status Review scheduled for Feb 20, 2024", time: "3d ago", read: true },
	{ id: 6, type: "warning", title: "Task overdue", message: "ESIA Documentation Review task is overdue", time: "4d ago", read: true, project: "RWB Infrastructure" },
];

export default function NotificationsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("all");
	const [notificationsList, setNotificationsList] = useState(notifications);

	const markAsRead = (id: number) => {
		setNotificationsList(notificationsList.map(n => n.id === id ? { ...n, read: true } : n));
	};

	const markAllAsRead = () => {
		setNotificationsList(notificationsList.map(n => ({ ...n, read: true })));
	};

	const deleteNotification = (id: number) => {
		setNotificationsList(notificationsList.filter(n => n.id !== id));
	};

	const filteredNotifications = notificationsList.filter(n => {
		if (activeTab === "unread") return !n.read;
		if (activeTab === "urgent") return n.type === "urgent";
		return true;
	});

	const unreadCount = notificationsList.filter(n => !n.read).length;

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
					<Text className="text-gray-600 mt-1">
						Stay updated with deadline alerts, approval requests, and risk escalation notices
					</Text>
				</div>
				<div className="flex items-center gap-2">
					{unreadCount > 0 && (
						<Button variant="outline" onClick={markAllAsRead}>
							<Icon icon="solar:check-read-bold-duotone" size={16} className="mr-2" />
							Mark All as Read
						</Button>
					)}
					<Button variant="outline" onClick={() => navigate("/project-manager/dashboard")}>
						<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
						Back to Dashboard
					</Button>
				</div>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Notifications</CardTitle>
						<Icon icon="solar:bell-bing-bold-duotone" size={20} className="text-blue-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-blue-600">{notificationsList.length}</div>
						<Text variant="body2" className="text-muted-foreground">
							All notifications
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Unread</CardTitle>
						<Icon icon="solar:letter-unread-bold-duotone" size={20} className="text-orange-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-orange-600">{unreadCount}</div>
						<Text variant="body2" className="text-muted-foreground">
							Requires attention
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Urgent</CardTitle>
						<Icon icon="solar:danger-triangle-bold-duotone" size={20} className="text-red-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{notificationsList.filter(n => n.type === "urgent").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							High priority
						</Text>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Warnings</CardTitle>
						<Icon icon="solar:shield-warning-bold-duotone" size={20} className="text-yellow-600" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-yellow-600">
							{notificationsList.filter(n => n.type === "warning").length}
						</div>
						<Text variant="body2" className="text-muted-foreground">
							Need review
						</Text>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Notifications</CardTitle>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className="grid w-full grid-cols-3">
							<TabsTrigger value="all">All Notifications</TabsTrigger>
							<TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
							<TabsTrigger value="urgent">Urgent</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							<ScrollArea className="h-[600px]">
								<div className="space-y-2">
									{filteredNotifications.map((notification) => (
										<div
											key={notification.id}
											className={`p-4 rounded-lg border ${
												!notification.read ? "bg-blue-50 border-blue-200" : ""
											} ${
												notification.type === "urgent" ? "border-red-200 bg-red-50" :
												notification.type === "warning" ? "border-yellow-200 bg-yellow-50" :
												notification.type === "success" ? "border-green-200 bg-green-50" :
												""
											}`}
										>
											<div className="flex items-start justify-between">
												<div className="flex items-start gap-3 flex-1">
													<Icon
														icon={
															notification.type === "urgent" ? "solar:danger-triangle-bold-duotone" :
															notification.type === "warning" ? "solar:shield-warning-bold-duotone" :
															notification.type === "success" ? "solar:check-circle-bold-duotone" :
															"solar:info-circle-bold-duotone"
														}
														size={20}
														className={
															notification.type === "urgent" ? "text-red-600 mt-1" :
															notification.type === "warning" ? "text-yellow-600 mt-1" :
															notification.type === "success" ? "text-green-600 mt-1" :
															"text-blue-600 mt-1"
														}
													/>
													<div className="flex-1">
														<div className="flex items-center gap-2 mb-1">
															<Text className="font-semibold">{notification.title}</Text>
															{!notification.read && (
																<Badge variant="default" className="bg-blue-600">New</Badge>
															)}
															{notification.project && (
																<Badge variant="secondary">{notification.project}</Badge>
															)}
														</div>
														<Text variant="body2" className="text-muted-foreground mb-2">
															{notification.message}
														</Text>
														<Text variant="body2" className="text-xs text-muted-foreground">
															{notification.time}
														</Text>
													</div>
												</div>
												<div className="flex items-center gap-2">
													{!notification.read && (
														<Button
															variant="ghost"
															size="sm"
															onClick={() => markAsRead(notification.id)}
														>
															<Icon icon="solar:check-read-bold-duotone" size={16} />
														</Button>
													)}
													<Button
														variant="ghost"
														size="sm"
														onClick={() => deleteNotification(notification.id)}
													>
														<Icon icon="solar:trash-bin-trash-bold-duotone" size={16} />
													</Button>
												</div>
											</div>
										</div>
									))}
									{filteredNotifications.length === 0 && (
										<div className="text-center py-8 text-muted-foreground">
											No notifications found.
										</div>
									)}
								</div>
							</ScrollArea>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


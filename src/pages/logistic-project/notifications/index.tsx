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
	{ id: 1, type: "urgent", title: "Urgent transport needed for WASAC project", message: "Site visit required immediately", time: "2h ago", read: false, project: "WASAC Water Supply" },
	{ id: 2, type: "warning", message: "Fuel approval pending for Truck-003", time: "5h ago", read: false, project: "REMA Impact Study" },
	{ id: 3, type: "info", title: "Vehicle breakdown alert", message: "Van-002 requires immediate attention", time: "1d ago", read: true, project: "RWB Infrastructure" },
];

export default function NotificationsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("all");
	const [notificationsList, setNotificationsList] = useState(notifications);

	const markAsRead = (id: number) => {
		setNotificationsList(notificationsList.map(n => n.id === id ? { ...n, read: true } : n));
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
						Urgent project transport needs, fuel approval status, and vehicle alerts
					</Text>
				</div>
				<Button variant="outline" onClick={() => navigate("/logistic-project/dashboard")}>
					<Icon icon="solar:arrow-left-bold-duotone" size={16} className="mr-2" />
					Back to Dashboard
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Notifications ({unreadCount} unread)</CardTitle>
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
												""
											}`}
										>
											<div className="flex items-start justify-between">
												<div className="flex items-start gap-3 flex-1">
													<Icon
														icon={notification.type === "urgent" ? "solar:danger-triangle-bold-duotone" : "solar:info-circle-bold-duotone"}
														size={20}
														className={notification.type === "urgent" ? "text-red-600 mt-0.5" : "text-blue-600 mt-0.5"}
													/>
													<div className="flex-1">
														<div className="flex items-center gap-2 mb-1">
															<Text className="font-semibold">{notification.title || notification.message}</Text>
															{!notification.read && <Badge variant="default" className="bg-blue-600">New</Badge>}
															{notification.project && <Badge variant="secondary">{notification.project}</Badge>}
														</div>
														{notification.title && (
															<Text variant="body2" className="text-muted-foreground mb-2">
																{notification.message}
															</Text>
														)}
														<Text variant="body2" className="text-xs text-muted-foreground">
															{notification.time}
														</Text>
													</div>
												</div>
												{!notification.read && (
													<Button variant="ghost" size="sm" onClick={() => markAsRead(notification.id)}>
														<Icon icon="solar:check-read-bold-duotone" size={16} />
													</Button>
												)}
											</div>
										</div>
									))}
								</div>
							</ScrollArea>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}


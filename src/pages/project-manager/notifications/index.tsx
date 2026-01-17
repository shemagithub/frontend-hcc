import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Icon } from "@/components/icon";
import { Text } from "@/ui/typography";
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { ScrollArea } from "@/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/tabs";
import notificationService, { Notification, NotificationStats } from "@/api/services/notificationService";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function NotificationsPage() {
	const navigate = useNavigate();
	const [activeTab, setActiveTab] = useState("all");
	const [notifications, setNotifications] = useState<Notification[]>([]);
	const [stats, setStats] = useState<NotificationStats | null>(null);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		loadNotifications();
		loadStats();
	}, [activeTab]);

	const loadNotifications = async () => {
		try {
			setLoading(true);
			const params: any = {};
			
			if (activeTab === 'unread') {
				params.isRead = false;
			} else if (activeTab === 'urgent') {
				params.type = 'urgent';
			}
			
			const response = await notificationService.getNotifications(params);
			setNotifications(response.data);
			setStats(response.stats);
		} catch (error: any) {
			console.error('Error loading notifications:', error);
			toast.error(error?.response?.data?.message || 'Failed to load notifications');
		} finally {
			setLoading(false);
		}
	};

	const loadStats = async () => {
		try {
			const statsData = await notificationService.getNotificationStats();
			setStats(statsData);
		} catch (error: any) {
			console.error('Error loading stats:', error);
		}
	};

	const markAsRead = async (id: string | number) => {
		try {
			await notificationService.markAsRead(id);
			await loadNotifications();
			await loadStats();
			toast.success('Notification marked as read');
		} catch (error: any) {
			console.error('Error marking as read:', error);
			toast.error(error?.response?.data?.message || 'Failed to mark notification as read');
		}
	};

	const markAllAsRead = async () => {
		try {
			await notificationService.markAllAsRead();
			await loadNotifications();
			await loadStats();
			toast.success('All notifications marked as read');
		} catch (error: any) {
			console.error('Error marking all as read:', error);
			toast.error(error?.response?.data?.message || 'Failed to mark all notifications as read');
		}
	};

	const deleteNotification = async (id: string | number) => {
		try {
			await notificationService.deleteNotification(id);
			await loadNotifications();
			await loadStats();
			toast.success('Notification deleted');
		} catch (error: any) {
			console.error('Error deleting notification:', error);
			toast.error(error?.response?.data?.message || 'Failed to delete notification');
		}
	};

	const getTypeIcon = (type: string) => {
		switch (type) {
			case 'urgent':
				return 'solar:danger-triangle-bold-duotone';
			case 'warning':
				return 'solar:shield-warning-bold-duotone';
			case 'success':
				return 'solar:check-circle-bold-duotone';
			case 'error':
				return 'solar:close-circle-bold-duotone';
			default:
				return 'solar:info-circle-bold-duotone';
		}
	};

	const getTypeColor = (type: string) => {
		switch (type) {
			case 'urgent':
				return 'text-red-600';
			case 'warning':
				return 'text-yellow-600';
			case 'success':
				return 'text-green-600';
			case 'error':
				return 'text-red-600';
			default:
				return 'text-blue-600';
		}
	};

	const getTypeBgColor = (type: string) => {
		switch (type) {
			case 'urgent':
				return 'border-red-200 bg-red-50';
			case 'warning':
				return 'border-yellow-200 bg-yellow-50';
			case 'success':
				return 'border-green-200 bg-green-50';
			case 'error':
				return 'border-red-200 bg-red-50';
			default:
				return '';
		}
	};

	const unreadCount = stats?.unread || 0;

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
						<Button variant="outline" onClick={markAllAsRead} disabled={loading}>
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
						<div className="text-2xl font-bold text-blue-600">{stats?.total || 0}</div>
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
						<div className="text-2xl font-bold text-red-600">{stats?.urgent || 0}</div>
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
						<div className="text-2xl font-bold text-yellow-600">{stats?.warning || 0}</div>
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
							<TabsTrigger value="urgent">Urgent ({stats?.urgent || 0})</TabsTrigger>
						</TabsList>

						<TabsContent value={activeTab} className="mt-4">
							{loading ? (
								<div className="text-center py-8">
									<Text>Loading notifications...</Text>
								</div>
							) : (
								<ScrollArea className="h-[600px]">
									<div className="space-y-2">
										{notifications.map((notification) => (
											<div
												key={notification.id}
												className={`p-4 rounded-lg border ${
													!notification.isRead ? "bg-blue-50 border-blue-200" : ""
												} ${getTypeBgColor(notification.type)}`}
											>
												<div className="flex items-start justify-between">
													<div className="flex items-start gap-3 flex-1">
														<Icon
															icon={getTypeIcon(notification.type)}
															size={20}
															className={`${getTypeColor(notification.type)} mt-1`}
														/>
														<div className="flex-1">
															<div className="flex items-center gap-2 mb-1">
																<Text className="font-semibold">{notification.title}</Text>
																{!notification.isRead && (
																	<Badge variant="default" className="bg-blue-600">New</Badge>
																)}
																{notification.projectName && (
																	<Badge variant="secondary">{notification.projectName}</Badge>
																)}
																{notification.priority === 'urgent' && (
																	<Badge variant="destructive">Urgent</Badge>
																)}
															</div>
															<Text variant="body2" className="text-muted-foreground mb-2">
																{notification.message}
															</Text>
															<div className="flex items-center gap-2">
																<Text variant="body2" className="text-xs text-muted-foreground">
																	{notification.createdAt && formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
																</Text>
																{notification.category && (
																	<>
																		<Text variant="body2" className="text-xs text-muted-foreground">•</Text>
																		<Text variant="body2" className="text-xs text-muted-foreground capitalize">
																			{notification.category}
																		</Text>
																	</>
																)}
															</div>
														</div>
													</div>
													<div className="flex items-center gap-2">
														{!notification.isRead && (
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
										{notifications.length === 0 && (
											<div className="text-center py-8 text-muted-foreground">
												No notifications found.
											</div>
										)}
									</div>
								</ScrollArea>
							)}
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>
		</div>
	);
}

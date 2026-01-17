import apiClient from '../apiClient';

export interface Notification {
  id: string;
  dbId?: number;
  recipientId: number;
  recipientName?: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'urgent' | 'error';
  category: 'task' | 'deliverable' | 'review' | 'expense' | 'meeting' | 'risk' | 'issue' | 'project' | 'system' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'unread' | 'read' | 'archived';
  isRead: boolean;
  readAt?: string;
  projectId?: number;
  projectName?: string;
  projectCode?: string;
  relatedItemType?: string;
  relatedItemId?: number;
  actionUrl?: string;
  metadata?: any;
  createdBy?: number;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  archived: number;
  urgent: number;
  warning: number;
  success: number;
  info: number;
  urgentPriority: number;
  highPriority: number;
}

export interface NotificationListResponse {
  success: boolean;
  data: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats: NotificationStats;
}

export interface NotificationQueryParams {
  status?: 'unread' | 'read' | 'archived' | 'all';
  isRead?: boolean;
  type?: 'info' | 'success' | 'warning' | 'urgent' | 'error';
  category?: 'task' | 'deliverable' | 'review' | 'expense' | 'meeting' | 'risk' | 'issue' | 'project' | 'system' | 'other';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  projectId?: number;
  search?: string;
  page?: number;
  limit?: number;
}

const notificationService = {
  // Get all notifications
  async getNotifications(params?: NotificationQueryParams): Promise<NotificationListResponse> {
    const response = await apiClient.get('/api/notifications', { params });
    return response.data;
  },

  // Get notification by ID
  async getNotificationById(id: string | number): Promise<Notification> {
    const response = await apiClient.get(`/api/notifications/${id}`);
    return response.data.data;
  },

  // Mark notification as read
  async markAsRead(id: string | number): Promise<Notification> {
    const response = await apiClient.post(`/api/notifications/${id}/read`);
    return response.data.data;
  },

  // Mark all notifications as read
  async markAllAsRead(): Promise<{ count: number }> {
    const response = await apiClient.post('/api/notifications/mark-all-read');
    return response.data;
  },

  // Update notification
  async updateNotification(id: string | number, data: Partial<Notification>): Promise<Notification> {
    const response = await apiClient.put(`/api/notifications/${id}`, data);
    return response.data.data;
  },

  // Delete notification
  async deleteNotification(id: string | number): Promise<void> {
    await apiClient.delete(`/api/notifications/${id}`);
  },

  // Get notification statistics
  async getNotificationStats(): Promise<NotificationStats> {
    const response = await apiClient.get('/api/notifications/stats');
    return response.data.data;
  },

  // Create notification (for admin/system use)
  async createNotification(data: {
    recipientId: number;
    recipientName?: string;
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'urgent' | 'error';
    category?: 'task' | 'deliverable' | 'review' | 'expense' | 'meeting' | 'risk' | 'issue' | 'project' | 'system' | 'other';
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    projectId?: number;
    relatedItemType?: string;
    relatedItemId?: number;
    actionUrl?: string;
    metadata?: any;
  }): Promise<Notification> {
    const response = await apiClient.post('/api/notifications', data);
    return response.data.data;
  }
};

export default notificationService;

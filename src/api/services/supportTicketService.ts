import apiClientInstance from '../apiClient';

export interface TicketMessage {
  id?: number;
  ticketId: number;
  message: string;
  authorId?: number | null;
  authorName: string;
  authorEmail?: string;
  authorType: 'customer' | 'support_agent' | 'system';
  attachments?: string[];
  createdAt?: string;
}

export interface SupportTicket {
  id?: string;
  dbId?: number;
  title: string;
  description: string;
  category: 'Technical Issue' | 'Integration Issue' | 'Billing Question' | 'Performance Issue' | 'Feature Request' | 'General Question';
  status: 'open' | 'in_progress' | 'under_review' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  submittedBy?: number | null;
  submittedByName?: string | null;
  submittedByEmail?: string | null;
  assignedTo?: number | null;
  assignedToName?: string | null;
  attachments?: string[];
  messages?: TicketMessage[];
  createdAt?: string;
  updatedAt?: string;
  resolvedAt?: string | null;
}

export interface CreateSupportTicketRequest {
  title: string;
  description: string;
  category: 'Technical Issue' | 'Integration Issue' | 'Billing Question' | 'Performance Issue' | 'Feature Request' | 'General Question';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  submittedByEmail?: string;
  attachments?: string[];
}

export interface UpdateSupportTicketRequest {
  title?: string;
  description?: string;
  category?: string;
  status?: 'open' | 'in_progress' | 'under_review' | 'resolved' | 'closed';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: number | null;
  assignedToName?: string | null;
  attachments?: string[];
}

export interface SupportTicketQueryParams {
  search?: string;
  status?: string;
  priority?: string;
  category?: string;
  submittedBy?: number;
  assignedTo?: number;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

export interface SupportTicketListResponse {
  success: boolean;
  data: SupportTicket[];
  message?: string;
}

export interface SupportTicketResponse {
  success: boolean;
  data: SupportTicket;
  message?: string;
}

export interface TicketStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  urgent: number;
  high: number;
}

const createSupportTicket = async (data: CreateSupportTicketRequest): Promise<SupportTicketResponse> => {
  try {
    const response = await apiClientInstance.post('/support-tickets', data);
    return response;
  } catch (error: any) {
    console.error('Error creating support ticket:', error);
    throw new Error(error.response?.data?.message || 'Failed to create support ticket');
  }
};

const getSupportTickets = async (params?: SupportTicketQueryParams): Promise<SupportTicketListResponse> => {
  try {
    const response = await apiClientInstance.get('/support-tickets', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching support tickets:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch support tickets');
  }
};

const getSupportTicketById = async (id: string | number): Promise<SupportTicketResponse> => {
  try {
    const response = await apiClientInstance.get(`/support-tickets/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching support ticket:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch support ticket');
  }
};

const updateSupportTicket = async (id: string | number, data: UpdateSupportTicketRequest): Promise<SupportTicketResponse> => {
  try {
    const response = await apiClientInstance.put(`/support-tickets/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating support ticket:', error);
    throw new Error(error.response?.data?.message || 'Failed to update support ticket');
  }
};

const deleteSupportTicket = async (id: string | number): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiClientInstance.delete(`/support-tickets/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting support ticket:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete support ticket');
  }
};

const addTicketMessage = async (id: string | number, message: string, attachments?: string[]): Promise<{ success: boolean; data: TicketMessage; message?: string }> => {
  try {
    const response = await apiClientInstance.post(`/support-tickets/${id}/messages`, { message, attachments });
    return response;
  } catch (error: any) {
    console.error('Error adding ticket message:', error);
    throw new Error(error.response?.data?.message || 'Failed to add message');
  }
};

const getTicketStats = async (): Promise<{ success: boolean; data: TicketStats }> => {
  try {
    const response = await apiClientInstance.get('/support-tickets/stats');
    return response;
  } catch (error: any) {
    console.error('Error fetching ticket stats:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch ticket stats');
  }
};

const supportTicketService = {
  createSupportTicket,
  getSupportTickets,
  getSupportTicketById,
  updateSupportTicket,
  deleteSupportTicket,
  addTicketMessage,
  getTicketStats,
};

export default supportTicketService;

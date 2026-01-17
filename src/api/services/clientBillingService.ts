import apiClientInstance from '../apiClient';

export interface ClientBilling {
  id?: number;
  billingId?: string;
  clientId: number;
  projectId?: number | null;
  billingDate: string;
  dueDate: string;
  amount: number;
  currency?: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  invoiceId?: string | null;
  description?: string | null;
  paymentDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'credit_card' | 'other' | null;
  referenceNumber?: string | null;
  notes?: string | null;
  createdBy?: number | null;
  createdByName?: string | null;
  createdAt?: string;
  updatedAt?: string;
  // Joined data
  clientName?: string;
  clientCompany?: string;
  clientEmail?: string;
  projectName?: string;
  projectCode?: string;
}

export interface CreateClientBillingRequest {
  billingId?: string;
  clientId: number;
  projectId?: number | null;
  billingDate: string;
  dueDate: string;
  amount: number;
  currency?: string;
  status?: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  invoiceId?: string | null;
  description?: string | null;
  paymentDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'credit_card' | 'other' | null;
  referenceNumber?: string | null;
  notes?: string | null;
}

export interface UpdateClientBillingRequest {
  clientId?: number;
  projectId?: number | null;
  billingDate?: string;
  dueDate?: string;
  amount?: number;
  currency?: string;
  status?: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  invoiceId?: string | null;
  description?: string | null;
  paymentDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'credit_card' | 'other' | null;
  referenceNumber?: string | null;
  notes?: string | null;
}

export interface ClientBillingQueryParams {
  clientId?: number;
  projectId?: number;
  status?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface ClientBillingListResponse {
  success: boolean;
  data: ClientBilling[];
  stats: {
    total: number;
    totalPaid: number;
    totalOverdue: number;
    totalPending: number;
    totalAmount: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

const createClientBilling = async (data: CreateClientBillingRequest) => {
  try {
    const response = await apiClientInstance.post('/client-billings', data);
    return response;
  } catch (error: any) {
    console.error('Error creating client billing:', error);
    throw new Error(error.response?.data?.message || 'Failed to create client billing');
  }
};

const getClientBillings = async (params?: ClientBillingQueryParams): Promise<ClientBillingListResponse> => {
  try {
    const response = await apiClientInstance.get('/client-billings', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching client billings:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch client billings');
  }
};

const getClientBillingById = async (id: string | number) => {
  try {
    const response = await apiClientInstance.get(`/client-billings/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching client billing:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch client billing');
  }
};

const updateClientBilling = async (id: string | number, data: UpdateClientBillingRequest) => {
  try {
    const response = await apiClientInstance.put(`/client-billings/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating client billing:', error);
    throw new Error(error.response?.data?.message || 'Failed to update client billing');
  }
};

const deleteClientBilling = async (id: string | number) => {
  try {
    const response = await apiClientInstance.delete(`/client-billings/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting client billing:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete client billing');
  }
};

const getClientBillingStats = async (params?: { clientId?: number; projectId?: number; startDate?: string; endDate?: string }) => {
  try {
    const response = await apiClientInstance.get('/client-billings/stats', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching client billing stats:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch client billing statistics');
  }
};

const clientBillingService = {
  createClientBilling,
  getClientBillings,
  getClientBillingById,
  updateClientBilling,
  deleteClientBilling,
  getClientBillingStats,
};

export default clientBillingService;

import apiClientInstance from '../apiClient';

export interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id?: number;
  invoiceId?: string;
  clientId?: number | null;
  projectId?: number | null;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  subtotal: number;
  taxRate?: number;
  taxAmount?: number;
  discount?: number;
  totalAmount: number;
  currency?: string;
  description?: string | null;
  items?: InvoiceItem[] | null;
  createdBy?: number | null;
  createdByName?: string | null;
  sentDate?: string | null;
  paidDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'credit_card' | 'other' | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
  // Joined data
  clientName?: string;
  clientCompany?: string;
  clientEmail?: string;
  projectName?: string;
  projectCode?: string;
  creatorFirstName?: string;
  creatorLastName?: string;
}

export interface CreateInvoiceRequest {
  invoiceId?: string;
  clientId?: number | null;
  projectId?: number | null;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  status?: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  subtotal?: number;
  taxRate?: number;
  taxAmount?: number;
  discount?: number;
  totalAmount?: number;
  currency?: string;
  description?: string | null;
  items?: InvoiceItem[] | null;
  sentDate?: string | null;
  paidDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'credit_card' | 'other' | null;
  notes?: string | null;
}

export interface UpdateInvoiceRequest {
  clientId?: number | null;
  projectId?: number | null;
  invoiceNumber?: string;
  invoiceDate?: string;
  dueDate?: string;
  status?: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  subtotal?: number;
  taxRate?: number;
  taxAmount?: number;
  discount?: number;
  totalAmount?: number;
  currency?: string;
  description?: string | null;
  items?: InvoiceItem[] | null;
  sentDate?: string | null;
  paidDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'credit_card' | 'other' | null;
  notes?: string | null;
}

export interface InvoiceQueryParams {
  search?: string;
  clientId?: number;
  projectId?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  departmentId?: number;
  departmentName?: string;
  page?: number;
  limit?: number;
}

export interface InvoiceListResponse {
  success: boolean;
  data: Invoice[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats: {
    total: number;
    paid: number;
    pending: number;
    overdue: number;
    totalAmount: number;
    paidAmount: number;
  };
}

export interface InvoiceResponse {
  success: boolean;
  data: Invoice;
  message?: string;
}

const createInvoice = async (data: CreateInvoiceRequest): Promise<InvoiceResponse> => {
  try {
    const response = await apiClientInstance.post('/invoices', data);
    return response;
  } catch (error: any) {
    console.error('Error creating invoice:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to create invoice. Please try again.');
    }
  }
};

const getInvoices = async (params?: InvoiceQueryParams): Promise<InvoiceListResponse> => {
  try {
    const response = await apiClientInstance.get('/invoices', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching invoices:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch invoices. Please try again.');
    }
  }
};

const getInvoiceById = async (id: string | number): Promise<InvoiceResponse> => {
  try {
    const response = await apiClientInstance.get(`/invoices/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching invoice:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Invoice not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch invoice. Please try again.');
    }
  }
};

const updateInvoice = async (id: string | number, data: UpdateInvoiceRequest): Promise<InvoiceResponse> => {
  try {
    const response = await apiClientInstance.put(`/invoices/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating invoice:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Invoice not found.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to update invoice. Please try again.');
    }
  }
};

const deleteInvoice = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClientInstance.delete(`/invoices/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting invoice:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Invoice not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to delete invoice. Please try again.');
    }
  }
};

const getInvoiceStats = async (): Promise<{ success: boolean; data: InvoiceListResponse['stats'] }> => {
  try {
    const response = await apiClientInstance.get('/invoices/stats');
    return response;
  } catch (error: any) {
    console.error('Error fetching invoice stats:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch invoice statistics. Please try again.');
    }
  }
};

const invoiceService = {
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
  getInvoiceStats,
};

export default invoiceService;


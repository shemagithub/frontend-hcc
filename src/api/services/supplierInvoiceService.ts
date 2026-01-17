import apiClientInstance from '../apiClient';

export interface SupplierInvoice {
  id?: number;
  invoiceId?: string;
  supplierName: string;
  supplierId?: number | null;
  projectId?: number | null;
  invoiceNumber: string;
  invoiceDate: string;
  receivedDate: string;
  dueDate: string;
  amount: number;
  currency?: string;
  taxAmount?: number;
  totalAmount: number;
  status: 'pending' | 'approved' | 'paid' | 'rejected' | 'overdue';
  paymentId?: string | null;
  paymentDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'credit_card' | 'other' | null;
  description?: string | null;
  items?: any[] | null;
  category?: string | null;
  receivedBy?: number | null;
  receivedByName?: string | null;
  approvedBy?: number | null;
  approvedByName?: string | null;
  approvalDate?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
  projectName?: string;
  projectCode?: string;
}

export interface CreateSupplierInvoiceRequest {
  invoiceId?: string;
  supplierName: string;
  supplierId?: number | null;
  projectId?: number | null;
  invoiceNumber: string;
  invoiceDate: string;
  receivedDate: string;
  dueDate: string;
  amount: number;
  currency?: string;
  taxAmount?: number;
  totalAmount?: number;
  status?: 'pending' | 'approved' | 'paid' | 'rejected' | 'overdue';
  paymentId?: string | null;
  paymentDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'credit_card' | 'other' | null;
  description?: string | null;
  items?: any[] | null;
  category?: string | null;
  approvedBy?: number | null;
  approvedByName?: string | null;
  approvalDate?: string | null;
  notes?: string | null;
}

export interface SupplierInvoiceQueryParams {
  supplierName?: string;
  supplierId?: number;
  projectId?: number;
  status?: string;
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface SupplierInvoiceListResponse {
  success: boolean;
  data: SupplierInvoice[];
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

const createSupplierInvoice = async (data: CreateSupplierInvoiceRequest) => {
  try {
    const response = await apiClientInstance.post('/supplier-invoices', data);
    return response;
  } catch (error: any) {
    console.error('Error creating supplier invoice:', error);
    throw new Error(error.response?.data?.message || 'Failed to create supplier invoice');
  }
};

const getSupplierInvoices = async (params?: SupplierInvoiceQueryParams): Promise<SupplierInvoiceListResponse> => {
  try {
    const response = await apiClientInstance.get('/supplier-invoices', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching supplier invoices:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch supplier invoices');
  }
};

const getSupplierInvoiceById = async (id: string | number) => {
  try {
    const response = await apiClientInstance.get(`/supplier-invoices/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching supplier invoice:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch supplier invoice');
  }
};

const updateSupplierInvoice = async (id: string | number, data: Partial<CreateSupplierInvoiceRequest>) => {
  try {
    const response = await apiClientInstance.put(`/supplier-invoices/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating supplier invoice:', error);
    throw new Error(error.response?.data?.message || 'Failed to update supplier invoice');
  }
};

const deleteSupplierInvoice = async (id: string | number) => {
  try {
    const response = await apiClientInstance.delete(`/supplier-invoices/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting supplier invoice:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete supplier invoice');
  }
};

const supplierInvoiceService = {
  createSupplierInvoice,
  getSupplierInvoices,
  getSupplierInvoiceById,
  updateSupplierInvoice,
  deleteSupplierInvoice,
};

export default supplierInvoiceService;

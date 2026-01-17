import apiClientInstance from '../apiClient';

export interface TaxManagement {
  id?: number;
  taxId?: string;
  taxType: 'federal_income' | 'state_income' | 'social_security' | 'medicare' | 'additional_medicare' | 'futa' | 'suta' | 'other';
  taxName: string;
  taxPeriod: string;
  dueDate: string;
  amount: number;
  percentage?: number | null;
  currency?: string;
  status: 'pending' | 'paid' | 'overdue' | 'filed';
  paymentDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'electronic' | 'other' | null;
  referenceNumber?: string | null;
  filingForm?: string | null;
  filingStatus: 'not_filed' | 'filed' | 'pending';
  filingDate?: string | null;
  description?: string | null;
  notes?: string | null;
  processedBy?: number | null;
  processedByName?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTaxRequest {
  taxId?: string;
  taxType: 'federal_income' | 'state_income' | 'social_security' | 'medicare' | 'additional_medicare' | 'futa' | 'suta' | 'other';
  taxName: string;
  taxPeriod: string;
  dueDate: string;
  amount: number;
  percentage?: number | null;
  currency?: string;
  status?: 'pending' | 'paid' | 'overdue' | 'filed';
  paymentDate?: string | null;
  paymentMethod?: 'bank_transfer' | 'check' | 'electronic' | 'other' | null;
  referenceNumber?: string | null;
  filingForm?: string | null;
  filingStatus?: 'not_filed' | 'filed' | 'pending';
  filingDate?: string | null;
  description?: string | null;
  notes?: string | null;
}

export interface TaxQueryParams {
  taxType?: string;
  taxPeriod?: string;
  status?: string;
  filingStatus?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface TaxListResponse {
  success: boolean;
  data: TaxManagement[];
  stats: {
    total: number;
    totalPaid: number;
    totalPending: number;
    totalOverdue: number;
    totalAmount: number;
    byType: Record<string, { count: number; amount: number }>;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

const createTax = async (data: CreateTaxRequest) => {
  try {
    const response = await apiClientInstance.post('/taxes', data);
    return response;
  } catch (error: any) {
    console.error('Error creating tax:', error);
    throw new Error(error.response?.data?.message || 'Failed to create tax record');
  }
};

const getTaxes = async (params?: TaxQueryParams): Promise<TaxListResponse> => {
  try {
    const response = await apiClientInstance.get('/taxes', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching taxes:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch taxes');
  }
};

const getTaxById = async (id: string | number) => {
  try {
    const response = await apiClientInstance.get(`/taxes/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching tax:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch tax record');
  }
};

const updateTax = async (id: string | number, data: Partial<CreateTaxRequest>) => {
  try {
    const response = await apiClientInstance.put(`/taxes/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating tax:', error);
    throw new Error(error.response?.data?.message || 'Failed to update tax record');
  }
};

const deleteTax = async (id: string | number) => {
  try {
    const response = await apiClientInstance.delete(`/taxes/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting tax:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete tax record');
  }
};

const taxManagementService = {
  createTax,
  getTaxes,
  getTaxById,
  updateTax,
  deleteTax,
};

export default taxManagementService;

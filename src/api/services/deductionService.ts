import apiClientInstance from '../apiClient';

export interface Deduction {
  id?: number;
  deductionId?: string;
  staffId: number;
  deductionType: 'tax' | 'social' | 'benefit' | 'retirement' | 'other';
  name: string;
  amount: number;
  percentage?: number | null;
  currency?: string;
  paymentPeriod?: string | null;
  effectiveDate: string;
  endDate?: string | null;
  status: 'active' | 'inactive' | 'cancelled';
  description?: string | null;
  notes?: string | null;
  createdBy?: number | null;
  createdByName?: string | null;
  createdAt?: string;
  updatedAt?: string;
  staffFirstName?: string;
  staffLastName?: string;
  staffEmail?: string;
  staffPosition?: string;
}

export interface CreateDeductionRequest {
  deductionId?: string;
  staffId: number;
  deductionType: 'tax' | 'social' | 'benefit' | 'retirement' | 'other';
  name: string;
  amount: number;
  percentage?: number | null;
  currency?: string;
  paymentPeriod?: string | null;
  effectiveDate: string;
  endDate?: string | null;
  status?: 'active' | 'inactive' | 'cancelled';
  description?: string | null;
  notes?: string | null;
}

export interface DeductionQueryParams {
  staffId?: number;
  deductionType?: string;
  status?: string;
  paymentPeriod?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface DeductionListResponse {
  success: boolean;
  data: Deduction[];
  stats: {
    total: number;
    totalActive: number;
    totalAmount: number;
    byType: Record<string, { count: number; amount: number }>;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

const createDeduction = async (data: CreateDeductionRequest) => {
  try {
    const response = await apiClientInstance.post('/deductions', data);
    return response;
  } catch (error: any) {
    console.error('Error creating deduction:', error);
    throw new Error(error.response?.data?.message || 'Failed to create deduction');
  }
};

const getDeductions = async (params?: DeductionQueryParams): Promise<DeductionListResponse> => {
  try {
    const response = await apiClientInstance.get('/deductions', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching deductions:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch deductions');
  }
};

const getDeductionById = async (id: string | number) => {
  try {
    const response = await apiClientInstance.get(`/deductions/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching deduction:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch deduction');
  }
};

const updateDeduction = async (id: string | number, data: Partial<CreateDeductionRequest>) => {
  try {
    const response = await apiClientInstance.put(`/deductions/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating deduction:', error);
    throw new Error(error.response?.data?.message || 'Failed to update deduction');
  }
};

const deleteDeduction = async (id: string | number) => {
  try {
    const response = await apiClientInstance.delete(`/deductions/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting deduction:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete deduction');
  }
};

const deductionService = {
  createDeduction,
  getDeductions,
  getDeductionById,
  updateDeduction,
  deleteDeduction,
};

export default deductionService;

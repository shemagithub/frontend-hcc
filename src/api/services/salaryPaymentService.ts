import apiClientInstance from '../apiClient';

export interface SalaryPayment {
  id?: number;
  paymentId?: string;
  staffId: number;
  paymentPeriod: string;
  paymentDate: string;
  baseSalary: number;
  bonuses?: number;
  deductions?: number;
  taxes?: number;
  netSalary: number;
  currency?: string;
  status: 'pending' | 'processing' | 'paid' | 'cancelled';
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'other' | null;
  referenceNumber?: string | null;
  notes?: string | null;
  processedBy?: number | null;
  processedByName?: string | null;
  createdAt?: string;
  updatedAt?: string;
  staffFirstName?: string;
  staffLastName?: string;
  staffEmail?: string;
  staffPosition?: string;
  departmentId?: number | null;
  departmentName?: string;
}

export interface CreateSalaryPaymentRequest {
  paymentId?: string;
  staffId: number;
  paymentPeriod: string;
  paymentDate: string;
  baseSalary: number;
  bonuses?: number;
  deductions?: number;
  taxes?: number;
  netSalary?: number;
  currency?: string;
  status?: 'pending' | 'processing' | 'paid' | 'cancelled';
  paymentMethod?: 'bank_transfer' | 'check' | 'cash' | 'other' | null;
  referenceNumber?: string | null;
  notes?: string | null;
}

export interface SalaryPaymentQueryParams {
  staffId?: number;
  paymentPeriod?: string;
  status?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface SalaryPaymentListResponse {
  success: boolean;
  data: SalaryPayment[];
  stats: {
    total: number;
    totalPaid: number;
    totalPending: number;
    totalNetSalary: number;
    totalBaseSalary: number;
    totalBonuses: number;
    totalDeductions: number;
    totalTaxes: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

const createSalaryPayment = async (data: CreateSalaryPaymentRequest) => {
  try {
    const response = await apiClientInstance.post('/salary-payments', data);
    return response;
  } catch (error: any) {
    console.error('Error creating salary payment:', error);
    throw new Error(error.response?.data?.message || 'Failed to create salary payment');
  }
};

const getSalaryPayments = async (params?: SalaryPaymentQueryParams): Promise<SalaryPaymentListResponse> => {
  try {
    const response = await apiClientInstance.get('/salary-payments', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching salary payments:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch salary payments');
  }
};

const getSalaryPaymentById = async (id: string | number) => {
  try {
    const response = await apiClientInstance.get(`/salary-payments/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching salary payment:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch salary payment');
  }
};

const updateSalaryPayment = async (id: string | number, data: Partial<CreateSalaryPaymentRequest>) => {
  try {
    const response = await apiClientInstance.put(`/salary-payments/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating salary payment:', error);
    throw new Error(error.response?.data?.message || 'Failed to update salary payment');
  }
};

const deleteSalaryPayment = async (id: string | number) => {
  try {
    const response = await apiClientInstance.delete(`/salary-payments/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting salary payment:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete salary payment');
  }
};

const salaryPaymentService = {
  createSalaryPayment,
  getSalaryPayments,
  getSalaryPaymentById,
  updateSalaryPayment,
  deleteSalaryPayment,
};

export default salaryPaymentService;

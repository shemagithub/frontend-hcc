import apiClientInstance from '../apiClient';

export interface Bonus {
  id?: number;
  bonusId?: string;
  staffId: number;
  bonusType: 'performance' | 'holiday' | 'project' | 'retention' | 'referral' | 'other';
  amount: number;
  currency?: string;
  paymentPeriod?: string | null;
  paymentDate?: string | null;
  status: 'pending' | 'approved' | 'paid' | 'cancelled';
  description?: string | null;
  notes?: string | null;
  approvedBy?: number | null;
  approvedByName?: string | null;
  approvalDate?: string | null;
  createdBy?: number | null;
  createdByName?: string | null;
  createdAt?: string;
  updatedAt?: string;
  staffFirstName?: string;
  staffLastName?: string;
  staffEmail?: string;
  staffPosition?: string;
}

export interface CreateBonusRequest {
  bonusId?: string;
  staffId: number;
  bonusType: 'performance' | 'holiday' | 'project' | 'retention' | 'referral' | 'other';
  amount: number;
  currency?: string;
  paymentPeriod?: string | null;
  paymentDate?: string | null;
  status?: 'pending' | 'approved' | 'paid' | 'cancelled';
  description?: string | null;
  notes?: string | null;
  approvedBy?: number | null;
  approvedByName?: string | null;
  approvalDate?: string | null;
}

export interface BonusQueryParams {
  staffId?: number;
  bonusType?: string;
  status?: string;
  paymentPeriod?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface BonusListResponse {
  success: boolean;
  data: Bonus[];
  stats: {
    total: number;
    totalPaid: number;
    totalPending: number;
    totalAmount: number;
    byType: Record<string, { count: number; amount: number }>;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

const createBonus = async (data: CreateBonusRequest) => {
  try {
    const response = await apiClientInstance.post('/bonuses', data);
    return response;
  } catch (error: any) {
    console.error('Error creating bonus:', error);
    throw new Error(error.response?.data?.message || 'Failed to create bonus');
  }
};

const getBonuses = async (params?: BonusQueryParams): Promise<BonusListResponse> => {
  try {
    const response = await apiClientInstance.get('/bonuses', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching bonuses:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch bonuses');
  }
};

const getBonusById = async (id: string | number) => {
  try {
    const response = await apiClientInstance.get(`/bonuses/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching bonus:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch bonus');
  }
};

const updateBonus = async (id: string | number, data: Partial<CreateBonusRequest>) => {
  try {
    const response = await apiClientInstance.put(`/bonuses/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating bonus:', error);
    throw new Error(error.response?.data?.message || 'Failed to update bonus');
  }
};

const deleteBonus = async (id: string | number) => {
  try {
    const response = await apiClientInstance.delete(`/bonuses/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting bonus:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete bonus');
  }
};

const bonusService = {
  createBonus,
  getBonuses,
  getBonusById,
  updateBonus,
  deleteBonus,
};

export default bonusService;

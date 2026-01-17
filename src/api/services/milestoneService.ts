import apiClientInstance from '../apiClient';

export interface Milestone {
  id?: number;
  milestoneId?: string;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  name: string;
  description?: string | null;
  phase?: string | null;
  targetDate: string;
  actualDate?: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed' | 'cancelled';
  progress?: number;
  createdBy?: number | null;
  createdByName?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateMilestoneRequest {
  milestoneId?: string;
  projectId?: number | null;
  name: string;
  description?: string | null;
  phase?: string | null;
  targetDate: string;
  actualDate?: string | null;
  status?: 'pending' | 'in_progress' | 'completed' | 'delayed' | 'cancelled';
  progress?: number;
  notes?: string | null;
}

export interface UpdateMilestoneRequest {
  projectId?: number | null;
  name?: string;
  description?: string | null;
  phase?: string | null;
  targetDate?: string;
  actualDate?: string | null;
  status?: 'pending' | 'in_progress' | 'completed' | 'delayed' | 'cancelled';
  progress?: number;
  notes?: string | null;
}

export interface MilestoneQueryParams {
  projectId?: number;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
  offset?: number;
}

export interface MilestoneListResponse {
  success: boolean;
  data: Milestone[];
  stats: {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
    delayed: number;
  };
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

const createMilestone = async (data: CreateMilestoneRequest) => {
  try {
    const response = await apiClientInstance.post('/milestones', data);
    return response;
  } catch (error: any) {
    console.error('Error creating milestone:', error);
    throw new Error(error.response?.data?.message || 'Failed to create milestone');
  }
};

const getMilestones = async (params?: MilestoneQueryParams): Promise<MilestoneListResponse> => {
  try {
    const response = await apiClientInstance.get('/milestones', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching milestones:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch milestones');
  }
};

const getMilestoneById = async (id: string | number) => {
  try {
    const response = await apiClientInstance.get(`/milestones/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching milestone:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch milestone');
  }
};

const updateMilestone = async (id: string | number, data: UpdateMilestoneRequest) => {
  try {
    const response = await apiClientInstance.put(`/milestones/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating milestone:', error);
    throw new Error(error.response?.data?.message || 'Failed to update milestone');
  }
};

const deleteMilestone = async (id: string | number) => {
  try {
    const response = await apiClientInstance.delete(`/milestones/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting milestone:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete milestone');
  }
};

const milestoneService = {
  createMilestone,
  getMilestones,
  getMilestoneById,
  updateMilestone,
  deleteMilestone,
};

export default milestoneService;

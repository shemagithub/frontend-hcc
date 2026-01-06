import apiClientInstance from '../apiClient';

export interface Implementation {
  id: string;
  dbId?: number;
  projectId?: number;
  projectName?: string;
  title: string;
  client: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'in_progress' | 'testing' | 'deployment' | 'completed' | 'on_hold';
  progress: number;
  budget: number;
  spent: number;
  assignedTo?: string;
  teamSize: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdBy?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateImplementationRequest {
  projectId?: number;
  title: string;
  client: string;
  description?: string;
  startDate: string;
  endDate: string;
  status?: 'planning' | 'in_progress' | 'testing' | 'deployment' | 'completed' | 'on_hold';
  progress?: number;
  budget?: number;
  spent?: number;
  assignedTo?: string;
  teamSize?: number;
  priority?: 'low' | 'medium' | 'high' | 'critical';
}

export interface ImplementationQueryParams {
  status?: string;
  priority?: string;
  client?: string;
  projectId?: number;
  page?: number;
  limit?: number;
}

export interface ImplementationListResponse {
  success: boolean;
  data: Implementation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats?: {
    total: number;
    active: number;
    completed: number;
    total_budget: number;
    total_spent: number;
    avg_progress: number;
  };
}

export interface ImplementationResponse {
  success: boolean;
  data: Implementation;
  message?: string;
}

const createImplementation = async (data: CreateImplementationRequest): Promise<ImplementationResponse> => {
  try {
    const response = await apiClientInstance.post<ImplementationResponse>('/implementations', data);
    return response;
  } catch (error: any) {
    console.error('Error creating implementation:', error);
    throw new Error(error.response?.data?.message || error.message || 'Failed to create implementation. Please try again.');
  }
};

const getImplementations = async (params?: ImplementationQueryParams): Promise<ImplementationListResponse> => {
  try {
    const response = await apiClientInstance.get<ImplementationListResponse>('/implementations', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching implementations:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch implementations. Please try again.');
  }
};

const getImplementationById = async (id: string | number): Promise<ImplementationResponse> => {
  try {
    const response = await apiClientInstance.get<ImplementationResponse>(`/implementations/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching implementation:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch implementation. Please try again.');
  }
};

const updateImplementation = async (id: string | number, data: Partial<CreateImplementationRequest>): Promise<ImplementationResponse> => {
  try {
    const response = await apiClientInstance.put<ImplementationResponse>(`/implementations/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating implementation:', error);
    throw new Error(error.response?.data?.message || 'Failed to update implementation. Please try again.');
  }
};

const deleteImplementation = async (id: string | number): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiClientInstance.delete(`/implementations/${id}`);
    return response || { success: true };
  } catch (error: any) {
    console.error('Error deleting implementation:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete implementation. Please try again.');
  }
};

const implementationService = {
  createImplementation,
  getImplementations,
  getImplementationById,
  updateImplementation,
  deleteImplementation,
};

export default implementationService;


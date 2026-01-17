import apiClient from '../apiClient';

export interface Opportunity {
  id: string;
  dbId?: number;
  department: string;
  country: string;
  name: string;
  legalEntity: string;
  client: string;
  contact: string;
  description: string;
  feedbackDeadline?: string | null;
  operationDate?: string | null;
  winProbability: number;
  winProbabilityDocument?: string | null;
  bidCurrency: string;
  fundAgency?: string | null;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  supportingDocument?: string | null;
  comment?: string | null;
  year: string;
  status: 'open' | 'qualified' | 'proposal' | 'won' | 'lost';
  decision: 'pending' | 'approved' | 'rejected' | 'under_review' | 'cancelled';
  value: number;
  expectedCloseDate?: string | null;
  assignedTo?: string | null;
  createdDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateOpportunityRequest {
  opportunityId?: string;
  department: string;
  country: string;
  name: string;
  legalEntity: string;
  client: string;
  contact: string;
  description: string;
  feedbackDeadline?: string;
  operationDate?: string;
  winProbability?: number;
  winProbabilityDocument?: string;
  bidCurrency: string;
  fundAgency?: string;
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  supportingDocument?: string;
  comment?: string;
  year: string;
  status?: 'open' | 'qualified' | 'proposal' | 'won' | 'lost';
  decision?: 'pending' | 'approved' | 'rejected' | 'under_review' | 'cancelled';
  value?: number;
  expectedCloseDate?: string;
  assignedTo?: string;
}

export interface UpdateOpportunityRequest {
  department?: string;
  country?: string;
  name?: string;
  legalEntity?: string;
  client?: string;
  contact?: string;
  description?: string;
  feedbackDeadline?: string;
  operationDate?: string;
  winProbability?: number;
  winProbabilityDocument?: string;
  bidCurrency?: string;
  fundAgency?: string;
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  supportingDocument?: string;
  comment?: string;
  year?: string;
  status?: 'open' | 'qualified' | 'proposal' | 'won' | 'lost';
  decision?: 'pending' | 'approved' | 'rejected' | 'under_review' | 'cancelled';
  value?: number;
  expectedCloseDate?: string;
  assignedTo?: string;
}

export interface OpportunityQueryParams {
  search?: string;
  status?: string;
  department?: string;
  year?: string;
  urgency?: string;
  decision?: string;
  page?: number;
  limit?: number;
  includeAll?: boolean;
}

export interface OpportunityListResponse {
  success: boolean;
  data: Opportunity[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats: {
    total: number;
    totalValue: number;
    weightedValue: number;
    open: number;
    qualified: number;
    proposal: number;
    won: number;
    lost: number;
  };
}

export interface OpportunityResponse {
  success: boolean;
  data: Opportunity;
  message?: string;
}

export interface OpportunityStatsResponse {
  success: boolean;
  data: {
    total: number;
    totalValue: number;
    weightedValue: number;
    open: number;
    qualified: number;
    proposal: number;
    won: number;
    lost: number;
  };
}

// Opportunity API service functions
const createOpportunity = async (data: CreateOpportunityRequest): Promise<OpportunityResponse> => {
  try {
    const response = await apiClient.post<OpportunityResponse>('/opportunities', data);
    // apiClient returns response.data directly
    return response;
  } catch (error: any) {
    console.error('Error creating opportunity:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else if (error.response?.status === 500) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Server error occurred. Please check the console for details.';
      throw new Error(errorMsg);
    } else {
      throw new Error(error.response?.data?.message || 'Failed to create opportunity. Please try again.');
    }
  }
};

const getOpportunities = async (params?: OpportunityQueryParams): Promise<OpportunityListResponse> => {
  try {
    const response = await apiClient.get('/opportunities', { params });
    // apiClient is axios instance, so response.data contains the backend response
    // Backend returns: { success: true, data: [...], pagination: {...}, stats: {...} }
    return response.data || response;
  } catch (error: any) {
    console.error('Error fetching opportunities:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch opportunities. Please try again.');
    }
  }
};

const getOpportunityById = async (id: string | number): Promise<OpportunityResponse> => {
  try {
    const response = await apiClient.get(`/opportunities/${id}`);
    // apiClient is axios instance, so response.data contains the backend response
    return response.data || response;
  } catch (error: any) {
    console.error('Error fetching opportunity:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Opportunity not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch opportunity. Please try again.');
    }
  }
};

const updateOpportunity = async (id: string | number, data: UpdateOpportunityRequest): Promise<OpportunityResponse> => {
  try {
    const response = await apiClient.put<OpportunityResponse>(`/opportunities/${id}`, data);
    // apiClient (apiClientInstance) already returns response.data directly
    return response;
  } catch (error: any) {
    console.error('Error updating opportunity:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Opportunity not found.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else if (error.response?.status === 500) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Server error occurred. Please check the console for details.';
      throw new Error(errorMsg);
    } else {
      throw new Error(error.response?.data?.message || 'Failed to update opportunity. Please try again.');
    }
  }
};

const deleteOpportunity = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClient.delete(`/opportunities/${id}`);
    // apiClient is axios instance, so response.data contains the backend response
    return response.data || response;
  } catch (error: any) {
    console.error('Error deleting opportunity:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Opportunity not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to delete opportunity. Please try again.');
    }
  }
};

const getOpportunityStats = async (): Promise<OpportunityStatsResponse> => {
  try {
    const response = await apiClient.get('/opportunities/stats');
    // apiClient is axios instance, so response.data contains the backend response
    return response.data || response;
  } catch (error: any) {
    console.error('Error fetching opportunity stats:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch opportunity statistics. Please try again.');
    }
  }
};

const opportunityService = {
  createOpportunity,
  getOpportunities,
  getOpportunityById,
  updateOpportunity,
  deleteOpportunity,
  getOpportunityStats,
};

export default opportunityService;


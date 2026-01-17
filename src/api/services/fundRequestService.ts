import apiClientInstance from '../apiClient';

export interface FundRequest {
  id: string;
  dbId?: number;
  projectId: number;
  projectName?: string | null;
  projectCode?: string | null;
  title: string;
  requestedAmount: number;
  approvedAmount: number;
  currency?: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'disbursed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  purpose: string;
  justification: string;
  requestedBy: number;
  requestedByName?: string | null;
  requestedByEmail?: string | null;
  approvedBy?: number | null;
  approvedByName?: string | null;
  requestDate: string;
  approvalDate?: string | null;
  disbursementDate?: string | null;
  rejectionReason?: string | null;
  attachments?: string[] | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateFundRequestRequest {
  projectId: number;
  title: string;
  requestedAmount: number;
  approvedAmount?: number;
  currency?: string;
  status?: 'pending' | 'under_review' | 'approved' | 'rejected' | 'disbursed';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  purpose: string;
  justification: string;
  requestDate?: string;
  attachments?: string[];
  notes?: string;
}

export interface UpdateFundRequestRequest extends Partial<CreateFundRequestRequest> {
  approvedAmount?: number;
  approvedBy?: number;
  approvedByName?: string;
  approvalDate?: string;
  disbursementDate?: string;
  rejectionReason?: string;
}

export interface FundRequestQueryParams {
  projectId?: number;
  status?: string;
  priority?: string;
  requestedBy?: number;
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface FundRequestResponse {
  success: boolean;
  data: FundRequest;
  message?: string;
}

export interface FundRequestListResponse {
  success: boolean;
  data: FundRequest[];
  message?: string;
}

const createFundRequest = async (data: CreateFundRequestRequest): Promise<FundRequestResponse> => {
  try {
    const response = await apiClientInstance.post<FundRequestResponse>('/fund-requests', data);
    return response;
  } catch (error: any) {
    console.error('Error creating fund request:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else if (error.response?.status === 500) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Server error occurred. Please check the console for details.';
      throw new Error(errorMsg);
    } else {
      throw new Error(error.response?.data?.message || 'Failed to create fund request. Please try again.');
    }
  }
};

const getFundRequests = async (params?: FundRequestQueryParams): Promise<FundRequestListResponse> => {
  try {
    const response = await apiClientInstance.get<FundRequestListResponse>('/fund-requests', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching fund requests:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch fund requests. Please try again.');
  }
};

const getFundRequestById = async (id: string | number): Promise<FundRequestResponse> => {
  try {
    const response = await apiClientInstance.get<FundRequestResponse>(`/fund-requests/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching fund request:', error);
    if (error.response?.status === 404) {
      throw new Error('Fund request not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch fund request. Please try again.');
    }
  }
};

const updateFundRequest = async (id: string | number, data: UpdateFundRequestRequest): Promise<FundRequestResponse> => {
  try {
    const response = await apiClientInstance.put<FundRequestResponse>(`/fund-requests/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating fund request:', error);
    throw new Error(error.response?.data?.message || 'Failed to update fund request. Please try again.');
  }
};

const deleteFundRequest = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClientInstance.delete<{ success: boolean; message: string }>(`/fund-requests/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting fund request:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete fund request. Please try again.');
  }
};

const fundRequestService = {
  createFundRequest,
  getFundRequests,
  getFundRequestById,
  updateFundRequest,
  deleteFundRequest,
};

export default fundRequestService;

import apiClientInstance from '../apiClient';

export interface EmployeeRequest {
  id: string;
  dbId?: number;
  staffId: number;
  staffName?: string | null;
  staffEmail?: string | null;
  staffPosition?: string | null;
  departmentId?: number | null;
  departmentName?: string | null;
  projectId?: number | null;
  projectName?: string | null;
  projectCode?: string | null;
  requestType: 'resource' | 'expense' | 'equipment' | 'support' | 'other';
  title: string;
  description: string;
  amount?: number | null;
  currency?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'approved' | 'rejected' | 'in_progress' | 'completed' | 'cancelled';
  requestedDate: string;
  requiredDate?: string | null;
  approvedBy?: number | null;
  approvedByName?: string | null;
  approvalDate?: string | null;
  rejectionReason?: string | null;
  attachments?: string[] | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateEmployeeRequestRequest {
  projectId?: number;
  requestType: 'resource' | 'expense' | 'equipment' | 'support' | 'other';
  title: string;
  description: string;
  amount?: number;
  currency?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  status?: 'pending' | 'approved' | 'rejected' | 'in_progress' | 'completed' | 'cancelled';
  requiredDate?: string;
  attachments?: string[];
  notes?: string;
}

export interface UpdateEmployeeRequestRequest extends Partial<CreateEmployeeRequestRequest> {}

export interface EmployeeRequestQueryParams {
  staffId?: number;
  projectId?: number;
  requestType?: string;
  status?: string;
  priority?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface EmployeeRequestResponse {
  success: boolean;
  data: EmployeeRequest;
  message?: string;
}

export interface EmployeeRequestListResponse {
  success: boolean;
  data: EmployeeRequest[];
  message?: string;
}

const createEmployeeRequest = async (data: CreateEmployeeRequestRequest): Promise<EmployeeRequestResponse> => {
  try {
    const response = await apiClientInstance.post<EmployeeRequestResponse>('/employee-requests', data);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error creating employee request:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else if (error.response?.status === 500) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Server error occurred. Please check the console for details.';
      throw new Error(errorMsg);
    } else {
      throw new Error(error.response?.data?.message || 'Failed to create employee request. Please try again.');
    }
  }
};

const getEmployeeRequests = async (params?: EmployeeRequestQueryParams): Promise<EmployeeRequestListResponse> => {
  try {
    const response = await apiClientInstance.get<EmployeeRequestListResponse>('/employee-requests', { params });
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error fetching employee requests:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch employee requests. Please try again.');
  }
};

const getEmployeeRequestById = async (id: string | number): Promise<EmployeeRequestResponse> => {
  try {
    const response = await apiClientInstance.get<EmployeeRequestResponse>(`/employee-requests/${id}`);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error fetching employee request:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch employee request. Please try again.');
  }
};

const updateEmployeeRequest = async (id: string | number, data: UpdateEmployeeRequestRequest): Promise<EmployeeRequestResponse> => {
  try {
    const response = await apiClientInstance.put<EmployeeRequestResponse>(`/employee-requests/${id}`, data);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error updating employee request:', error);
    throw new Error(error.response?.data?.message || 'Failed to update employee request. Please try again.');
  }
};

const deleteEmployeeRequest = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClientInstance.delete<{ success: boolean; message: string }>(`/employee-requests/${id}`);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error deleting employee request:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete employee request. Please try again.');
  }
};

const employeeRequestService = {
  createEmployeeRequest,
  getEmployeeRequests,
  getEmployeeRequestById,
  updateEmployeeRequest,
  deleteEmployeeRequest,
};

export default employeeRequestService;

import apiClientInstance from '../apiClient';

export interface WorkReport {
  id: string;
  dbId?: number;
  reportId?: string;
  staffId?: number;
  staffName?: string | null;
  staffEmail?: string | null;
  staffPosition?: string | null;
  projectId?: number | null;
  projectName?: string | null;
  projectCode?: string | null;
  reportType: 'daily' | 'weekly' | 'milestone' | 'monthly';
  reportDate: string;
  periodStart?: string | null;
  periodEnd?: string | null;
  progressSummary: string;
  tasksCompleted?: string[] | null;
  tasksInProgress?: string[] | null;
  challenges?: string | null;
  recommendations?: string | null;
  nextSteps?: string | null;
  attachments?: string[] | null;
  status: 'draft' | 'submitted' | 'reviewed' | 'approved';
  reviewedBy?: number | null;
  reviewedByName?: string | null;
  reviewDate?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateWorkReportRequest {
  projectId?: number;
  reportType: 'daily' | 'weekly' | 'milestone' | 'monthly';
  reportDate: string;
  periodStart?: string;
  periodEnd?: string;
  progressSummary: string;
  tasksCompleted?: string[];
  tasksInProgress?: string[];
  challenges?: string;
  recommendations?: string;
  nextSteps?: string;
  attachments?: string[];
  status?: 'draft' | 'submitted' | 'reviewed' | 'approved';
  notes?: string;
}

export interface WorkReportQueryParams {
  staffId?: number;
  projectId?: number;
  reportType?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface WorkReportListResponse {
  success: boolean;
  data: WorkReport[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface WorkReportResponse {
  success: boolean;
  data: WorkReport;
  message?: string;
}

const createWorkReport = async (data: CreateWorkReportRequest): Promise<WorkReportResponse> => {
  try {
    const response = await apiClientInstance.post<WorkReportResponse>('/work-reports', data);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error creating work report:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else if (error.response?.status === 500) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Server error occurred. Please check the console for details.';
      throw new Error(errorMsg);
    } else {
      throw new Error(error.response?.data?.message || 'Failed to create work report. Please try again.');
    }
  }
};

const getWorkReports = async (params?: WorkReportQueryParams): Promise<WorkReportListResponse> => {
  try {
    const response = await apiClientInstance.get<WorkReportListResponse>('/work-reports', { params });
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error fetching work reports:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch work reports. Please try again.');
  }
};

const getWorkReportById = async (id: string | number): Promise<WorkReportResponse> => {
  try {
    const response = await apiClientInstance.get<WorkReportResponse>(`/work-reports/${id}`);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error fetching work report:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch work report. Please try again.');
  }
};

const updateWorkReport = async (id: string | number, data: Partial<CreateWorkReportRequest>): Promise<WorkReportResponse> => {
  try {
    const response = await apiClientInstance.put<WorkReportResponse>(`/work-reports/${id}`, data);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error updating work report:', error);
    throw new Error(error.response?.data?.message || 'Failed to update work report. Please try again.');
  }
};

const deleteWorkReport = async (id: string | number): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiClientInstance.delete(`/work-reports/${id}`);
    // apiClientInstance already returns response.data
    return response || { success: true };
  } catch (error: any) {
    console.error('Error deleting work report:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete work report. Please try again.');
  }
};

const reviewWorkReport = async (id: string | number, status: 'reviewed' | 'approved', notes?: string): Promise<WorkReportResponse> => {
  try {
    const response = await apiClientInstance.post<WorkReportResponse>(`/work-reports/${id}/review`, { status, notes });
    return response;
  } catch (error: any) {
    console.error('Error reviewing work report:', error);
    throw new Error(error.response?.data?.message || 'Failed to review work report. Please try again.');
  }
};

const workReportService = {
  createWorkReport,
  getWorkReports,
  getWorkReportById,
  updateWorkReport,
  reviewWorkReport,
  deleteWorkReport,
};

export default workReportService;

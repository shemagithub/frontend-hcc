import apiClientInstance from '../apiClient';

export interface FieldReport {
  id: string;
  dbId?: number;
  staffId: number;
  staffName?: string | null;
  staffEmail?: string | null;
  staffPosition?: string | null;
  departmentId?: number | null;
  departmentName?: string | null;
  projectId: number;
  projectName?: string | null;
  projectCode?: string | null;
  siteLocation: string;
  reportDate: string;
  reportTime?: string | null;
  weatherConditions?: string | null;
  siteConditions?: string | null;
  workPerformed: string;
  observations?: string | null;
  issuesEncountered?: string | null;
  photos?: string[] | null;
  gpsCoordinates?: string | null;
  attendanceList?: string[] | null;
  equipmentUsed?: string[] | null;
  safetyIncidents?: string | null;
  recommendations?: string | null;
  status: 'draft' | 'submitted' | 'reviewed' | 'approved';
  reviewedBy?: number | null;
  reviewedByName?: string | null;
  reviewDate?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateFieldReportRequest {
  projectId: number;
  siteLocation: string;
  reportDate: string;
  reportTime?: string;
  weatherConditions?: string;
  siteConditions?: string;
  workPerformed: string;
  observations?: string;
  issuesEncountered?: string;
  photos?: string[];
  gpsCoordinates?: string;
  attendanceList?: string[];
  equipmentUsed?: string[];
  safetyIncidents?: string;
  recommendations?: string;
  status?: 'draft' | 'submitted' | 'reviewed' | 'approved';
  notes?: string;
}

export interface UpdateFieldReportRequest extends Partial<CreateFieldReportRequest> {}

export interface FieldReportQueryParams {
  staffId?: number;
  projectId?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface FieldReportResponse {
  success: boolean;
  data: FieldReport;
  message?: string;
}

export interface FieldReportListResponse {
  success: boolean;
  data: FieldReport[];
  message?: string;
}

const createFieldReport = async (data: CreateFieldReportRequest): Promise<FieldReportResponse> => {
  try {
    const response = await apiClientInstance.post<FieldReportResponse>('/field-reports', data);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error creating field report:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else if (error.response?.status === 500) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Server error occurred. Please check the console for details.';
      throw new Error(errorMsg);
    } else {
      throw new Error(error.response?.data?.message || 'Failed to create field report. Please try again.');
    }
  }
};

const getFieldReports = async (params?: FieldReportQueryParams): Promise<FieldReportListResponse> => {
  try {
    const response = await apiClientInstance.get<FieldReportListResponse>('/field-reports', { params });
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error fetching field reports:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch field reports. Please try again.');
  }
};

const getFieldReportById = async (id: string | number): Promise<FieldReportResponse> => {
  try {
    const response = await apiClientInstance.get<FieldReportResponse>(`/field-reports/${id}`);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error fetching field report:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch field report. Please try again.');
  }
};

const updateFieldReport = async (id: string | number, data: UpdateFieldReportRequest): Promise<FieldReportResponse> => {
  try {
    const response = await apiClientInstance.put<FieldReportResponse>(`/field-reports/${id}`, data);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error updating field report:', error);
    throw new Error(error.response?.data?.message || 'Failed to update field report. Please try again.');
  }
};

const deleteFieldReport = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClientInstance.delete<{ success: boolean; message: string }>(`/field-reports/${id}`);
    // apiClientInstance already returns response.data
    return response;
  } catch (error: any) {
    console.error('Error deleting field report:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete field report. Please try again.');
  }
};

const fieldReportService = {
  createFieldReport,
  getFieldReports,
  getFieldReportById,
  updateFieldReport,
  deleteFieldReport,
};

export default fieldReportService;

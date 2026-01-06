import apiClientInstance from '../apiClient';

export interface Deliverable {
  id?: string;
  dbId?: number;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  type: string;
  category?: 'Report' | 'Drawing' | 'Document' | 'Specification' | 'Other';
  title: string;
  description?: string | null;
  submittedBy?: number | null;
  submittedByName?: string | null;
  submissionDate: string;
  status?: 'draft' | 'pending_review' | 'under_review' | 'approved' | 'rejected' | 'revision_requested';
  filePath?: string | null;
  fileSize?: string | null;
  version?: string;
  reviewedBy?: number | null;
  reviewedByName?: string | null;
  reviewDate?: string | null;
  reviewComments?: string | null;
  approvalDate?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateDeliverableRequest {
  deliverableId?: string;
  projectId?: number | null;
  type: string;
  category?: 'Report' | 'Drawing' | 'Document' | 'Specification' | 'Other';
  title: string;
  description?: string | null;
  submissionDate: string;
  status?: 'draft' | 'pending_review' | 'under_review' | 'approved' | 'rejected' | 'revision_requested';
  filePath?: string | null;
  fileSize?: string | null;
  version?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

export interface UpdateDeliverableRequest {
  projectId?: number | null;
  type?: string;
  category?: 'Report' | 'Drawing' | 'Document' | 'Specification' | 'Other';
  title?: string;
  description?: string | null;
  status?: 'draft' | 'pending_review' | 'under_review' | 'approved' | 'rejected' | 'revision_requested';
  filePath?: string | null;
  fileSize?: string | null;
  version?: string;
  reviewedBy?: number | null;
  reviewedByName?: string | null;
  reviewDate?: string | null;
  reviewComments?: string | null;
  approvalDate?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

export interface DeliverableQueryParams {
  search?: string;
  projectId?: number;
  category?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  departmentId?: number;
  departmentName?: string;
  page?: number;
  limit?: number;
}

export interface DeliverableListResponse {
  success: boolean;
  data: Deliverable[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    underReview: number;
  };
}

export interface DeliverableResponse {
  success: boolean;
  data: Deliverable;
  message?: string;
}

const createDeliverable = async (data: CreateDeliverableRequest): Promise<DeliverableResponse> => {
  const response = await apiClientInstance.post('/deliverables', data);
  return response.data;
};

const getDeliverables = async (params?: DeliverableQueryParams): Promise<DeliverableListResponse> => {
  const response = await apiClientInstance.get('/deliverables', { params });
  return response.data;
};

const getDeliverableById = async (id: string | number): Promise<DeliverableResponse> => {
  const response = await apiClientInstance.get(`/deliverables/${id}`);
  return response.data;
};

const updateDeliverable = async (id: string | number, data: UpdateDeliverableRequest): Promise<DeliverableResponse> => {
  const response = await apiClientInstance.put(`/deliverables/${id}`, data);
  return response.data;
};

const deleteDeliverable = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  const response = await apiClientInstance.delete(`/deliverables/${id}`);
  return response.data;
};

const deliverableService = {
  createDeliverable,
  getDeliverables,
  getDeliverableById,
  updateDeliverable,
  deleteDeliverable,
};

export default deliverableService;

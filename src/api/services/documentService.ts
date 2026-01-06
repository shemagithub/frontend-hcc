import apiClient from '../apiClient';

export interface Document {
  id: string;
  dbId?: number;
  projectId?: number | null;
  projectName?: string | null;
  projectCode?: string | null;
  name: string;
  description?: string | null;
  fileType?: string | null;
  fileSize?: string | null;
  fileData?: string | null;
  permissions: 'view_only' | 'view_edit' | 'full_access';
  status: 'active' | 'archived' | 'pending';
  uploadedBy?: number | null;
  uploadedByName?: string | null;
  uploadDate: string;
  lastModified?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateDocumentRequest {
  documentId?: string;
  projectId?: number;
  name: string;
  description?: string;
  fileType?: string;
  fileSize?: string;
  fileData?: string;
  permissions?: 'view_only' | 'view_edit' | 'full_access';
  status?: 'active' | 'archived' | 'pending';
  uploadedByName?: string;
  uploadDate?: string;
}

export interface UpdateDocumentRequest {
  name?: string;
  description?: string;
  permissions?: 'view_only' | 'view_edit' | 'full_access';
  status?: 'active' | 'archived' | 'pending';
}

export interface DocumentQueryParams {
  search?: string;
  projectId?: number;
  status?: string;
  fileType?: string;
  page?: number;
  limit?: number;
}

export interface DocumentListResponse {
  success: boolean;
  data: Document[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats: {
    total: number;
    active: number;
    archived: number;
    pending: number;
    pdfCount: number;
    sharedCount: number;
  };
}

export interface DocumentResponse {
  success: boolean;
  data: Document;
  message?: string;
}

const createDocument = async (data: CreateDocumentRequest): Promise<DocumentResponse> => {
  try {
    const response = await apiClient.post<DocumentResponse>('/documents', data);
    return response;
  } catch (error: any) {
    console.error('Error creating document:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to upload document. Please try again.');
    }
  }
};

const getDocuments = async (params?: DocumentQueryParams): Promise<DocumentListResponse> => {
  try {
    const response = await apiClient.get<DocumentListResponse>('/documents', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching documents:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch documents. Please try again.');
    }
  }
};

const getDocumentById = async (id: string | number): Promise<DocumentResponse> => {
  try {
    const response = await apiClient.get<DocumentResponse>(`/documents/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching document:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Document not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch document. Please try again.');
    }
  }
};

const updateDocument = async (id: string | number, data: UpdateDocumentRequest): Promise<DocumentResponse> => {
  try {
    const response = await apiClient.put<DocumentResponse>(`/documents/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating document:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Document not found.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to update document. Please try again.');
    }
  }
};

const deleteDocument = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/documents/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting document:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Document not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to delete document. Please try again.');
    }
  }
};

const getDocumentStats = async (projectId?: number): Promise<{ success: boolean; data: DocumentListResponse['stats'] }> => {
  try {
    const response = await apiClient.get<{ success: boolean; data: DocumentListResponse['stats'] }>('/documents/stats', {
      params: projectId ? { projectId } : undefined
    });
    return response;
  } catch (error: any) {
    console.error('Error fetching document stats:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch document statistics. Please try again.');
    }
  }
};

const documentService = {
  createDocument,
  getDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
  getDocumentStats,
};

export default documentService;


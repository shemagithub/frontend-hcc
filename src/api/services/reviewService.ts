import apiClientInstance from '../apiClient';

export interface Review {
  id?: string;
  dbId?: number;
  itemType: 'deliverable' | 'expense' | 'task' | 'document' | 'other';
  itemId: number;
  itemReference?: string | null;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  title: string;
  description?: string | null;
  submittedBy?: number | null;
  submittedByName?: string | null;
  submissionDate: string;
  status: 'pending_review' | 'under_review' | 'approved' | 'rejected' | 'revision_requested';
  reviewedBy?: number | null;
  reviewedByName?: string | null;
  reviewDate?: string | null;
  reviewComments?: string | null;
  revisionComments?: string | null;
  approvalDate?: string | null;
  rejectionReason?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  version?: string;
  previousReviewId?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateReviewRequest {
  reviewId?: string;
  itemType: 'deliverable' | 'expense' | 'task' | 'document' | 'other';
  itemId: number;
  itemReference?: string | null;
  projectId?: number | null;
  title: string;
  description?: string | null;
  submissionDate: string;
  status?: 'pending_review' | 'under_review' | 'approved' | 'rejected' | 'revision_requested';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  version?: string;
}

export interface UpdateReviewRequest {
  status?: 'pending_review' | 'under_review' | 'approved' | 'rejected' | 'revision_requested';
  reviewedBy?: number | null;
  reviewedByName?: string | null;
  reviewDate?: string | null;
  reviewComments?: string | null;
  revisionComments?: string | null;
  approvalDate?: string | null;
  rejectionReason?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  version?: string;
}

export interface ReviewQueryParams {
  search?: string;
  itemType?: string;
  itemId?: number;
  projectId?: number;
  status?: string;
  pendingOnly?: boolean;
  submittedBy?: number;
  page?: number;
  limit?: number;
}

export interface ReviewListResponse {
  success: boolean;
  data: Review[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats: {
    total: number;
    pending: number;
    underReview: number;
    approved: number;
    rejected: number;
    revisionRequested: number;
  };
}

export interface ReviewResponse {
  success: boolean;
  data: Review;
  message?: string;
}

const createReview = async (data: CreateReviewRequest): Promise<ReviewResponse> => {
  try {
    const response = await apiClientInstance.post<ReviewResponse>('/reviews', data);
    return response;
  } catch (error: any) {
    console.error('Error creating review:', error);
    throw new Error(error.response?.data?.message || 'Failed to create review');
  }
};

const getReviews = async (params?: ReviewQueryParams): Promise<ReviewListResponse> => {
  try {
    const response = await apiClientInstance.get<ReviewListResponse>('/reviews', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching reviews:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch reviews');
  }
};

const getReviewById = async (id: string | number): Promise<ReviewResponse> => {
  try {
    const response = await apiClientInstance.get<ReviewResponse>(`/reviews/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching review:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch review');
  }
};

const getReviewsByItem = async (itemType: string, itemId: number): Promise<{ success: boolean; data: Review[] }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: Review[] }>(`/reviews/item/${itemType}/${itemId}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching reviews by item:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch reviews');
  }
};

const updateReview = async (id: string | number, data: UpdateReviewRequest): Promise<ReviewResponse> => {
  try {
    const response = await apiClientInstance.put<ReviewResponse>(`/reviews/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating review:', error);
    throw new Error(error.response?.data?.message || 'Failed to update review');
  }
};

const deleteReview = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClientInstance.delete<{ success: boolean; message: string }>(`/reviews/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting review:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete review');
  }
};

const getReviewStats = async (projectId?: number): Promise<{ success: boolean; data: ReviewListResponse['stats'] }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: ReviewListResponse['stats'] }>('/reviews/stats', {
      params: projectId ? { projectId } : undefined
    });
    return response;
  } catch (error: any) {
    console.error('Error fetching review stats:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch review statistics');
  }
};

const reviewService = {
  createReview,
  getReviews,
  getReviewById,
  getReviewsByItem,
  updateReview,
  deleteReview,
  getReviewStats,
};

export default reviewService;

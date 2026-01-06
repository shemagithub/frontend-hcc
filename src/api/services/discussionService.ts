import apiClientInstance from '../apiClient';

export interface Discussion {
  id: string;
  dbId?: number;
  opportunityId: number;
  content: string;
  messageType?: 'text' | 'image' | 'voice' | 'file';
  fileData?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  fileType?: string | null;
  voiceDuration?: number | null;
  authorId: number;
  authorName: string;
  authorProfileImage?: string | null;
  replyToId?: number | null;
  isEdited?: boolean;
  editedAt?: string | null;
  isDeleted?: boolean;
  deletedAt?: string | null;
  deletedBy?: number | null;
  isPinned?: boolean;
  pinnedAt?: string | null;
  pinnedBy?: number | null;
  createdAt?: string;
  timestamp?: string;
  updatedAt?: string;
}

export interface CreateDiscussionRequest {
  opportunityId: number;
  content?: string;
  messageType?: 'text' | 'image' | 'voice' | 'file';
  fileData?: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  voiceDuration?: number;
  authorId: number;
  authorName: string;
  authorProfileImage?: string;
  replyToId?: number;
}

export interface DiscussionQueryParams {
  opportunityId?: number;
  authorId?: number;
  page?: number;
  limit?: number;
}

export interface DiscussionListResponse {
  success: boolean;
  data: Discussion[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface DiscussionResponse {
  success: boolean;
  data: Discussion;
  message?: string;
}

const createDiscussion = async (data: CreateDiscussionRequest): Promise<DiscussionResponse> => {
  try {
    console.log('📤 Creating discussion:', {
      opportunityId: data.opportunityId,
      messageType: data.messageType,
      hasContent: !!data.content,
      contentLength: data.content?.length,
      hasFileData: !!data.fileData,
      authorId: data.authorId,
      authorName: data.authorName
    });
    
    const response = await apiClientInstance.post<DiscussionResponse>('/discussions', data);
    
    console.log('✅ Discussion created successfully:', response);
    return response;
  } catch (error: any) {
    console.error('❌ Error creating discussion:', error);
    console.error('❌ Error response:', error.response?.data);
    console.error('❌ Error status:', error.response?.status);
    throw new Error(error.response?.data?.message || error.message || 'Failed to create discussion. Please try again.');
  }
};

const editDiscussion = async (id: number, content: string): Promise<DiscussionResponse> => {
  try {
    const response = await apiClientInstance.patch<DiscussionResponse>(`/discussions/${id}/edit`, { content });
    return response;
  } catch (error: any) {
    console.error('Error editing discussion:', error);
    throw new Error(error.response?.data?.message || 'Failed to edit discussion. Please try again.');
  }
};

const deleteDiscussion = async (id: number, deletedBy?: number): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiClientInstance.delete(`/discussions/${id}`, {
      data: { deletedBy }
    });
    return response || { success: true };
  } catch (error: any) {
    console.error('Error deleting discussion:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete discussion. Please try again.');
  }
};

const pinDiscussion = async (id: number, isPinned: boolean, pinnedBy?: number): Promise<DiscussionResponse> => {
  try {
    const response = await apiClientInstance.patch<DiscussionResponse>(`/discussions/${id}/pin`, {
      isPinned,
      pinnedBy
    });
    return response;
  } catch (error: any) {
    console.error('Error pinning discussion:', error);
    throw new Error(error.response?.data?.message || 'Failed to pin/unpin discussion. Please try again.');
  }
};

const getDiscussions = async (params?: DiscussionQueryParams): Promise<DiscussionListResponse> => {
  try {
    console.log('📥 Fetching discussions with params:', params);
    const response = await apiClientInstance.get('/discussions', { params });
    console.log('📥 Discussions API response:', response);
    
    // Handle different response formats
    if (response && typeof response === 'object') {
      if ('data' in response) {
        return response as DiscussionListResponse;
      } else if ('success' in response) {
        return response as DiscussionListResponse;
      } else if (Array.isArray(response)) {
        // If response is directly an array
        return {
          success: true,
          data: response,
          pagination: {
            page: 1,
            limit: 50,
            total: response.length
          }
        };
      }
    }
    
    // Default fallback
    return {
      success: true,
      data: [],
      pagination: {
        page: 1,
        limit: 50,
        total: 0
      }
    };
  } catch (error: any) {
    console.error('❌ Error fetching discussions:', error);
    console.error('❌ Error response:', error.response?.data);
    throw new Error(error.response?.data?.message || 'Failed to fetch discussions. Please try again.');
  }
};

const getDiscussionById = async (id: string | number): Promise<DiscussionResponse> => {
  try {
    const response = await apiClientInstance.get<DiscussionResponse>(`/discussions/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching discussion:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch discussion. Please try again.');
  }
};

const updateDiscussion = async (id: string | number, data: Partial<CreateDiscussionRequest>): Promise<DiscussionResponse> => {
  try {
    const response = await apiClientInstance.put<DiscussionResponse>(`/discussions/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating discussion:', error);
    throw new Error(error.response?.data?.message || 'Failed to update discussion. Please try again.');
  }
};

const discussionService = {
  createDiscussion,
  getDiscussions,
  getDiscussionById,
  updateDiscussion,
  editDiscussion,
  deleteDiscussion,
  pinDiscussion,
};

export default discussionService;


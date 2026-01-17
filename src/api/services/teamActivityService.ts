import apiClient from '../apiClient';

export interface TeamActivity {
  id: string;
  type: string;
  action: string;
  project: string;
  projectId?: number;
  user: string;
  userId?: number;
  avatar?: string;
  timestamp: string;
  metadata?: {
    [key: string]: any;
  };
}

export interface OnlineUser {
  id: number;
  name: string;
  avatar?: string;
  role?: string;
}

export interface TeamActivityResponse {
  success: boolean;
  data: {
    activities: TeamActivity[];
    onlineUsers: OnlineUser[];
    totalActivities: number;
  };
}

const getTeamActivity = async (limit: number = 50): Promise<TeamActivityResponse['data']> => {
  try {
    const response = await apiClient.get<TeamActivityResponse>('/team-activity', {
      params: { limit }
    });
    
    // Handle both response formats: { success: true, data: {...} } or direct data
    if (response && typeof response === 'object' && 'data' in response) {
      // If response has 'data' property, check if it's the backend response or Axios response
      if (response.data && typeof response.data === 'object' && 'success' in response.data) {
        return (response.data as TeamActivityResponse).data; // Backend response: { success: true, data: {...} }
      }
      return (response.data as any).data || response.data; // Axios response.data
    }
    return response as any; // Direct response
  } catch (error: any) {
    console.error('Error fetching team activity:', error);
    if (error.response?.status === 401) {
      throw new Error('Unauthorized. Please log in again.');
    }
    throw new Error(error.response?.data?.message || 'Failed to fetch team activity');
  }
};

const teamActivityService = {
  getTeamActivity,
};

export default teamActivityService;

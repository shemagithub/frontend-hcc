import apiClientInstance from '../apiClient';

export interface Meeting {
  id?: string;
  dbId?: number;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  title: string;
  type?: 'Client' | 'Internal' | 'Department' | 'Project' | 'Other';
  scheduledDate: string;
  scheduledTime?: string | null;
  durationMinutes?: number;
  location?: string | null;
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'postponed';
  organizerId?: number | null;
  organizerName?: string | null;
  attendees?: string[] | null;
  agenda?: string | null;
  minutes?: string | null;
  actionItems?: any[] | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateMeetingRequest {
  meetingId?: string;
  projectId?: number | null;
  title: string;
  type?: 'Client' | 'Internal' | 'Department' | 'Project' | 'Other';
  scheduledDate: string;
  scheduledTime?: string | null;
  durationMinutes?: number;
  location?: string | null;
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'postponed';
  organizerId?: number | null;
  organizerName?: string | null;
  attendees?: string[] | null;
  agenda?: string | null;
  minutes?: string | null;
  actionItems?: any[] | null;
}

export interface UpdateMeetingRequest {
  projectId?: number | null;
  title?: string;
  type?: 'Client' | 'Internal' | 'Department' | 'Project' | 'Other';
  scheduledDate?: string;
  scheduledTime?: string | null;
  durationMinutes?: number;
  location?: string | null;
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'postponed';
  organizerId?: number | null;
  organizerName?: string | null;
  attendees?: string[] | null;
  agenda?: string | null;
  minutes?: string | null;
  actionItems?: any[] | null;
}

export interface MeetingQueryParams {
  search?: string;
  projectId?: number;
  type?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  departmentId?: number;
  departmentName?: string;
  page?: number;
  limit?: number;
}

export interface MeetingListResponse {
  success: boolean;
  data: Meeting[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats: {
    total: number;
    scheduled: number;
    completed: number;
    today: number;
  };
}

export interface MeetingResponse {
  success: boolean;
  data: Meeting;
  message?: string;
}

const createMeeting = async (data: CreateMeetingRequest): Promise<MeetingResponse> => {
  const response = await apiClientInstance.post('/meetings', data);
  return response.data;
};

const getMeetings = async (params?: MeetingQueryParams): Promise<MeetingListResponse> => {
  const response = await apiClientInstance.get('/meetings', { params });
  return response.data;
};

const getMeetingById = async (id: string | number): Promise<MeetingResponse> => {
  const response = await apiClientInstance.get(`/meetings/${id}`);
  return response.data;
};

const updateMeeting = async (id: string | number, data: UpdateMeetingRequest): Promise<MeetingResponse> => {
  const response = await apiClientInstance.put(`/meetings/${id}`, data);
  return response.data;
};

const deleteMeeting = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  const response = await apiClientInstance.delete(`/meetings/${id}`);
  return response.data;
};

const meetingService = {
  createMeeting,
  getMeetings,
  getMeetingById,
  updateMeeting,
  deleteMeeting,
};

export default meetingService;

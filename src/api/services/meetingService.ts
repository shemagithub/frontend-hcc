import apiClientInstance from '../apiClient';

// ========== Meeting Interfaces ==========
export interface Meeting {
  id?: string;
  dbId?: number;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  title: string;
  type?: 'Client' | 'Internal' | 'Department' | 'Project' | 'Other';
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes?: number;
  location?: string | null;
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'postponed';
  organizerId?: number | null;
  organizerName?: string | null;
  attendees?: string[] | any[];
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
  scheduledTime: string;
  durationMinutes?: number;
  location?: string | null;
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'postponed';
  organizerId?: number | null;
  organizerName?: string | null;
  attendees?: string[] | any[];
  agenda?: string | null;
  minutes?: string | null;
  actionItems?: any[] | null;
}

// ========== Meeting Minutes Interfaces ==========
export interface MeetingMinutes {
  id?: string;
  dbId?: number;
  meetingId: number;
  meetingTitle?: string;
  meetingReference?: string;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  title: string;
  meetingDate: string;
  meetingTime?: string | null;
  durationMinutes?: number | null;
  location?: string | null;
  attendees?: string[] | any[];
  attendeeCount?: number;
  agenda?: string | null;
  discussionPoints?: string | null;
  decisionsMade?: string | null;
  actionPointsSummary?: string | null;
  actionPointsCount?: number;
  nextSteps?: string | null;
  attachments?: string[] | any[];
  recordedBy?: number | null;
  recordedByName?: string | null;
  approvedBy?: number | null;
  approvedByName?: string | null;
  approvalDate?: string | null;
  status?: 'draft' | 'finalized' | 'approved' | 'archived';
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateMeetingMinutesRequest {
  minutesId?: string;
  meetingId: number;
  projectId?: number | null;
  title: string;
  meetingDate: string;
  meetingTime?: string | null;
  durationMinutes?: number | null;
  location?: string | null;
  attendees?: string[] | any[];
  agenda?: string | null;
  discussionPoints?: string | null;
  decisionsMade?: string | null;
  actionPointsSummary?: string | null;
  nextSteps?: string | null;
  attachments?: string[] | any[];
  recordedBy?: number | null;
  recordedByName?: string | null;
  status?: 'draft' | 'finalized' | 'approved' | 'archived';
}

// ========== Action Item Interfaces ==========
export interface ActionItem {
  id?: string;
  dbId?: number;
  meetingId?: number | null;
  meetingTitle?: string;
  meetingReference?: string;
  minutesId?: number | null;
  minutesTitle?: string;
  minutesReference?: string;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  title: string;
  description?: string | null;
  assignedTo?: number | null;
  assignedToName?: string | null;
  assignedDate?: string | null;
  dueDate?: string | null;
  completedDate?: string | null;
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'on_hold';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  completionPercentage?: number;
  notes?: string | null;
  createdBy?: number | null;
  createdByName?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateActionItemRequest {
  actionItemId?: string;
  meetingId?: number | null;
  minutesId?: number | null;
  projectId?: number | null;
  title: string;
  description?: string | null;
  assignedTo?: number | null;
  assignedToName?: string | null;
  assignedDate?: string | null;
  dueDate?: string | null;
  status?: 'open' | 'in_progress' | 'completed' | 'cancelled' | 'on_hold';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  completionPercentage?: number;
  notes?: string | null;
  createdBy?: number | null;
  createdByName?: string | null;
}

// ========== Responsibility Interfaces ==========
export interface Responsibility {
  id?: string;
  dbId?: number;
  actionItemId?: number | null;
  actionItemTitle?: string;
  actionItemReference?: string;
  meetingId?: number | null;
  meetingTitle?: string;
  meetingReference?: string;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  title: string;
  description?: string | null;
  assignedTo?: number | null;
  assignedToName?: string | null;
  assignedDate?: string | null;
  dueDate?: string | null;
  completedDate?: string | null;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'deferred';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  responsibilityType?: 'action_item' | 'task' | 'deliverable' | 'review' | 'other';
  relatedItemType?: string | null;
  relatedItemId?: number | null;
  completionPercentage?: number;
  notes?: string | null;
  createdBy?: number | null;
  createdByName?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateResponsibilityRequest {
  responsibilityId?: string;
  actionItemId?: number | null;
  meetingId?: number | null;
  projectId?: number | null;
  title: string;
  description?: string | null;
  assignedTo?: number | null;
  assignedToName?: string | null;
  assignedDate?: string | null;
  dueDate?: string | null;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'deferred';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  responsibilityType?: 'action_item' | 'task' | 'deliverable' | 'review' | 'other';
  relatedItemType?: string | null;
  relatedItemId?: number | null;
  completionPercentage?: number;
  notes?: string | null;
  createdBy?: number | null;
  createdByName?: string | null;
}

// ========== Meeting Service ==========
const createMeeting = async (data: CreateMeetingRequest): Promise<{ success: boolean; data: Meeting; message?: string }> => {
  try {
    const response = await apiClientInstance.post<{ success: boolean; data: Meeting; message?: string }>('/meetings', data);
    return response;
  } catch (error: any) {
    console.error('Error creating meeting:', error);
    throw new Error(error.response?.data?.message || 'Failed to create meeting');
  }
};

const getMeetings = async (params?: {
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
}): Promise<{ success: boolean; data: Meeting[]; stats: any; pagination: any }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: Meeting[]; stats: any; pagination: any }>('/meetings', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching meetings:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch meetings');
  }
};

const updateMeeting = async (id: string | number, data: Partial<CreateMeetingRequest>): Promise<{ success: boolean; data: Meeting; message?: string }> => {
  try {
    const response = await apiClientInstance.put<{ success: boolean; data: Meeting; message?: string }>(`/meetings/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating meeting:', error);
    throw new Error(error.response?.data?.message || 'Failed to update meeting');
  }
};

// ========== Meeting Minutes Service ==========
const createMeetingMinutes = async (data: CreateMeetingMinutesRequest): Promise<{ success: boolean; data: MeetingMinutes; message?: string }> => {
  try {
    const response = await apiClientInstance.post<{ success: boolean; data: MeetingMinutes; message?: string }>('/meetings/minutes', data);
    return response;
  } catch (error: any) {
    console.error('Error creating meeting minutes:', error);
    throw new Error(error.response?.data?.message || 'Failed to create meeting minutes');
  }
};

const getMeetingMinutes = async (params?: {
  search?: string;
  meetingId?: number;
  projectId?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}): Promise<{ success: boolean; data: MeetingMinutes[]; stats: any; pagination: any }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: MeetingMinutes[]; stats: any; pagination: any }>('/meetings/minutes', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching meeting minutes:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch meeting minutes');
  }
};

const updateMeetingMinutes = async (id: string | number, data: Partial<CreateMeetingMinutesRequest>): Promise<{ success: boolean; data: MeetingMinutes; message?: string }> => {
  try {
    const response = await apiClientInstance.put<{ success: boolean; data: MeetingMinutes; message?: string }>(`/meetings/minutes/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating meeting minutes:', error);
    throw new Error(error.response?.data?.message || 'Failed to update meeting minutes');
  }
};

// ========== Action Item Service ==========
const createActionItem = async (data: CreateActionItemRequest): Promise<{ success: boolean; data: ActionItem; message?: string }> => {
  try {
    const response = await apiClientInstance.post<{ success: boolean; data: ActionItem; message?: string }>('/meetings/action-items', data);
    return response;
  } catch (error: any) {
    console.error('Error creating action item:', error);
    throw new Error(error.response?.data?.message || 'Failed to create action item');
  }
};

const getActionItems = async (params?: {
  search?: string;
  meetingId?: number;
  minutesId?: number;
  projectId?: number;
  assignedTo?: number;
  status?: string;
  priority?: string;
  overdue?: boolean;
  page?: number;
  limit?: number;
}): Promise<{ success: boolean; data: ActionItem[]; stats: any; pagination: any }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: ActionItem[]; stats: any; pagination: any }>('/meetings/action-items', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching action items:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch action items');
  }
};

const updateActionItem = async (id: string | number, data: Partial<CreateActionItemRequest>): Promise<{ success: boolean; data: ActionItem; message?: string }> => {
  try {
    const response = await apiClientInstance.put<{ success: boolean; data: ActionItem; message?: string }>(`/meetings/action-items/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating action item:', error);
    throw new Error(error.response?.data?.message || 'Failed to update action item');
  }
};

// ========== Responsibility Service ==========
const createResponsibility = async (data: CreateResponsibilityRequest): Promise<{ success: boolean; data: Responsibility; message?: string }> => {
  try {
    const response = await apiClientInstance.post<{ success: boolean; data: Responsibility; message?: string }>('/meetings/responsibilities', data);
    return response;
  } catch (error: any) {
    console.error('Error creating responsibility:', error);
    throw new Error(error.response?.data?.message || 'Failed to create responsibility');
  }
};

const getResponsibilities = async (params?: {
  search?: string;
  actionItemId?: number;
  meetingId?: number;
  projectId?: number;
  assignedTo?: number;
  status?: string;
  priority?: string;
  responsibilityType?: string;
  overdue?: boolean;
  page?: number;
  limit?: number;
}): Promise<{ success: boolean; data: Responsibility[]; stats: any; pagination: any }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: Responsibility[]; stats: any; pagination: any }>('/meetings/responsibilities', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching responsibilities:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch responsibilities');
  }
};

const updateResponsibility = async (id: string | number, data: Partial<CreateResponsibilityRequest>): Promise<{ success: boolean; data: Responsibility; message?: string }> => {
  try {
    const response = await apiClientInstance.put<{ success: boolean; data: Responsibility; message?: string }>(`/meetings/responsibilities/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating responsibility:', error);
    throw new Error(error.response?.data?.message || 'Failed to update responsibility');
  }
};

const meetingService = {
  // Meetings
  createMeeting,
  getMeetings,
  updateMeeting,
  
  // Meeting Minutes
  createMeetingMinutes,
  getMeetingMinutes,
  updateMeetingMinutes,
  
  // Action Items
  createActionItem,
  getActionItems,
  updateActionItem,
  
  // Responsibilities
  createResponsibility,
  getResponsibilities,
  updateResponsibility,
};

export default meetingService;
export type { Meeting, MeetingMinutes, ActionItem, Responsibility };
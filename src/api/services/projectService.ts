import apiClient from '../apiClient';

export interface Project {
  id: string;
  dbId?: number;
  name: string;
  client: string;
  department?: string | null;
  manager: string;
  status: 'planning' | 'ongoing' | 'near_completion' | 'completed' | 'overdue' | 'on_hold' | 'cancelled';
  startDate: string;
  endDate: string;
  progress: number;
  budget: number;
  spent: number;
  teamSize: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  description?: string;
  location?: string;
  assignedTo?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateProjectRequest {
  projectId?: string;
  name: string;
  client: string;
  department?: string;
  manager: string;
  status?: 'planning' | 'ongoing' | 'near_completion' | 'completed' | 'overdue' | 'on_hold' | 'cancelled';
  startDate: string;
  endDate: string;
  progress?: number;
  budget?: number;
  spent?: number;
  teamSize?: number;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  description?: string;
  location?: string;
  assignedTo?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  client?: string;
  department?: string;
  manager?: string;
  status?: 'planning' | 'ongoing' | 'near_completion' | 'completed' | 'overdue' | 'on_hold' | 'cancelled';
  startDate?: string;
  endDate?: string;
  progress?: number;
  budget?: number;
  spent?: number;
  teamSize?: number;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  description?: string;
  location?: string;
  assignedTo?: string;
}

export interface ProjectQueryParams {
  search?: string;
  status?: string;
  priority?: string;
  client?: string;
  department?: string;
  departmentId?: number;
  manager?: string;
  page?: number;
  limit?: number;
}

export interface ProjectListResponse {
  success: boolean;
  data: Project[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats: {
    total: number;
    totalBudget: number;
    totalSpent: number;
    planning: number;
    ongoing: number;
    nearCompletion: number;
    completed: number;
    overdue: number;
    onHold: number;
  };
}

export interface ProjectResponse {
  success: boolean;
  data: Project;
  message?: string;
}

const createProject = async (data: CreateProjectRequest): Promise<ProjectResponse> => {
  try {
    // apiClient (default export) already returns response.data
    const response = await apiClient.post<ProjectResponse>('/projects', data);
    return response;
  } catch (error: any) {
    console.error('Error creating project:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to create project. Please try again.');
    }
  }
};

const getProjects = async (params?: ProjectQueryParams): Promise<ProjectListResponse> => {
  try {
    const response = await apiClient.get('/projects', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching projects:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch projects. Please try again.');
    }
  }
};

const getProjectById = async (id: string | number): Promise<ProjectResponse> => {
  try {
    const response = await apiClient.get(`/projects/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching project:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Project not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch project. Please try again.');
    }
  }
};

const updateProject = async (id: string | number, data: UpdateProjectRequest): Promise<ProjectResponse> => {
  try {
    const response = await apiClient.put(`/projects/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating project:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Project not found.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to update project. Please try again.');
    }
  }
};

const deleteProject = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClient.delete(`/projects/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting project:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Project not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to delete project. Please try again.');
    }
  }
};

const getProjectStats = async (): Promise<{ success: boolean; data: ProjectListResponse['stats'] }> => {
  try {
    const response = await apiClient.get('/projects/stats');
    return response;
  } catch (error: any) {
    console.error('Error fetching project stats:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch project statistics. Please try again.');
    }
  }
};

const projectService = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectStats,
};

export default projectService;


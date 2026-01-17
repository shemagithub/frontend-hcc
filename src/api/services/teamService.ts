import apiClientInstance from '../apiClient';

// ========== Team Overview Interfaces ==========
export interface TeamMember {
  id?: string;
  dbId?: number;
  name: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  position?: string;
  departmentId?: number;
  departmentName?: string;
  project?: string;
  projectId?: number | null;
  projects?: Array<{
    id: number;
    name: string;
    code?: string;
    role?: string;
    allocation: number;
  }>;
  workload: number;
  availability: 'Available' | 'Busy' | 'Moderate' | 'Limited' | 'Unavailable';
  capacity?: number;
  workType?: 'field' | 'office' | 'mixed' | 'leave' | 'unavailable';
  skills?: string[];
  skillCount?: number;
  assignments?: number;
  status?: string;
}

export interface TeamOverviewResponse {
  success: boolean;
  data: TeamMember[];
  stats: {
    total: number;
    available: number;
    busy: number;
    unavailable: number;
    averageWorkload: number;
    totalSkills: number;
    assignedToProjects: number;
  };
}

// ========== Resource Allocation Interfaces ==========
export interface ResourceAllocation {
  projectId?: string;
  projectDbId?: number;
  project: string;
  projectCode?: string;
  projectStatus?: string;
  engineers: number;
  specialists: number;
  managers: number;
  others: number;
  total: number;
  utilization: number;
  totalAllocation?: number;
  assignments?: Array<{
    staffId: number;
    staffName: string;
    role?: string;
    allocation: number;
  }>;
}

export interface ResourceAllocationResponse {
  success: boolean;
  data: ResourceAllocation[];
  stats: {
    totalProjects: number;
    totalResources: number;
    averageUtilization: number;
    totalEngineers: number;
    totalSpecialists: number;
    totalManagers: number;
  };
}

// ========== Workload Overview Interfaces ==========
export interface WorkloadData {
  id?: string;
  dbId?: number;
  name: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  position?: string;
  departmentId?: number;
  departmentName?: string;
  projects?: Array<{
    id: number;
    name: string;
    code?: string;
    allocation: number;
  }>;
  workload: number;
  assignmentWorkload?: number;
  taskCount?: number;
  taskWorkload?: number;
  status: 'Overloaded' | 'High' | 'Normal' | 'Light';
  assignments?: number;
}

export interface WorkloadOverviewResponse {
  success: boolean;
  data: WorkloadData[];
  stats: {
    total: number;
    overloaded: number;
    high: number;
    normal: number;
    light: number;
    averageWorkload: number;
  };
}

// ========== Skills Matching Interfaces ==========
export interface SkillMatch {
  skillId?: string;
  skillDbId?: number;
  skill: string;
  category?: string;
  needed: number;
  available: number;
  gap: number;
  status: 'Gap' | 'Adequate';
  staffWithSkill?: Array<{
    staffId: number;
    staffName: string;
    level?: number;
    levelLabel?: string;
    yearsExperience?: number;
  }>;
  assignmentsNeeding?: Array<{
    projectId: number;
    projectName: string;
    staffName?: string;
    role?: string;
  }>;
}

export interface SkillsMatchingResponse {
  success: boolean;
  data: SkillMatch[];
  stats: {
    total: number;
    withGaps: number;
    adequate: number;
    totalNeeded: number;
    totalAvailable: number;
    totalGap: number;
  };
}

// ========== Team Statistics Interfaces ==========
export interface TeamStats {
  teamOverview: {
    total: number;
    averageWorkload: number;
  };
  resourceAllocation: {
    totalProjects: number;
    totalResources: number;
  };
  workloadOverview: {
    total: number;
    averageWorkload: number;
  };
  skillsMatching: {
    total: number;
    withGaps: number;
    totalGap: number;
  };
}

export interface TeamStatsResponse {
  success: boolean;
  data: TeamStats;
}

// ========== Team Entity for CRUD operations ==========
export interface TeamEntity {
  id: number;
  teamId?: string;
  name: string;
  projectId?: number | null;
  leaderId?: number | null;
  description?: string | null;
  members?: Array<{
    id?: number;
    staffId?: number;
    name?: string;
    email?: string;
    role: 'member' | 'leader';
  }>;
}

export interface TeamQueryParams {
  projectId?: number;
  leaderId?: number;
}

export interface CreateTeamRequest {
  name: string;
  projectId?: number;
  leaderId?: number | null;
  description?: string;
  memberIds?: number[];
}

export interface UpdateTeamRequest extends Partial<CreateTeamRequest> {}

// ========== Team Service ==========

const getTeams = async (params?: TeamQueryParams): Promise<TeamEntity[]> => {
  try {
    const response = await apiClientInstance.get<{
      success: boolean;
      data: TeamEntity[];
    }>('/team', { params });

    if (response && (response as any).success && Array.isArray((response as any).data)) {
      return (response as any).data;
    }

    // Fallback if apiClientInstance is already unwrapped
    if (Array.isArray((response as any))) {
      return response as any;
    }

    return [];
  } catch (error: any) {
    console.error('Error fetching teams:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch teams');
  }
};

const createTeam = async (data: CreateTeamRequest): Promise<TeamEntity> => {
  try {
    const response = await apiClientInstance.post<{
      success: boolean;
      data: TeamEntity;
    }>('/team', data);

    if ((response as any).success && (response as any).data) {
      return (response as any).data;
    }

    return response as unknown as TeamEntity;
  } catch (error: any) {
    console.error('Error creating team:', error);
    throw new Error(error.response?.data?.message || 'Failed to create team');
  }
};

const updateTeam = async (
  id: number,
  data: UpdateTeamRequest,
): Promise<TeamEntity> => {
  try {
    const response = await apiClientInstance.put<{
      success: boolean;
      data: TeamEntity;
    }>(`/team/${id}`, data);

    if ((response as any).success && (response as any).data) {
      return (response as any).data;
    }

    return response as unknown as TeamEntity;
  } catch (error: any) {
    console.error('Error updating team:', error);
    throw new Error(error.response?.data?.message || 'Failed to update team');
  }
};
const getTeamOverview = async (params?: {
  projectId?: number;
  departmentId?: number;
  search?: string;
  status?: string;
}): Promise<TeamOverviewResponse> => {
  try {
    const response = await apiClientInstance.get<TeamOverviewResponse>('/team/overview', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching team overview:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch team overview');
  }
};

const getResourceAllocation = async (params?: {
  projectId?: number;
  departmentId?: number;
}): Promise<ResourceAllocationResponse> => {
  try {
    const response = await apiClientInstance.get<ResourceAllocationResponse>('/team/allocation', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching resource allocation:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch resource allocation');
  }
};

const getWorkloadOverview = async (params?: {
  projectId?: number;
  departmentId?: number;
  overloaded?: boolean;
}): Promise<WorkloadOverviewResponse> => {
  try {
    const response = await apiClientInstance.get<WorkloadOverviewResponse>('/team/workload', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching workload overview:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch workload overview');
  }
};

const getSkillsMatching = async (params?: {
  projectId?: number;
  skillId?: number;
  category?: string;
}): Promise<SkillsMatchingResponse> => {
  try {
    const response = await apiClientInstance.get<SkillsMatchingResponse>('/team/skills', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching skills matching:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch skills matching');
  }
};

const getTeamStats = async (params?: {
  projectId?: number;
  departmentId?: number;
}): Promise<TeamStatsResponse> => {
  try {
    const response = await apiClientInstance.get<TeamStatsResponse>('/team/stats', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching team stats:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch team statistics');
  }
};

const teamService = {
  getTeams,
  createTeam,
  updateTeam,
  getTeamOverview,
  getResourceAllocation,
  getWorkloadOverview,
  getSkillsMatching,
  getTeamStats,
};

export default teamService;
export type {
  TeamMember,
  ResourceAllocation,
  WorkloadData,
  SkillMatch,
  TeamStats,
  TeamEntity,
  TeamStatsResponse,
};

import apiClientInstance from '../apiClient';

export interface EmployeeInfo {
  employee: any;
  skillProfiles: SkillProfile[];
  projectAssignments: any[];
  availability: any[];
  tasks: any[];
  workReports: any[];
  deliverables: any[];
  performance: any[];
  training: any[];
  stats: {
    totalSkills: number;
    activeProjects: number;
    completedProjects: number;
    totalTasks: number;
    completedTasks: number;
    inProgressTasks: number;
    overdueTasks: number;
    totalWorkReports: number;
    totalDeliverables: number;
    approvedDeliverables: number;
    averageAvailability: number;
    totalTraining: number;
    completedTraining: number;
  };
}

export interface EmployeeTeamsInfo {
  employee: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    position?: string;
    departmentId?: number;
    departmentName?: string;
  };
  teams: Array<{
    teamId: number;
    teamName: string;
    role: 'member' | 'leader';
    projectId?: number | null;
    projectName?: string | null;
    projectCode?: string | null;
    projectClient?: string | null;
    projectStatus?: string | null;
    leader: {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
      position?: string;
      departmentId?: number;
      departmentName?: string;
    } | null;
  }>;
}

export interface SkillProfile {
  id: string;
  dbId?: number;
  profileId?: string;
  staffId: number;
  skillId: number;
  skillName: string;
  skillCategory?: string;
  level: number;
  levelLabel?: string;
  yearsExperience: number;
  certifications?: string[];
  pastProjects?: string[];
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TeamMember {
  id: number;
  dbId?: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department?: string;
  departmentId?: number;
  position?: string;
  status: string;
  skills: Array<{
    skillName: string;
    level: number;
    levelLabel?: string;
    yearsExperience: number;
  }>;
  totalSkills: number;
  activeProjects: number;
  totalTasks: number;
  completedTasks: number;
  availability: number;
  workload: number;
}

export interface SkillsMatrixItem {
  skillId: string;
  skillName: string;
  category?: string;
  totalEmployees: number;
  neededForProjects: number;
  employees: Array<{
    staffId: number;
    staffName: string;
    level: number;
    levelLabel?: string;
    yearsExperience: number;
  }>;
  gap: number;
}

export interface SkillGap {
  skillId: string;
  skillName: string;
  category?: string;
  required: number;
  available: number;
  gap: number;
  severity: 'none' | 'low' | 'medium' | 'high';
}

export interface EmployeeWorkload {
  staffId: number;
  dbId?: number;
  name: string;
  email: string;
  role: string;
  department?: string;
  activeProjects: number;
  totalAllocation: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  availability: number;
  workloadStatus: 'overloaded' | 'high' | 'medium' | 'available';
}

export interface EmployeePerformance {
  taskMetrics: {
    total: number;
    completed: number;
    overdue: number;
    completionRate: number;
  };
  deliverableMetrics: {
    total: number;
    approved: number;
    approvalRate: number;
  };
  workReportMetrics: {
    total: number;
    approved: number;
  };
  performanceScore: number;
  performanceHistory: any[];
}

const teamSkillsService = {
  // Get comprehensive employee information
  async getEmployeeInfo(staffId: number): Promise<EmployeeInfo> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: EmployeeInfo }>(`/team-skills/employee/${staffId}`);
      // apiClientInstance returns response.data directly
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch employee info');
    } catch (error: any) {
      console.error('Error fetching employee info:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch employee info');
    }
  },

  // Get employee team membership and leader info
  async getEmployeeTeams(staffId: number): Promise<EmployeeTeamsInfo> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: EmployeeTeamsInfo }>(
        `/team-skills/employee/${staffId}/teams`,
      );
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error((response as any).message || 'Failed to fetch employee team info');
    } catch (error: any) {
      console.error('Error fetching employee teams:', error);
      throw new Error(
        error.response?.data?.message || error.message || 'Failed to fetch employee team info',
      );
    }
  },

  // Get team overview
  async getTeamOverview(params?: {
    departmentId?: number;
    projectId?: number;
    search?: string;
  }): Promise<{ data: TeamMember[]; stats: any }> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: TeamMember[]; stats: any }>('/team-skills/team-overview', { params });
      if (response.success && response.data) {
        return { data: response.data, stats: response.stats || {} };
      }
      throw new Error(response.message || 'Failed to fetch team overview');
    } catch (error: any) {
      console.error('Error fetching team overview:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch team overview');
    }
  },

  // Get skills matrix
  async getSkillsMatrix(params?: {
    departmentId?: number;
    projectId?: number;
  }): Promise<{ data: SkillsMatrixItem[]; stats: any }> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: SkillsMatrixItem[]; stats: any }>('/team-skills/skills-matrix', { params });
      if (response.success && response.data) {
        return { data: response.data, stats: response.stats || {} };
      }
      throw new Error(response.message || 'Failed to fetch skills matrix');
    } catch (error: any) {
      console.error('Error fetching skills matrix:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch skills matrix');
    }
  },

  // Get skill gaps
  async getSkillGaps(params?: {
    departmentId?: number;
    projectId?: number;
  }): Promise<{ data: SkillGap[]; stats: any }> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: SkillGap[]; stats: any }>('/team-skills/skill-gaps', { params });
      if (response.success && response.data) {
        return { data: response.data, stats: response.stats || {} };
      }
      throw new Error(response.message || 'Failed to fetch skill gaps');
    } catch (error: any) {
      console.error('Error fetching skill gaps:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch skill gaps');
    }
  },

  // Get employee workload
  async getEmployeeWorkload(params?: {
    departmentId?: number;
    projectId?: number;
  }): Promise<{ data: EmployeeWorkload[]; stats: any }> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: EmployeeWorkload[]; stats: any }>('/team-skills/employee-workload', { params });
      if (response.success && response.data) {
        return { data: response.data, stats: response.stats || {} };
      }
      throw new Error(response.message || 'Failed to fetch employee workload');
    } catch (error: any) {
      console.error('Error fetching employee workload:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch employee workload');
    }
  },

  // Get employee performance
  async getEmployeePerformance(staffId: number): Promise<EmployeePerformance> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: EmployeePerformance }>(`/team-skills/employee/${staffId}/performance`);
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch employee performance');
    } catch (error: any) {
      console.error('Error fetching employee performance:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch employee performance');
    }
  },

  // Get training records
  async getTrainingRecords(params?: {
    staffId?: number;
    status?: string;
    skillId?: number;
  }): Promise<{ trainingRecords: any[]; recommendedTraining: any[]; expiringCertifications: any[] }> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: any }>('/team-skills/training', { params });
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch training records');
    } catch (error: any) {
      console.error('Error fetching training records:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch training records');
    }
  },

  // Get performance overview
  async getPerformanceOverview(params?: {
    staffId?: number;
    projectId?: number;
  }): Promise<{ performanceData: any[]; projectFeedback: any[]; lessonsLearned: any[] }> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: any }>('/team-skills/performance', { params });
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch performance overview');
    } catch (error: any) {
      console.error('Error fetching performance overview:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch performance overview');
    }
  },

  // Get project assignments
  async getProjectAssignments(params?: {
    staffId?: number;
    projectId?: number;
    status?: string;
  }): Promise<any[]> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: any[] }>('/team-skills/project-assignments', { params });
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch project assignments');
    } catch (error: any) {
      console.error('Error fetching project assignments:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch project assignments');
    }
  },

  // Create project assignment
  async createProjectAssignment(data: {
    projectId: number;
    staffId: number;
    role?: string;
    allocationPercentage?: number;
    startDate: string;
    endDate?: string;
    skillsRequired?: string[];
  }): Promise<any> {
    try {
      const response = await apiClientInstance.post<{ success: boolean; data: any; message: string }>('/team-skills/project-assignments', data);
      if (response.success) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to create project assignment');
    } catch (error: any) {
      console.error('Error creating project assignment:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to create project assignment');
    }
  },

  // Get team tasks
  async getTeamTasks(params?: {
    staffId?: number;
    projectId?: number;
    status?: string;
  }): Promise<any[]> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: any[] }>('/team-skills/tasks', { params });
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch tasks');
    } catch (error: any) {
      console.error('Error fetching tasks:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch tasks');
    }
  },

  // Get team deliverables
  async getTeamDeliverables(params?: {
    staffId?: number;
    projectId?: number;
    status?: string;
  }): Promise<any[]> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: any[] }>('/team-skills/deliverables', { params });
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch deliverables');
    } catch (error: any) {
      console.error('Error fetching deliverables:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch deliverables');
    }
  },

  // Generate report
  async generateReport(data: {
    reportType: string;
    format?: string;
    filters?: any;
  }): Promise<any> {
    try {
      const response = await apiClientInstance.post<{ success: boolean; data: any; message: string }>('/team-skills/reports/generate', data);
      if (response.success) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to generate report');
    } catch (error: any) {
      console.error('Error generating report:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to generate report');
    }
  }
};

export default teamSkillsService;

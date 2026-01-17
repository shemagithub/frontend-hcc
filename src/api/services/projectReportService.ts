import apiClientInstance from '../apiClient';

export interface PerformanceReport {
  period: string;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  averageCompletion: number;
  onTimeDelivery: number;
  qualityScore: number;
  budgetEfficiency: number;
  metrics: {
    totalTasks: number;
    completedTasks: number;
    totalDeliverables: number;
    approvedDeliverables: number;
    totalReviews: number;
    approvedReviews: number;
    totalBudget: number;
    totalSpent: number;
  };
}

export interface DepartmentSummary {
  department: string;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalBudget: number;
  usedBudget: number;
  teamSize: number;
  averageQuality: number;
  metrics: {
    totalTasks: number;
    completedTasks: number;
    totalDeliverables: number;
    approvedDeliverables: number;
  };
}

export interface Metric {
  metric: string;
  target: number;
  actual: number;
  variance: number;
  status: 'On Target' | 'Below Target' | 'Critical' | 'Above Target';
}

export interface MetricsReport {
  metrics: Metric[];
  summary: {
    totalProjects: number;
    totalTasks: number;
    completedTasks: number;
    totalBudget: number;
    totalSpent: number;
    totalDeliverables: number;
    approvedDeliverables: number;
    totalReviews: number;
    approvedReviews: number;
  };
}

export interface ReportStats {
  projects: any;
  tasks: any;
  deliverables: any;
  expenses: any;
  reviews: any;
  quality: any;
  risks: any;
  issues: any;
}

export interface ReportQueryParams {
  projectId?: number;
  department?: string;
  startDate?: string;
  endDate?: string;
}

const projectReportService = {
  // Get Performance Report
  async getPerformanceReport(params?: ReportQueryParams): Promise<PerformanceReport> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: PerformanceReport }>('/reports/project/performance', { params });
      // apiClientInstance returns response.data directly
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch performance report');
    } catch (error: any) {
      console.error('Error fetching performance report:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch performance report');
    }
  },

  // Get Department Summary
  async getDepartmentSummary(params?: ReportQueryParams): Promise<DepartmentSummary> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: DepartmentSummary }>('/reports/project/department', { params });
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch department summary');
    } catch (error: any) {
      console.error('Error fetching department summary:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch department summary');
    }
  },

  // Get Metrics Report
  async getMetricsReport(params?: ReportQueryParams): Promise<MetricsReport> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: MetricsReport }>('/reports/project/metrics', { params });
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch metrics report');
    } catch (error: any) {
      console.error('Error fetching metrics report:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch metrics report');
    }
  },

  // Get Report Statistics
  async getReportStats(params?: ReportQueryParams): Promise<ReportStats> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: ReportStats }>('/reports/project/stats', { params });
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch report stats');
    } catch (error: any) {
      console.error('Error fetching report stats:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch report stats');
    }
  },

  // Export Report
  async exportReport(
    type: 'performance' | 'department' | 'metrics',
    format: 'pdf' | 'excel' | 'csv',
    params?: ReportQueryParams
  ): Promise<Blob> {
    try {
      // For blob responses, we need to use the raw axios instance
      const { apiClient } = await import('../apiClient');
      const response = await apiClient.get('/reports/project/export', {
        params: { type, format, ...params },
        responseType: 'blob'
      });
      return response.data;
    } catch (error: any) {
      console.error('Error exporting report:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to export report');
    }
  }
};

export default projectReportService;

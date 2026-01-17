import { apiClientInstance } from '../apiClient';

export interface ProjectFinancial {
  id: number;
  name: string;
  client: string;
  department: string;
  budget: number;
  actual: number;
  remaining: number;
  health: string;
  progress: number;
  status?: string;
}

export interface ExpenseCategory {
  category: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface RecentExpense {
  id: number;
  project: string;
  category: string;
  amount: number;
  date: string;
  status: string;
  approvedBy: string | null;
}

export interface PendingPayment {
  id: number;
  project: string;
  supplier: string;
  amount: number;
  dueDate: string;
  status: string;
  invoice: string;
}

export interface CostByPhase {
  phase: string;
  budget: number;
  actual: number;
  variance: number;
}

export interface DashboardData {
  projects: ProjectFinancial[];
  expenseCategories: ExpenseCategory[];
  recentExpenses: RecentExpense[];
  pendingPayments: PendingPayment[];
  costByPhase: CostByPhase[];
  stats: {
    totalProjects: number;
    totalBudget: number;
    totalActual: number;
    costVariance: number;
    costVariancePercent: string;
    pendingPaymentsCount: number;
    unapprovedExpenses: number;
    transportFuelCost: number;
  };
}

export interface BudgetOverview {
  id: number;
  project: string;
  projectId: number;
  approvedBudget: number;
  revisedBudget: number;
  actual: number;
  variance: number;
  status: string;
}

export interface BudgetRequest {
  id: number;
  project: string;
  requestType: string;
  amount: number;
  requestedBy: string;
  date: string;
  status: string;
  reason: string | null;
  approvedBy: string | null;
  decisionDate: string | null;
}

export interface BudgetsData {
  budgets: BudgetOverview[];
  budgetRequests: BudgetRequest[];
}

export interface ExpenseData {
  id: number;
  expenseId?: string;
  project: string;
  projectId?: number;
  category: string;
  amount: number;
  date: string;
  status: string;
  approvedBy: string | null;
  description?: string;
}

export interface ExpensesResponse {
  data: ExpenseData[];
  categories: Array<{
    category: string;
    total: number;
    count: number;
  }>;
  stats: {
    total: number;
    totalAmount: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

export interface PaymentData {
  id: number;
  paymentId?: string;
  project: string;
  projectId?: number;
  supplier: string;
  amount: number;
  invoice: string;
  dueDate: string;
  status: string;
  paymentDate: string | null;
}

export interface AdvancePayment {
  id: number;
  project: string;
  recipient: string;
  amount: number;
  date: string;
  status: string;
}

export interface PaymentsData {
  payments: PaymentData[];
  advancePayments: AdvancePayment[];
  stats: {
    pending: number;
    paid: number;
    totalAmount: number;
    advancePaymentsCount: number;
  };
}

export interface CostVsProgressPhase {
  phase: string;
  progress: number;
  costPercent: number;
  variance: number;
}

export interface CostVsProgressData {
  project: string;
  projectId: number;
  progress: number;
  costPercent: number;
  variance: number;
  status: string;
  phases: CostVsProgressPhase[];
}

export interface ApprovalRequest {
  id: string;
  type: string;
  project: string;
  amount: number;
  requestedBy: string;
  date: string;
  status: string;
  approvedBy: string | null;
  decisionDate: string | null;
  reason: string | null;
}

export interface ApprovalsResponse {
  data: ApprovalRequest[];
  stats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    totalAmount: number;
  };
}

export interface ReportGenerateRequest {
  reportType: 'project-financial' | 'department-budget' | 'monthly-cost' | 'quarterly';
  format?: 'pdf' | 'excel' | 'csv';
  filters?: Record<string, any>;
}

const financeProjectService = {
  // Get dashboard overview
  async getDashboard(): Promise<DashboardData> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: DashboardData; message?: string }>(
        '/finance-project/dashboard'
      );
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch dashboard data');
    } catch (error: any) {
      console.error('Error fetching finance project dashboard:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch dashboard data');
    }
  },

  // Get projects financial status
  async getProjects(params?: { search?: string; client?: string; status?: string }): Promise<ProjectFinancial[]> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: ProjectFinancial[]; message?: string }>(
        '/finance-project/projects',
        { params }
      );
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch projects');
    } catch (error: any) {
      console.error('Error fetching finance projects:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch projects');
    }
  },

  // Get budgets overview
  async getBudgets(params?: { projectId?: number }): Promise<BudgetsData> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: BudgetsData; message?: string }>(
        '/finance-project/budgets',
        { params }
      );
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch budgets');
    } catch (error: any) {
      console.error('Error fetching finance budgets:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch budgets');
    }
  },

  // Get expenses
  async getExpenses(params?: {
    projectId?: number;
    status?: string;
    category?: string;
    search?: string;
  }): Promise<ExpensesResponse> {
    try {
      const response = await apiClientInstance.get<{
        success: boolean;
        data: ExpenseData[];
        categories?: any[];
        stats?: any;
        message?: string;
      }>('/finance-project/expenses', { params });
      if (response.success && response.data) {
        return {
          data: response.data,
          categories: response.categories || [],
          stats: response.stats || {
            total: 0,
            totalAmount: 0,
            pending: 0,
            approved: 0,
            rejected: 0
          }
        };
      }
      throw new Error(response.message || 'Failed to fetch expenses');
    } catch (error: any) {
      console.error('Error fetching finance expenses:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch expenses');
    }
  },

  // Get payments
  async getPayments(params?: { projectId?: number; status?: string }): Promise<PaymentsData> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: PaymentsData; message?: string }>(
        '/finance-project/payments',
        { params }
      );
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch payments');
    } catch (error: any) {
      console.error('Error fetching finance payments:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch payments');
    }
  },

  // Get cost vs progress
  async getCostVsProgress(params?: { projectId?: number }): Promise<CostVsProgressData[]> {
    try {
      const response = await apiClientInstance.get<{ success: boolean; data: CostVsProgressData[]; message?: string }>(
        '/finance-project/cost-vs-progress',
        { params }
      );
      if (response.success && response.data) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to fetch cost vs progress data');
    } catch (error: any) {
      console.error('Error fetching finance cost vs progress:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch cost vs progress data');
    }
  },

  // Get approvals
  async getApprovals(params?: { status?: string; type?: string }): Promise<ApprovalsResponse> {
    try {
      const response = await apiClientInstance.get<{
        success: boolean;
        data: ApprovalRequest[];
        stats?: any;
        message?: string;
      }>('/finance-project/approvals', { params });
      if (response.success && response.data) {
        return {
          data: response.data,
          stats:
            response.stats || {
              total: 0,
              pending: 0,
              approved: 0,
              rejected: 0,
              totalAmount: 0
            }
        };
      }
      throw new Error(response.message || 'Failed to fetch approvals');
    } catch (error: any) {
      console.error('Error fetching finance approvals:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch approvals');
    }
  },

  // Generate report
  async generateReport(request: ReportGenerateRequest): Promise<any> {
    try {
      const response = await apiClientInstance.post<{
        success: boolean;
        message: string;
        data?: any;
      }>('/finance-project/reports/generate', request);
      if (response.success) {
        return response.data;
      }
      throw new Error(response.message || 'Failed to generate report');
    } catch (error: any) {
      console.error('Error generating finance report:', error);
      throw new Error(error.response?.data?.message || error.message || 'Failed to generate report');
    }
  }
};

export default financeProjectService;

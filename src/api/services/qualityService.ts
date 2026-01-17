import apiClientInstance from '../apiClient';

// ========== Quality Control Interfaces ==========
export interface QualityControl {
  id?: string;
  dbId?: number;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  checklistItem: string;
  category?: 'Design' | 'Documentation' | 'Safety' | 'Environmental' | 'Technical' | 'Other';
  description?: string | null;
  status?: 'pending' | 'compliant' | 'non_compliant' | 'in_progress';
  complianceScore?: number | null;
  checkedBy?: number | null;
  checkedByName?: string | null;
  checkDate?: string | null;
  findings?: string | null;
  correctiveActions?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateQualityControlRequest {
  qualityControlId?: string;
  projectId?: number | null;
  checklistItem: string;
  category?: 'Design' | 'Documentation' | 'Safety' | 'Environmental' | 'Technical' | 'Other';
  description?: string | null;
  status?: 'pending' | 'compliant' | 'non_compliant' | 'in_progress';
  complianceScore?: number | null;
  checkedBy?: number | null;
  checkedByName?: string | null;
  checkDate?: string | null;
  findings?: string | null;
  correctiveActions?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string | null;
}

// ========== Compliance Check Interfaces ==========
export interface ComplianceCheck {
  id?: string;
  dbId?: number;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  category: string;
  subcategory?: string | null;
  description?: string | null;
  compliancePercentage: number;
  status?: 'compliant' | 'partial' | 'non_compliant' | 'pending';
  checkedBy?: number | null;
  checkedByName?: string | null;
  checkDate?: string | null;
  findings?: string | null;
  requirements?: string | null;
  gaps?: string | null;
  actionPlan?: string | null;
  nextReviewDate?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateComplianceCheckRequest {
  complianceCheckId?: string;
  projectId?: number | null;
  category: string;
  subcategory?: string | null;
  description?: string | null;
  compliancePercentage?: number;
  status?: 'compliant' | 'partial' | 'non_compliant' | 'pending';
  checkedBy?: number | null;
  checkedByName?: string | null;
  checkDate?: string | null;
  findings?: string | null;
  requirements?: string | null;
  gaps?: string | null;
  actionPlan?: string | null;
  nextReviewDate?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

// ========== ESIA Standard Interfaces ==========
export interface ESIAStandard {
  id?: string;
  dbId?: number;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  standardType: 'Environmental Impact Assessment' | 'Social Impact Assessment' | 'Biodiversity Assessment' | 'Health Impact Assessment' | 'Economic Impact Assessment' | 'Other';
  title: string;
  description?: string | null;
  complianceStatus?: 'compliant' | 'partial' | 'non_compliant' | 'pending' | 'in_progress';
  complianceScore?: number | null;
  requirements?: string | null;
  findings?: string | null;
  gaps?: string | null;
  actionPlan?: string | null;
  assessedBy?: number | null;
  assessedByName?: string | null;
  assessmentDate?: string | null;
  nextReviewDate?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateESIAStandardRequest {
  esiaStandardId?: string;
  projectId?: number | null;
  standardType: 'Environmental Impact Assessment' | 'Social Impact Assessment' | 'Biodiversity Assessment' | 'Health Impact Assessment' | 'Economic Impact Assessment' | 'Other';
  title: string;
  description?: string | null;
  complianceStatus?: 'compliant' | 'partial' | 'non_compliant' | 'pending' | 'in_progress';
  complianceScore?: number | null;
  requirements?: string | null;
  findings?: string | null;
  gaps?: string | null;
  actionPlan?: string | null;
  assessedBy?: number | null;
  assessedByName?: string | null;
  assessmentDate?: string | null;
  nextReviewDate?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

// ========== Non-Conformance Report Interfaces ==========
export interface NonConformanceReport {
  id?: string;
  dbId?: number;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  title: string;
  description: string;
  issueType?: 'Design' | 'Documentation' | 'Safety' | 'Environmental' | 'Quality' | 'Process' | 'Other';
  severity?: 'low' | 'medium' | 'high' | 'critical';
  status?: 'open' | 'in_progress' | 'under_review' | 'resolved' | 'closed' | 'cancelled';
  reportedBy?: number | null;
  reportedByName?: string | null;
  reportDate: string;
  assignedTo?: number | null;
  assignedToName?: string | null;
  rootCause?: string | null;
  correctiveAction?: string | null;
  preventiveAction?: string | null;
  actionTaken?: string | null;
  verificationDate?: string | null;
  verifiedBy?: number | null;
  verifiedByName?: string | null;
  closureDate?: string | null;
  closureComments?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string | null;
  relatedItemType?: string | null;
  relatedItemId?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateNCRRequest {
  ncrId?: string;
  projectId?: number | null;
  title: string;
  description: string;
  issueType?: 'Design' | 'Documentation' | 'Safety' | 'Environmental' | 'Quality' | 'Process' | 'Other';
  severity?: 'low' | 'medium' | 'high' | 'critical';
  status?: 'open' | 'in_progress' | 'under_review' | 'resolved' | 'closed' | 'cancelled';
  reportedBy?: number | null;
  reportedByName?: string | null;
  reportDate?: string;
  assignedTo?: number | null;
  assignedToName?: string | null;
  rootCause?: string | null;
  correctiveAction?: string | null;
  preventiveAction?: string | null;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string | null;
  relatedItemType?: string | null;
  relatedItemId?: number | null;
}

// ========== Common Response Interfaces ==========
export interface QualityStatsResponse {
  success: boolean;
  data: {
    overallCompliance: number;
    qualityControls: {
      total: number;
      compliant: number;
      nonCompliant: number;
      pending: number;
      avgScore: number | null;
    };
    complianceChecks: {
      total: number;
      compliant: number;
      partial: number;
      nonCompliant: number;
      pending: number;
      avgPercentage: number | null;
    };
    esiaStandards: {
      total: number;
      compliant: number;
      partial: number;
      nonCompliant: number;
      pending: number;
      avgScore: number;
    };
    ncrReports: {
      total: number;
      open: number;
      inProgress: number;
      resolved: number;
      closed: number;
      critical: number;
      high: number;
    };
  };
}

// ========== Quality Control Service ==========
const createQualityControl = async (data: CreateQualityControlRequest): Promise<{ success: boolean; data: QualityControl; message?: string }> => {
  try {
    const response = await apiClientInstance.post<{ success: boolean; data: QualityControl; message?: string }>('/quality/quality-controls', data);
    return response;
  } catch (error: any) {
    console.error('Error creating quality control:', error);
    throw new Error(error.response?.data?.message || 'Failed to create quality control');
  }
};

const getQualityControls = async (params?: { search?: string; projectId?: number; category?: string; status?: string; page?: number; limit?: number }): Promise<{ success: boolean; data: QualityControl[]; stats: any; pagination: any }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: QualityControl[]; stats: any; pagination: any }>('/quality/quality-controls', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching quality controls:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch quality controls');
  }
};

const updateQualityControl = async (id: string | number, data: Partial<CreateQualityControlRequest>): Promise<{ success: boolean; data: QualityControl; message?: string }> => {
  try {
    const response = await apiClientInstance.put<{ success: boolean; data: QualityControl; message?: string }>(`/quality/quality-controls/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating quality control:', error);
    throw new Error(error.response?.data?.message || 'Failed to update quality control');
  }
};

// ========== Compliance Check Service ==========
const createComplianceCheck = async (data: CreateComplianceCheckRequest): Promise<{ success: boolean; data: ComplianceCheck; message?: string }> => {
  try {
    const response = await apiClientInstance.post<{ success: boolean; data: ComplianceCheck; message?: string }>('/quality/compliance-checks', data);
    return response;
  } catch (error: any) {
    console.error('Error creating compliance check:', error);
    throw new Error(error.response?.data?.message || 'Failed to create compliance check');
  }
};

const getComplianceChecks = async (params?: { search?: string; projectId?: number; category?: string; status?: string; page?: number; limit?: number }): Promise<{ success: boolean; data: ComplianceCheck[]; stats: any; pagination: any }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: ComplianceCheck[]; stats: any; pagination: any }>('/quality/compliance-checks', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching compliance checks:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch compliance checks');
  }
};

const updateComplianceCheck = async (id: string | number, data: Partial<CreateComplianceCheckRequest>): Promise<{ success: boolean; data: ComplianceCheck; message?: string }> => {
  try {
    const response = await apiClientInstance.put<{ success: boolean; data: ComplianceCheck; message?: string }>(`/quality/compliance-checks/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating compliance check:', error);
    throw new Error(error.response?.data?.message || 'Failed to update compliance check');
  }
};

// ========== ESIA Standards Service ==========
const createESIAStandard = async (data: CreateESIAStandardRequest): Promise<{ success: boolean; data: ESIAStandard; message?: string }> => {
  try {
    const response = await apiClientInstance.post<{ success: boolean; data: ESIAStandard; message?: string }>('/quality/esia-standards', data);
    return response;
  } catch (error: any) {
    console.error('Error creating ESIA standard:', error);
    throw new Error(error.response?.data?.message || 'Failed to create ESIA standard');
  }
};

const getESIAStandards = async (params?: { search?: string; projectId?: number; standardType?: string; complianceStatus?: string; page?: number; limit?: number }): Promise<{ success: boolean; data: ESIAStandard[]; stats: any; pagination: any }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: ESIAStandard[]; stats: any; pagination: any }>('/quality/esia-standards', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching ESIA standards:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch ESIA standards');
  }
};

const updateESIAStandard = async (id: string | number, data: Partial<CreateESIAStandardRequest>): Promise<{ success: boolean; data: ESIAStandard; message?: string }> => {
  try {
    const response = await apiClientInstance.put<{ success: boolean; data: ESIAStandard; message?: string }>(`/quality/esia-standards/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating ESIA standard:', error);
    throw new Error(error.response?.data?.message || 'Failed to update ESIA standard');
  }
};

// ========== Non-Conformance Report Service ==========
const createNCR = async (data: CreateNCRRequest): Promise<{ success: boolean; data: NonConformanceReport; message?: string }> => {
  try {
    const response = await apiClientInstance.post<{ success: boolean; data: NonConformanceReport; message?: string }>('/quality/ncrs', data);
    return response;
  } catch (error: any) {
    console.error('Error creating NCR:', error);
    throw new Error(error.response?.data?.message || 'Failed to create non-conformance report');
  }
};

const getNCRs = async (params?: { search?: string; projectId?: number; issueType?: string; severity?: string; status?: string; page?: number; limit?: number }): Promise<{ success: boolean; data: NonConformanceReport[]; stats: any; pagination: any }> => {
  try {
    const response = await apiClientInstance.get<{ success: boolean; data: NonConformanceReport[]; stats: any; pagination: any }>('/quality/ncrs', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching NCRs:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch non-conformance reports');
  }
};

const updateNCR = async (id: string | number, data: Partial<CreateNCRRequest>): Promise<{ success: boolean; data: NonConformanceReport; message?: string }> => {
  try {
    const response = await apiClientInstance.put<{ success: boolean; data: NonConformanceReport; message?: string }>(`/quality/ncrs/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating NCR:', error);
    throw new Error(error.response?.data?.message || 'Failed to update non-conformance report');
  }
};

// ========== Statistics Service ==========
const getQualityStats = async (projectId?: number): Promise<QualityStatsResponse> => {
  try {
    const response = await apiClientInstance.get<QualityStatsResponse>('/quality/stats', {
      params: projectId ? { projectId } : undefined
    });
    return response;
  } catch (error: any) {
    console.error('Error fetching quality stats:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch quality statistics');
  }
};

const qualityService = {
  // Quality Controls
  createQualityControl,
  getQualityControls,
  updateQualityControl,
  
  // Compliance Checks
  createComplianceCheck,
  getComplianceChecks,
  updateComplianceCheck,
  
  // ESIA Standards
  createESIAStandard,
  getESIAStandards,
  updateESIAStandard,
  
  // Non-Conformance Reports
  createNCR,
  getNCRs,
  updateNCR,
  
  // Statistics
  getQualityStats,
};

export default qualityService;
export type { QualityControl, ComplianceCheck, ESIAStandard, NonConformanceReport };

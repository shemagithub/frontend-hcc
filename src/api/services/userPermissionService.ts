import apiClientInstance from '../apiClient';

export interface UserPermission {
  id?: number;
  staffId: number;
  permissionKey: string;
  permissionValue: 'allow' | 'deny' | 'inherit';
  grantedBy?: number | null;
  grantorName?: string | null;
  grantedAt?: string;
  expiresAt?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface SetPermissionRequest {
  permissionKey: string;
  permissionValue?: 'allow' | 'deny' | 'inherit';
  expiresAt?: string | null;
  notes?: string | null;
}

export interface SetPermissionsRequest {
  permissions: SetPermissionRequest[];
}

export interface UserPermissionQueryParams {
  staffId?: number;
  permissionKey?: string;
  permissionValue?: 'allow' | 'deny' | 'inherit';
  includeExpired?: boolean;
  limit?: number;
  offset?: number;
}

export interface UserPermissionListResponse {
  success: boolean;
  data: UserPermission[];
  message?: string;
}

export interface UserPermissionResponse {
  success: boolean;
  data: UserPermission | UserPermission[];
  message?: string;
}

export interface PermissionStats {
  total: number;
  usersWithPermissions: number;
  allowed: number;
  denied: number;
  inherited: number;
}

const getUserPermissions = async (params?: UserPermissionQueryParams): Promise<UserPermissionListResponse> => {
  try {
    const response = await apiClientInstance.get('/user-permissions', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching user permissions:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch user permissions');
  }
};

const getStaffPermissions = async (staffId: number, includeExpired?: boolean): Promise<UserPermissionListResponse> => {
  try {
    const response = await apiClientInstance.get(`/user-permissions/staff/${staffId}`, {
      params: { includeExpired }
    });
    return response;
  } catch (error: any) {
    console.error('Error fetching staff permissions:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch staff permissions');
  }
};

const setStaffPermission = async (staffId: number, data: SetPermissionRequest): Promise<UserPermissionResponse> => {
  try {
    const response = await apiClientInstance.post(`/user-permissions/staff/${staffId}`, data);
    return response;
  } catch (error: any) {
    console.error('Error setting permission:', error);
    throw new Error(error.response?.data?.message || 'Failed to set permission');
  }
};

const setStaffPermissions = async (staffId: number, data: SetPermissionsRequest): Promise<UserPermissionResponse> => {
  try {
    const response = await apiClientInstance.put(`/user-permissions/staff/${staffId}`, data);
    return response;
  } catch (error: any) {
    console.error('Error setting permissions:', error);
    throw new Error(error.response?.data?.message || 'Failed to set permissions');
  }
};

const deleteStaffPermission = async (staffId: number, permissionKey: string): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await apiClientInstance.delete(`/user-permissions/staff/${staffId}/${encodeURIComponent(permissionKey)}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting permission:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete permission');
  }
};

const deleteAllStaffPermissions = async (staffId: number): Promise<{ success: boolean; message?: string; data?: { deletedCount: number } }> => {
  try {
    const response = await apiClientInstance.delete(`/user-permissions/staff/${staffId}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting all permissions:', error);
    throw new Error(error.response?.data?.message || 'Failed to delete permissions');
  }
};

const checkPermission = async (staffId: number, permissionKey: string): Promise<{ success: boolean; data: { hasPermission: boolean | null; permissionKey: string } }> => {
  try {
    const response = await apiClientInstance.get(`/user-permissions/check/${staffId}/${encodeURIComponent(permissionKey)}`);
    return response;
  } catch (error: any) {
    console.error('Error checking permission:', error);
    throw new Error(error.response?.data?.message || 'Failed to check permission');
  }
};

const getPermissionStats = async (): Promise<{ success: boolean; data: PermissionStats }> => {
  try {
    const response = await apiClientInstance.get('/user-permissions/stats');
    return response;
  } catch (error: any) {
    console.error('Error fetching permission stats:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch permission stats');
  }
};

const userPermissionService = {
  getUserPermissions,
  getStaffPermissions,
  setStaffPermission,
  setStaffPermissions,
  deleteStaffPermission,
  deleteAllStaffPermissions,
  checkPermission,
  getPermissionStats,
};

export default userPermissionService;

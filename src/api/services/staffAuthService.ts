import { apiClient } from '../apiClient';

export interface StaffSignInReq {
  email: string;
  password: string;
}

export interface StaffSignInRes {
  success: boolean;
  message: string;
  data: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    department: string;
    departmentId?: number;
    departmentName?: string;
    position: string;
    role: string;
    controlPanel?: string;
    status: 'active' | 'inactive' | 'pending';
    profileImage?: string;
    notes?: string;
    lastLogin?: string;
    createdAt: string;
    updatedAt: string;
    hasPassword?: boolean;
    passwordLastChanged?: string;
    passwordStrength?: string;
  };
}

export interface StaffUserInfo {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department: string;
  departmentId?: number;
  departmentName?: string;
  position: string;
  role: string;
  controlPanel?: string;
  status: 'active' | 'inactive' | 'pending';
  profileImage?: string;
  notes?: string;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
  hasPassword?: boolean;
  passwordLastChanged?: string;
  passwordStrength?: string;
}

export interface StaffToken {
  accessToken: string;
  refreshToken?: string;
}

// Staff authentication service functions
const authenticateStaff = async (data: StaffSignInReq): Promise<StaffSignInRes> => {
  try {
    console.log('StaffAuthService: Attempting authentication for email:', data.email);
    
    // Validate input data
    if (!data.email || !data.password) {
      throw new Error('Email and password are required');
    }
    
    const response = await apiClient.post('/staff/authenticate', data);
    console.log('StaffAuthService: Authentication response:', response.data);
    
    // Check if authentication was successful
    if (!response.data.success) {
      throw new Error(response.data.message || 'Authentication failed');
    }
    
    // Validate response data
    if (!response.data.data || !response.data.data.id) {
      throw new Error('Invalid response data from server');
    }
    
    return response.data;
  } catch (error: any) {
    console.error('StaffAuthService: Authentication error:', error);
    
    // Handle specific error cases
    if (error.response?.status === 401) {
      throw new Error('Invalid credentials. Please check your email and password.');
    } else if (error.response?.status === 403) {
      throw new Error('Account is not active. Please contact administrator.');
    } else if (error.code === 'ERR_NETWORK' || error.code === 'ERR_INTERNET_DISCONNECTED') {
      throw new Error('Network error. Please check your connection.');
    } else if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please try again.');
    } else {
      throw new Error(error.response?.data?.message || error.message || 'Authentication failed');
    }
  }
};

const logoutStaff = async () => {
  // Clear all authentication-related localStorage items
  localStorage.removeItem('userStore');
  localStorage.removeItem('staffToken');
  localStorage.removeItem('staffInfo');
  localStorage.removeItem('authToken');
};

const getStaffById = async (id: number): Promise<StaffUserInfo> => {
  try {
    const response = await apiClient.get(`/staff/${id}`);
    return response.data.data;
  } catch (error: any) {
    console.error('StaffAuthService: Get staff error:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch staff information');
  }
};

export default {
  authenticateStaff,
  logoutStaff,
  getStaffById,
};

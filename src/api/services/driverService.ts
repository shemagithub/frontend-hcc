import apiClient from '../apiClient';

export interface Driver {
  id: string;
  dbId?: number;
  staffId: number;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  licenseNumber: string;
  licenseExpiry?: string | null;
  assignedVehicleId?: number | null;
  assignedVehicle?: string | null;
  assignedVehiclePlate?: string | null;
  assignedProjectId?: number | null;
  assignedProject?: string | null;
  projectCode?: string | null;
  joinDate: string;
  status: 'active' | 'on_leave' | 'inactive';
  staffStatus?: string;
  position?: string;
  role?: string;
  department?: string | null;
  departmentId?: number | null;
  totalTrips: number;
  totalDistance: number;
  totalFuelConsumption: number;
  reliabilityScore: number;
  punctualityScore: number;
  fuelEfficiencyScore: number;
  lastTripDate?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateDriverRequest {
  staffId: number;
  licenseNumber: string;
  licenseExpiry?: string;
  assignedVehicleId?: number;
  assignedProjectId?: number;
  joinDate: string;
  status?: 'active' | 'on_leave' | 'inactive';
  notes?: string;
}

export interface UpdateDriverRequest {
  licenseNumber?: string;
  licenseExpiry?: string;
  assignedVehicleId?: number | null;
  assignedProjectId?: number | null;
  joinDate?: string;
  status?: 'active' | 'on_leave' | 'inactive';
  totalTrips?: number;
  totalDistance?: number;
  totalFuelConsumption?: number;
  reliabilityScore?: number;
  punctualityScore?: number;
  fuelEfficiencyScore?: number;
  lastTripDate?: string;
  notes?: string;
}

export interface DriverQueryParams {
  search?: string;
  status?: string;
  assignedVehicleId?: number;
  assignedProjectId?: number;
  page?: number;
  limit?: number;
}

export interface DriverListResponse {
  success: boolean;
  data: Driver[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  stats: {
    total: number;
    active: number;
    onLeave: number;
    inactive: number;
    totalTrips: number;
    totalDistance: number;
    totalFuelConsumption: number;
  };
}

export interface DriverResponse {
  success: boolean;
  data: Driver;
  message?: string;
}

const createDriver = async (data: CreateDriverRequest): Promise<DriverResponse> => {
  try {
    const response = await apiClient.post<DriverResponse>('/drivers', data);
    return response;
  } catch (error: any) {
    console.error('Error creating driver:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else if (error.response?.status === 409) {
      throw new Error(error.response.data?.message || 'Driver already exists.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to create driver. Please try again.');
    }
  }
};

const getDrivers = async (params?: DriverQueryParams): Promise<DriverListResponse> => {
  try {
    const response = await apiClient.get<DriverListResponse>('/drivers', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching drivers:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch drivers. Please try again.');
    }
  }
};

const getDriverById = async (id: string | number): Promise<DriverResponse> => {
  try {
    const response = await apiClient.get<DriverResponse>(`/drivers/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching driver:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Driver not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to fetch driver. Please try again.');
    }
  }
};

const updateDriver = async (id: string | number, data: UpdateDriverRequest): Promise<DriverResponse> => {
  try {
    const response = await apiClient.put<DriverResponse>(`/drivers/${id}`, data);
    return response;
  } catch (error: any) {
    console.error('Error updating driver:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Driver not found.');
    } else if (error.response?.status === 400) {
      throw new Error(error.response.data?.message || 'Invalid data provided. Please check your input.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to update driver. Please try again.');
    }
  }
};

const deleteDriver = async (id: string | number): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClient.delete<{ success: boolean; message: string }>(`/drivers/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error deleting driver:', error);
    if (error.code === 'ERR_NETWORK') {
      throw new Error('Unable to connect to server. Please check your internet connection and try again.');
    } else if (error.response?.status === 404) {
      throw new Error('Driver not found.');
    } else {
      throw new Error(error.response?.data?.message || 'Failed to delete driver. Please try again.');
    }
  }
};

const driverService = {
  createDriver,
  getDrivers,
  getDriverById,
  updateDriver,
  deleteDriver,
};

export default driverService;

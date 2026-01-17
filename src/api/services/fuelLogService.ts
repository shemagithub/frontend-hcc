import apiClientInstance from '../apiClient';

export interface FuelLog {
  id?: string;
  dbId?: number;
  vehicleId: number;
  vehicleCode?: string;
  plateNumber?: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  fuelType: 'gasoline' | 'diesel' | 'electric' | 'hybrid';
  amount: number;
  unit?: string;
  cost: number;
  currency?: string;
  fuelDate: string;
  odometerReading?: number | null;
  location?: string | null;
  supplier?: string | null;
  receiptPath?: string | null;
  loggedBy?: number | null;
  loggedByName?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface FuelLogQueryParams {
  search?: string;
  vehicleId?: number;
  projectId?: number;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

export interface FuelLogListResponse {
  success: boolean;
  data: FuelLog[];
  message?: string;
}

export interface FuelLogResponse {
  success: boolean;
  data: FuelLog;
  message?: string;
}

const getFuelLogs = async (params?: FuelLogQueryParams): Promise<FuelLogListResponse> => {
  try {
    const response = await apiClientInstance.get('/fuel-logs', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching fuel logs:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch fuel logs');
  }
};

const getFuelLogById = async (id: string | number): Promise<FuelLogResponse> => {
  try {
    const response = await apiClientInstance.get(`/fuel-logs/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching fuel log:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch fuel log');
  }
};

const fuelLogService = {
  getFuelLogs,
  getFuelLogById,
};

export default fuelLogService;

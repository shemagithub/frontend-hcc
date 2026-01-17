import apiClientInstance from '../apiClient';

export interface TripReport {
  id?: string;
  dbId?: number;
  tripId?: string | null;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  vehicleId?: number | null;
  vehicleCode?: string;
  plateNumber?: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  driverId: number;
  driverName?: string;
  purpose: string;
  origin: string;
  destination: string;
  startDate: string;
  startTime?: string | null;
  startOdometer?: number | null;
  endDate?: string | null;
  endTime?: string | null;
  endOdometer?: number | null;
  distanceKm?: number | null;
  fuelConsumed?: number | null;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  photos?: string | null;
  notes?: string | null;
  observations?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TripReportQueryParams {
  search?: string;
  projectId?: number;
  vehicleId?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

export interface TripReportListResponse {
  success: boolean;
  data: TripReport[];
  message?: string;
}

export interface TripReportResponse {
  success: boolean;
  data: TripReport;
  message?: string;
}

const getTripReports = async (params?: TripReportQueryParams): Promise<TripReportListResponse> => {
  try {
    const response = await apiClientInstance.get('/trip-reports', { params });
    return response;
  } catch (error: any) {
    console.error('Error fetching trip reports:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch trip reports');
  }
};

const getTripReportById = async (id: string | number): Promise<TripReportResponse> => {
  try {
    const response = await apiClientInstance.get(`/trip-reports/${id}`);
    return response;
  } catch (error: any) {
    console.error('Error fetching trip report:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch trip report');
  }
};

const tripReportService = {
  getTripReports,
  getTripReportById,
};

export default tripReportService;

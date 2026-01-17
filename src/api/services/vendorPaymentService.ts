import apiClientInstance from "../apiClient";

export interface VendorPayment {
  id?: number;
  paymentId?: string;
  vendorId?: number | null;
  vendorName?: string;
  projectId?: number | null;
  projectName?: string;
  projectCode?: string;
  category?: string | null;
  amount: number;
  currency?: string;
  status: string;
  invoiceNumber?: string | null;
  paymentDate?: string | null;
  dueDate?: string | null;
  method?: string | null;
  reference?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VendorPaymentQueryParams {
  vendorName?: string;
  vendorId?: number;
  projectId?: number;
  status?: string;
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface VendorPaymentListResponse {
  success: boolean;
  data: VendorPayment[];
  stats: {
    total: number;
    totalPaid: number;
    totalOverdue: number;
    totalPending: number;
    totalAmount: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface VendorPaymentResponse {
  success: boolean;
  data: VendorPayment;
  message?: string;
}

const createVendorPayment = async (
  data: Omit<VendorPayment, "id" | "createdAt" | "updatedAt">
): Promise<VendorPaymentResponse> => {
  try {
    const response = await apiClientInstance.post<VendorPaymentResponse>("/vendor-payments", data);
    return response;
  } catch (error: any) {
    console.error("Error creating vendor payment:", error);
    throw new Error(error.response?.data?.message || "Failed to create vendor payment");
  }
};

const getVendorPayments = async (
  params?: VendorPaymentQueryParams
): Promise<VendorPaymentListResponse> => {
  try {
    const response = await apiClientInstance.get<VendorPaymentListResponse>("/vendor-payments", {
      params,
    });
    return response;
  } catch (error: any) {
    console.error("Error fetching vendor payments:", error);
    throw new Error(error.response?.data?.message || "Failed to fetch vendor payments");
  }
};

const getVendorPaymentById = async (
  id: string | number
): Promise<VendorPaymentResponse> => {
  try {
    const response = await apiClientInstance.get<VendorPaymentResponse>(
      `/vendor-payments/${id}`,
    );
    return response;
  } catch (error: any) {
    console.error("Error fetching vendor payment:", error);
    throw new Error(error.response?.data?.message || "Failed to fetch vendor payment");
  }
};

const updateVendorPayment = async (
  id: string | number,
  data: Partial<VendorPayment>,
): Promise<VendorPaymentResponse> => {
  try {
    const response = await apiClientInstance.put<VendorPaymentResponse>(
      `/vendor-payments/${id}`,
      data,
    );
    return response;
  } catch (error: any) {
    console.error("Error updating vendor payment:", error);
    throw new Error(error.response?.data?.message || "Failed to update vendor payment");
  }
};

const deleteVendorPayment = async (
  id: string | number,
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClientInstance.delete<{ success: boolean; message: string }>(
      `/vendor-payments/${id}`,
    );
    return response;
  } catch (error: any) {
    console.error("Error deleting vendor payment:", error);
    throw new Error(error.response?.data?.message || "Failed to delete vendor payment");
  }
};

const vendorPaymentService = {
  createVendorPayment,
  getVendorPayments,
  getVendorPaymentById,
  updateVendorPayment,
  deleteVendorPayment,
};

export default vendorPaymentService;

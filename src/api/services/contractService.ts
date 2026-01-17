import { apiClientInstance } from "@/api/apiClient";

export interface Contract {
  id?: number;
  contract_id?: string;
  projectId?: number;
  clientName: string;
  title: string;
  totalValue: number;
  currency: string;
  startDate: string;
  endDate: string;
  paymentTerms?: string;
  status: "draft" | "active" | "expired" | "terminated";
  renewalStatus: "none" | "upcoming" | "renewed" | "cancelled";
}

export interface ContractListResponse {
  success: boolean;
  data: Contract[];
  meta?: { count: number };
  message?: string;
}

export interface SingleContractResponse {
  success: boolean;
  data: Contract;
  message?: string;
}

export interface ContractQueryParams {
  status?: string;
  renewalStatus?: string;
  projectId?: number;
  expiringBefore?: string;
}

const getContracts = async (params?: ContractQueryParams): Promise<Contract[]> => {
  const response = await apiClientInstance.get<ContractListResponse>("/contracts", {
    params,
  });

  if (response.success && Array.isArray(response.data)) {
    return response.data;
  }

  throw new Error(response.message || "Failed to fetch contracts");
};

const getContractById = async (id: string | number): Promise<Contract> => {
  const response = await apiClientInstance.get<SingleContractResponse>(`/contracts/${id}`);

  if (response.success && response.data) {
    return response.data;
  }

  throw new Error(response.message || "Failed to fetch contract");
};

const createContract = async (data: Omit<Contract, "id" | "contract_id">): Promise<Contract> => {
  const response = await apiClientInstance.post<SingleContractResponse>("/contracts", data);

  if (response.success && response.data) {
    return response.data;
  }

  throw new Error(response.message || "Failed to create contract");
};

const updateContract = async (
  id: string | number,
  data: Partial<Omit<Contract, "id" | "contract_id">>,
): Promise<Contract> => {
  const response = await apiClientInstance.put<SingleContractResponse>(`/contracts/${id}`, data);

  if (response.success && response.data) {
    return response.data;
  }

  throw new Error(response.message || "Failed to update contract");
};

const deleteContract = async (id: string | number): Promise<void> => {
  const response = await apiClientInstance.delete<{ success: boolean; message?: string }>(
    `/contracts/${id}`,
  );

  if (!response.success) {
    throw new Error(response.message || "Failed to delete contract");
  }
};

const contractService = {
  getContracts,
  getContractById,
  createContract,
  updateContract,
  deleteContract,
};

export default contractService;


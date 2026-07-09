import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types";
import type {
  ComplaintResponse,
  ComplaintStatus,
  CreateComplaintPayload,
  SpringPage,
  UpdateComplaintStatusPayload,
} from "@/types/complaint";

export const complaintService = {
  async createComplaint(payload: CreateComplaintPayload, files?: File[]) {
    if (files && files.length > 0) {
      const formData = new FormData();

      formData.append(
        "request",
        new Blob([JSON.stringify(payload)], {
          type: "application/json",
        })
      );

      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await apiClient.post<ApiResponse<ComplaintResponse>>(
        "/complaints",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      return response.data;
    }

    const response = await apiClient.post<ApiResponse<ComplaintResponse>>(
      "/complaints",
      payload
    );

    return response.data;
  },

  async getMyComplaints(page = 0, size = 10) {
    const response = await apiClient.get<ApiResponse<SpringPage<ComplaintResponse>>>(
      "/complaints/me",
      {
        params: { page, size },
      }
    );

    return response.data;
  },

  async getComplaintDetail(id: string) {
    const response = await apiClient.get<ApiResponse<ComplaintResponse>>(
      `/complaints/${id}`
    );

    return response.data;
  },

  async cancelComplaint(id: string) {
    const response = await apiClient.patch<ApiResponse<ComplaintResponse>>(
      `/complaints/${id}/cancel`
    );

    return response.data;
  },

  async getAdminComplaints(status?: ComplaintStatus, page = 0, size = 10) {
    const response = await apiClient.get<ApiResponse<SpringPage<ComplaintResponse>>>(
      "/admin/complaints",
      {
        params: {
          page,
          size,
          ...(status ? { status } : {}),
        },
      }
    );

    return response.data;
  },

  async updateComplaintStatus(
    id: string,
    payload: UpdateComplaintStatusPayload
  ) {
    const response = await apiClient.patch<ApiResponse<ComplaintResponse>>(
      `/admin/complaints/${id}/status`,
      payload
    );

    return response.data;
  },
};
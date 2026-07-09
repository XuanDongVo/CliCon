import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types";
import type {
	LoginRequest,
	LoginResponse,
	RegisterRequest,
	RegisterSellerRequest,
	GoogleLoginRequest,
	ForgotPasswordRequest,
	VerifyResetOtpRequest,
	VerifyResetOtpResponse,
	ResetPasswordRequest,
} from "@/types/auth";

export const authService = {
	login: async (
		payload: LoginRequest
	): Promise<ApiResponse<LoginResponse>> => {
		const response = await apiClient.post<ApiResponse<LoginResponse>>(
			"/auth/login",
			payload
		);

		const data = response.data;

		if (typeof window !== "undefined" && data?.success) {
			window.dispatchEvent(new Event("auth:login"));
		}

		return data;
	},

	loginWithGoogle: async (
		payload: GoogleLoginRequest
	): Promise<ApiResponse<LoginResponse>> => {
		const response = await apiClient.post<ApiResponse<LoginResponse>>(
			"/auth/google",
			payload
		);

		const data = response.data;

		if (typeof window !== "undefined" && data?.success) {
			window.dispatchEvent(new Event("auth:login"));
		}

		return data;
	},

	register: async (
		payload: RegisterRequest
	): Promise<ApiResponse<void>> => {
		const response = await apiClient.post<ApiResponse<void>>(
			"/auth/register",
			payload
		);

		return response.data;
	},

	registerSeller: async (
		payload: RegisterSellerRequest
	): Promise<ApiResponse<void>> => {
		const formData = new FormData();

		formData.append("name", payload.name);
		formData.append("email", payload.email);
		formData.append("password", payload.password);
		formData.append("businessLicense", payload.businessLicense);

		const response = await apiClient.post<ApiResponse<void>>(
			"/auth/register/seller",
			formData,
			{
				headers: {
					"Content-Type": "multipart/form-data",
				},
			}
		);

		return response.data;
	},

	logout: async (): Promise<ApiResponse<void>> => {
		const response = await apiClient.post<ApiResponse<void>>(
			"/auth/logout"
		);

		return response.data;
	},

	refreshToken: async (): Promise<ApiResponse<LoginResponse>> => {
		const response = await apiClient.post<ApiResponse<LoginResponse>>(
			"/auth/refresh"
		);

		return response.data;
	},

	sendForgotPasswordOtp: async (payload: ForgotPasswordRequest): Promise<ApiResponse<void>> => {
		const response = await apiClient.post<ApiResponse<void>>(
			"/auth/forgot-password/send-otp",
			payload
		);

		return response.data;
	},

	verifyForgotPasswordOtp: async (payload: VerifyResetOtpRequest): Promise<ApiResponse<VerifyResetOtpResponse>> => {
		const response = await apiClient.post<ApiResponse<VerifyResetOtpResponse>>(
			"/auth/forgot-password/verify-otp",
			payload
		);

		return response.data;
	},

	resetPassword: async (payload: ResetPasswordRequest): Promise<ApiResponse<void>> => {
		const response = await apiClient.post<ApiResponse<void>>(
			"/auth/forgot-password/reset",
			payload
		);

		return response.data;
	},
};
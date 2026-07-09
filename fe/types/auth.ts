export interface LoginRequest {
	email: string;
	password: string;
}

export interface LoginResponse {
	userId: string;
	accessToken: string | null;
	refreshToken: string | null;
	roles: string[];
}

export interface RegisterRequest {
	name: string;
	email: string;
	password: string;
	role?: "USER";
}

export interface RegisterSellerRequest {
	name: string;
	email: string;
	password: string;
	businessLicense: File;
}

export interface GoogleLoginRequest {
	idToken: string;
}

export interface CheckUsernameResponse {
	available?: boolean;
}

export type SellerApprovalStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface SellerApprovalResponse {
	id: string;
	userId: string;
	username: string;
	email: string;
	businessLicenseUrl: string;
	status: SellerApprovalStatus;
	adminNote?: string | null;
}

export interface ForgotPasswordRequest {
	email: string;
}

export interface VerifyResetOtpRequest {
	email: string;
	otp: string;
}

export interface VerifyResetOtpResponse {
	resetToken: string;
	expiresInSeconds: number;
}

export interface ResetPasswordRequest {
	resetToken: string;
	newPassword: string;
	confirmPassword: string;
}

export type AuthContextType = {
	isAuthenticated: boolean;
	loading: boolean;
	refreshAuth: () => Promise<void>;
	logout: (options?: { redirectTo?: string | null }) => Promise<void>;
};
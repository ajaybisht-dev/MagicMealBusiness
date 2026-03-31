import { APIClient } from "../api_helper";
import * as url from "../url_helper";
import { ApiResponse } from "../../src/types/Api";

const api = new APIClient();

export interface RegisterSpData {
  fullName: string;
  emirateIdNumber: string;
  serviceProviderEmail: string;
  serviceProviderPhone: string;
  serviceProviderPwd: string;
  isAggredTnC: boolean;
  isAggredPromotion: boolean;
}

export const spRegistrationStep1 = (data: RegisterSpData) =>
  api.post<ApiResponse>(url.spRegistrationStep1Api, data);

export const spVerifyRegistration = (data: any) =>
  api.post<ApiResponse>(url.spVerifyApi, data);

export const spRegistrationStep2 = (data: any) =>
  api.post<ApiResponse>(url.spRegistrationStep2Api, data);

export const spRegistrationStep3 = (data: any) =>
  api.post<ApiResponse>(url.spRegistrationStep3Api, data);

export const spRegistrationStep4 = (data: any) =>
  api.post<ApiResponse>(url.spRegistrationStep4Api, data);

export const spRegistrationStep5 = (data: any) =>
  api.post<ApiResponse>(url.spAddBankStep5Api, data);

export const confirmEmailOtp = (data: any) =>
  api.post<ApiResponse>(url.confirmEmailOtpApi, data);

export const resendOtp = (data: any) =>
  api.post<ApiResponse>(url.resendOtpApi, data);

export const resendOtpForgotPassword = (data: any) =>
  api.post<ApiResponse>(url.resendOtpForgotPasswordApi, data);

export const userLocation = (data: any) =>
  api.post<ApiResponse>(url.insertUpdateUserLocationApi, data);

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  refreshTokenExpiryTime?: string;
  userID: string;
  fullName: string;
  userEmail: string;
  userRole: string;
  isSystemPassword: boolean;
  ipAddress?: string;
  image_url?: string;
  tenant?: string;
  serviceProviderStatus?: any
}

export const getUserLoginToken = (data: LoginPayload) =>
  api.post<LoginResponse>(url.userLoginApi, data);

/**
 * PASSWORD MANAGEMENT
 */
export const userForgotPassword = (data: { email: string }) =>
  api.post<ApiResponse>(url.userForgotPasswordApi, data);

export const userResetPassword = (data: any) =>
  api.post<ApiResponse>(url.resetPasswordApi, data);


import api from "./axios";

import type {
  LoginRequest,
  LoginResponse,
  User
} from "../types/auth";

import type {
  ApiResponse
} from "../types/api";

export async function loginApi(
  credentials: LoginRequest
): Promise<LoginResponse> {
  const response =
    await api.post<ApiResponse<LoginResponse>>(
      "/auth/login",
      credentials
    );

  return response.data.data;
}

export async function getMeApi(): Promise<User> {
  const response =
    await api.get<ApiResponse<User>>(
      "/auth/me"
    );

  return response.data.data;
}

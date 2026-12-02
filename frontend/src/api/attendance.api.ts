
import api from "./axios";

import type {
  ApiResponse,
  PaginatedResponse
} from "../types/api";

import type {
  AttendanceSession,
  AttendanceResult,
  SessionFilters,
  CreateSessionData,
  QRData,
  CheckInData,
  CheckInResult,
  AttendanceHistoryItem,
  HistoryFilters
} from "../types/attendance";

const BASE_URL = "/attendance";

// Lấy danh sách buổi điểm danh
export async function getSessions(
  params: SessionFilters = {}
) {
  const response = await api.get<
    ApiResponse<PaginatedResponse<AttendanceSession>>
  >(`${BASE_URL}/sessions`, { params });

  return response.data.data;
}

// Tạo buổi điểm danh
export async function createSession(
  data: CreateSessionData
) {
  const response = await api.post<
    ApiResponse<AttendanceSession>
  >(`${BASE_URL}/sessions`, data);

  return response.data.data;
}

// Lấy chi tiết buổi điểm danh
export async function getSessionById(id: number) {
  const response = await api.get<
    ApiResponse<AttendanceSession>
  >(`${BASE_URL}/sessions/${id}`);

  return response.data.data;
}

// Đóng buổi điểm danh
export async function closeSession(id: number) {
  const response = await api.patch<
    ApiResponse<AttendanceSession>
  >(`${BASE_URL}/sessions/${id}/close`);

  return response.data.data;
}

// Lấy kết quả điểm danh
export async function getSessionRecords(id: number) {
  const response = await api.get<
    ApiResponse<AttendanceResult>
  >(`${BASE_URL}/sessions/${id}/records`);

  return response.data.data;
}

// Tạo mã QR
export async function generateSessionQR(id: number) {
  const response = await api.post<
    ApiResponse<QRData>
  >(`${BASE_URL}/sessions/${id}/qr`);

  return response.data.data;
}

// Sinh viên điểm danh bằng mã QR
export async function checkIn(data: CheckInData) {
  const response = await api.post<
    ApiResponse<CheckInResult>
  >(`${BASE_URL}/check-in`, data);

  return response.data.data;
}

// Lấy lịch sử điểm danh của sinh viên
export async function getAttendanceHistory(
  params: HistoryFilters = {}
) {
  const response = await api.get<
    ApiResponse<PaginatedResponse<AttendanceHistoryItem>>
  >(`${BASE_URL}/history`, { params });

  return response.data.data;
}

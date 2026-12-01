
import api from "./axios";

import type {
  ApiResponse,
  PaginatedResponse
} from "../types/api";

import type {
  UserItem,
  UserFilters
} from "../types/user";

export async function getUsers(
  params: UserFilters = {}
) {
  const response = await api.get<
    ApiResponse<PaginatedResponse<UserItem>>
  >("/users", { params });

  return response.data.data;
}

export async function getLecturers() {
  const response = await api.get<
    ApiResponse<
      UserItem[] | PaginatedResponse<UserItem>
    >
  >("/users/lecturers");

  const data = response.data.data;

  return Array.isArray(data)
    ? data
    : data.items;
}

export async function getStudents() {
  const response = await api.get<
    ApiResponse<
      UserItem[] | PaginatedResponse<UserItem>
    >
  >("/users/students");

  const data = response.data.data;

  return Array.isArray(data)
    ? data
    : data.items;
}

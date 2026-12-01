
import api from "./axios";

import type {
  ApiResponse,
  PaginatedResponse
} from "../types/api";

import type {
  Classroom,
  ClassFilters,
  ClassFormData,
  Enrollment
} from "../types/class";

export async function getClasses(
  params: ClassFilters = {}
) {
  const response = await api.get<
    ApiResponse<PaginatedResponse<Classroom>>
  >("/classes", { params });

  return response.data.data;
}

export async function getClassById(id: number) {
  const response = await api.get<
    ApiResponse<Classroom>
  >(`/classes/${id}`);

  return response.data.data;
}

export async function createClass(
  data: ClassFormData
) {
  const response = await api.post<
    ApiResponse<Classroom>
  >("/classes", data);

  return response.data.data;
}

export async function updateClass(
  id: number,
  data: ClassFormData
) {
  const response = await api.patch<
    ApiResponse<Classroom>
  >(`/classes/${id}`, data);

  return response.data.data;
}

export async function getClassStudents(
  classId: number
) {
  const response = await api.get<
    ApiResponse<
      Enrollment[] | PaginatedResponse<Enrollment>
    >
  >(`/classes/${classId}/students`);

  const data = response.data.data;

  return Array.isArray(data)
    ? data
    : data.items;
}

export async function addStudentToClass(
  classId: number,
  studentId: number
) {
  const response = await api.post(
    `/classes/${classId}/students`,
    { studentId }
  );

  return response.data.data;
}

export async function removeStudentFromClass(
  classId: number,
  studentId: number
) {
  const response = await api.delete(
    `/classes/${classId}/students/${studentId}`
  );

  return response.data.data;
}

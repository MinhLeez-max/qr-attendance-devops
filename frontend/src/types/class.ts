
import type { User } from "./auth";

export interface Classroom {
  id: number;
  classCode: string;
  className: string;
  lecturerId: number;
  lecturer?: User;
  createdAt?: string;
  updatedAt?: string;

  _count?: {
    enrollments?: number;
    sessions?: number;
  };
}

export interface ClassFilters {
  page?: number;
  limit?: number;
  search?: string;
}

export interface ClassFormData {
  classCode: string;
  className: string;
  lecturerId: number;
}

export interface Enrollment {
  id: number;
  studentId: number;
  classId: number;
  enrolledAt: string;
  student: User;
}

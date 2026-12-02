
import type { Classroom } from "./class";
import type { User } from "./auth";

export type SessionStatus = "OPEN" | "CLOSED";

export interface AttendanceSession {
  id: number;
  classId: number;
  title: string;
  startTime: string;
  endTime: string | null;
  status: SessionStatus;
  createdAt: string;

  class?: Classroom;

  _count?: {
    records?: number;
  };
}

export interface SessionFilters {
  page?: number;
  limit?: number;
  classId?: number;
  status?: SessionStatus;
}

export interface CreateSessionData {
  classId: number;
  title: string;
}

export interface QRData {
  token: string;
  qrImage: string;
  sessionId: number;
  classId: number;
  expiresIn: number;
  expiresAt: string;
}

export interface AttendanceStatistics {
  totalStudents: number;
  present: number;
  absent: number;
  pending: number;
  attendanceRate: number;
}

export interface AttendanceRecordItem {
  student: User;
  status: "PRESENT" | "ABSENT" | "PENDING";
  checkedAt: string | null;
}

export interface AttendanceResult {
  sessionId: number;
  sessionStatus: SessionStatus;
  statistics: AttendanceStatistics;
  items: AttendanceRecordItem[];
}

export interface CheckInData {
  token: string;
}

export interface CheckInResult {
  id?: number;
  sessionId?: number;
  studentId?: number;
  checkedAt?: string;
  session?: AttendanceSession;
}

export interface AttendanceHistoryItem {
  id: number;
  sessionId: number;
  studentId: number;
  checkedAt: string;
  session: AttendanceSession;
}

export interface HistoryFilters {
  page?: number;
  limit?: number;
  classId?: number;
}

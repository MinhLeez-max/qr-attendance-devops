
import type { User } from "./auth";

export interface UserItem extends User {
  createdAt?: string;
  updatedAt?: string;
}

export interface UserFilters {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}

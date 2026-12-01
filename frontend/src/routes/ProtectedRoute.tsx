
import {
  Navigate,
  Outlet
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

import type { Role } from "../types/auth";

import LoadingScreen from "../components/LoadingScreen";

interface Props {
  roles?: Role[];
}

export default function ProtectedRoute({
  roles
}: Props) {
  const {
    user,
    isLoading,
    isAuthenticated
  } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate to="/login" replace />
    );
  }

  if (
    roles &&
    !roles.includes(user.role)
  ) {
    return (
      <Navigate to="/403" replace />
    );
  }

  return <Outlet />;
}

import {
  useEffect,
  useState
} from "react";

import type {
  ReactNode
} from "react";

import { useQueryClient } from "@tanstack/react-query";

import type {
  User,
  LoginRequest
} from "../types/auth";

import {
  loginApi,
  getMeApi
} from "../api/auth.api";

import {
  AuthContext
} from "./AuthContext";

export function AuthProvider({
  children
}: {
  children: ReactNode;
}) {
  const queryClient = useQueryClient();

  const [user, setUser] =
    useState<User | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      const token = localStorage.getItem(
        "accessToken"
      );

      if (!token) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const currentUser = await getMeApi();

        if (active) {
          setUser(currentUser);
        }

      } catch {
        if (active) {
          localStorage.removeItem("accessToken");

          queryClient.clear();

          setUser(null);
        }

      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    function handleUnauthorized() {
      localStorage.removeItem("accessToken");

      queryClient.clear();

      setUser(null);
    }

    window.addEventListener(
      "auth:unauthorized",
      handleUnauthorized
    );

    initializeAuth();

    return () => {
      active = false;

      window.removeEventListener(
        "auth:unauthorized",
        handleUnauthorized
      );
    };
  }, [queryClient]);

  async function login(
    credentials: LoginRequest
  ) {
    const result = await loginApi(credentials);

    if (!result.accessToken || !result.user) {
      throw new Error(
        "Invalid authentication response"
      );
    }

    // Xóa cache của phiên đăng nhập trước
    queryClient.clear();

    localStorage.setItem(
      "accessToken",
      result.accessToken
    );

    setUser(result.user);

    return result.user;
  }

  function logout() {
    localStorage.removeItem("accessToken");

    // Xóa toàn bộ Query Cache và Mutation Cache
    queryClient.clear();

    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
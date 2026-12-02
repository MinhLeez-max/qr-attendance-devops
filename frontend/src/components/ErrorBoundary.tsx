
import { Component } from "react";

import type {
  ReactNode,
  ErrorInfo
} from "react";

import {
  AlertTriangle,
  RefreshCw
} from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary
  extends Component<Props, State> {

  state: State = {
    hasError: false
  };

  static getDerivedStateFromError(): State {
    return {
      hasError: true
    };
  }

  componentDidCatch(
    error: Error,
    errorInfo: ErrorInfo
  ) {
    if (import.meta.env.DEV) {
      console.error(
        "React rendering error:",
        error,
        errorInfo
      );
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">

          <div className="w-full max-w-md rounded-2xl border bg-white p-8 text-center">

            <AlertTriangle
              size={64}
              className="mx-auto text-orange-500"
            />

            <h1 className="mt-5 text-2xl font-bold">
              Đã xảy ra lỗi
            </h1>

            <p className="mt-3 text-slate-500">
              Ứng dụng gặp sự cố.
              Vui lòng tải lại trang.
            </p>

            <button
              onClick={() =>
                window.location.reload()
              }
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-white"
            >
              <RefreshCw size={20} />

              Tải lại trang
            </button>

          </div>

        </div>
      );
    }

    return this.props.children;
  }
}


import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import {
  Search,
  Users,
  RefreshCw
} from "lucide-react";

import { getUsers } from "../../api/user.api";

import RoleBadge from "../../components/RoleBadge";
import Pagination from "../../components/Pagination";
import DataState from "../../components/DataState";

import { getErrorMessage } from "../../utils/error";

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const query = useQuery({
    queryKey: ["users", page, search, role],

    queryFn: () =>
      getUsers({
        page,
        limit: 10,
        search: search || undefined,
        role: role || undefined
      })
  });

  const users = query.data?.items ?? [];

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold">
            Quản lý tài khoản
          </h1>

          <p className="text-slate-500 mt-1">
            Danh sách người dùng trong hệ thống
          </p>
        </div>

        <button
          onClick={() => query.refetch()}
          className="flex items-center gap-2 px-4 py-2 border rounded-lg bg-white"
        >
          <RefreshCw size={18} />
          Làm mới
        </button>

      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">

        <div className="flex items-center gap-4">

          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <Users size={26} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Số tài khoản phù hợp bộ lọc
            </p>

            <p className="text-3xl font-bold">
              {query.data?.pagination.total ?? "—"}
            </p>
          </div>

        </div>

      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">

        <div className="flex flex-col sm:flex-row gap-3 p-4">

          <div className="relative flex-1">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              placeholder="Tìm theo tên hoặc email..."
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="w-full border rounded-lg py-2.5 pl-10 pr-3"
            />

          </div>

          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
            className="border rounded-lg px-4 py-2.5"
          >
            <option value="">Tất cả vai trò</option>
            <option value="ADMIN">Quản trị viên</option>
            <option value="LECTURER">Giảng viên</option>
            <option value="STUDENT">Sinh viên</option>
          </select>

        </div>

        {query.isPending ? (
          <DataState type="loading" />

        ) : query.isError ? (
          <DataState
            type="error"
            message={getErrorMessage(query.error)}
            onRetry={() => query.refetch()}
          />

        ) : users.length === 0 ? (
          <DataState type="empty" />

        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-slate-50 text-slate-600">

                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Họ tên</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Mã SV</th>
                  <th className="p-4">Vai trò</th>
                </tr>

              </thead>

              <tbody>

                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >

                    <td className="p-4">
                      {user.id}
                    </td>

                    <td className="p-4 font-medium">
                      {user.fullName}
                    </td>

                    <td className="p-4">
                      {user.email}
                    </td>

                    <td className="p-4">
                      {user.studentCode || "—"}
                    </td>

                    <td className="p-4">
                      <RoleBadge role={user.role} />
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

        {query.data && (
          <Pagination
            pagination={query.data.pagination}
            onPageChange={setPage}
          />
        )}

      </div>

    </div>
  );
}

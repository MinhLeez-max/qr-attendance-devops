
import type { Role } from "../types/auth";

const styles: Record<Role, string> = {
  ADMIN: "bg-purple-100 text-purple-700",
  LECTURER: "bg-blue-100 text-blue-700",
  STUDENT: "bg-green-100 text-green-700"
};

const labels: Record<Role, string> = {
  ADMIN: "Quản trị viên",
  LECTURER: "Giảng viên",
  STUDENT: "Sinh viên"
};

export default function RoleBadge({
  role
}: {
  role: Role;
}) {
  return (
    <span
      className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${styles[role]}`}
    >
      {labels[role]}
    </span>
  );
}

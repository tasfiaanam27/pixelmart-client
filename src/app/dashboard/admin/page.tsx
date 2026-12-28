import ProtectedRoute from "@/components/auth/ProtectedRoute";
import RoleDashboard from "@/components/dashboard/RoleDashboard";

export default function AdminDashboard() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <RoleDashboard role="admin" />
    </ProtectedRoute>
  );
}
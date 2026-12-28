import ProtectedRoute from "@/components/auth/ProtectedRoute";
import RoleDashboard from "@/components/dashboard/RoleDashboard";

export default function SellerDashboard() {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <RoleDashboard role="seller" />
    </ProtectedRoute>
  );
}
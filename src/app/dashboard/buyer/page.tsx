import ProtectedRoute from "@/components/auth/ProtectedRoute";
import RoleDashboard from "@/components/dashboard/RoleDashboard";

export default function BuyerDashboard() {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <RoleDashboard role="buyer" />
    </ProtectedRoute>
  );
}
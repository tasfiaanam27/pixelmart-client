import DashboardShell from "@/components/dashboard/DashboardShell";

export default function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell role="seller">
      {children}
    </DashboardShell>
  );
}
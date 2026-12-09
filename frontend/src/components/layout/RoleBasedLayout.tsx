
import { useAuth } from "@/context/useAuth";
import DashboardLayout from "./DashboardLayout";
import AdminDashboard from "@/pages/admindashboard/AdminDashboardLayout";

export default function RoleBasedLayout() {
  const { user } = useAuth();

  if (user?.role.name === "USER") {
    return <DashboardLayout />;
  }

  if (
    user?.role.name === "ADMIN" ||
    user?.role.name === "MODERATOR"
  ) {
    return <AdminDashboard />;
  }

  return null;
}

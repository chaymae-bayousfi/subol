import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/landing/LandingPage";
import RegisterPage from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import DashboardPage from "./pages/dashboard/DashboardPage"
import ChatPage from "./pages/chat/ChatPage";
import ExplorePage from "./pages/explore/ExplorePage";
//import ProtectedRoute from "./pages/auth/ProtectedRoute";
import FirstAidsPage from "./pages/safety/FirstAidsPage";
import ReportsPage from "./pages/reportPage/ReportsPage";
import UsermanagentPage from "./pages/usermanagementPage/UserManagementpage";
import AdminDashboard from "./pages/admindashboard/AdminDashboardLayout";
import AdminDashboardPage from "./pages/admindashboard/DashboardPage/AdminDashboardPage";
import DashboardLayout from "./components/layout/DashboardLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/chat" element={<ChatPage />} />
        
        {/* <Route element={<ProtectedRoute />}> */}
          <Route element={<DashboardLayout />} >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            {/* <Route path="/chat" element={<ChatPage />} /> */}
            <Route path="/safety" element={<FirstAidsPage />} />
          </Route>
        {/* </Route> */}
          <Route element={<AdminDashboard />} >
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/explore" element={<ExplorePage />} />
            <Route path="/admin/safety" element={<FirstAidsPage />} />
            <Route path="/admin/User-Management" element={<UsermanagentPage />} />
            {/* <Route path="/admin/chat" element={<ChatPage />} /> */}
            <Route path="/admin/reports" element={<ReportsPage />} />
          </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

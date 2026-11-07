import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/landing/LandingPage";
import RegisterPage from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import DashboardPage from "./pages/dashboard/DashboardPage"
import ChatPage from "./pages/chat/ChatPage";
// import ProtectedRoute from "./pages/auth/ProtectedRoute";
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
          </Route>
        {/* </Route> */}

      </Routes>
    </BrowserRouter>
  );
}

export default App;

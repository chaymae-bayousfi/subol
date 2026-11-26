import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/landing/LandingPage";
import RegisterPage from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import DashboardPage from "./pages/dashboard/DashboardPage"
import ChatPage from "./pages/chat/ChatPage";
import ExplorePage from "./pages/explore/ExplorePage";
//import ProtectedRoute from "./pages/auth/ProtectedRoute";
import FirstAidsPage from "./pages/safety/FirstAidsPage";
import DashboardLayout from "./components/layout/DashboardLayout";
import Destinationpage from "./pages/destination-card/DestinationPage";
import ActivitiesPage from "./pages/activities-card/ActivitiesPage";
//import DestinationDetailsPage from "./pages/destinations-details/DestinationDestailsPae";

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
            <Route path="/destinations" element={<Destinationpage />} />
            {/*<Route path="/destinations/:id" element={<DestinationDetailsPage />} />*/}
            <Route path="/activities" element={<ActivitiesPage />} />
            <Route path="/safety" element={<FirstAidsPage />} />
          </Route>
        {/* </Route> */}

      </Routes>
    </BrowserRouter>
  );
}

export default App;
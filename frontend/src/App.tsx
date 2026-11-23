import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/landing/LandingPage";
import RegisterPage from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import DashboardPage from "./pages/dashboard/DashboardPage"
import ChatPage from "./pages/chat/ChatPage";
import ExplorePage from "./pages/explore/ExplorePage";
import ProtectedRoute from "./pages/auth/ProtectedRoute";
import FirstAidsPage from "./pages/safety/FirstAidsPage";
import DashboardLayout from "./components/layout/DashboardLayout";
import CreateTripPage from "./pages/trip/pages/CreateTripPage";
import TripPage from "./pages/trip/pages/TripPage"
import TripDetailsPage from "./pages/trip/pages/TripDetailsPage";
import TripPostsPage from "./pages/trip/pages/TripPostsPage";

import ProfilePage from "./pages/profile/ProfilePage";
import UserProfilePage from "./pages/profile/UserProfilePage";
import SettingsPage from "./pages/settings/SettingsPage";
import FeedPage from "./pages/posts/feed/FeedPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/chat" element={<ChatPage />} />


        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />} >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/safety" element={<FirstAidsPage />} />
            <Route path="/trips/create" element= {<CreateTripPage />} />
            <Route path="/trips" element={< TripPage />} />
            <Route path="/trips/:id" element={<TripDetailsPage />} />
            <Route path="/trips/:id/posts" element={<TripPostsPage/>} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/users/:userId" element={<UserProfilePage />} />
            <Route path="/feed" element={<FeedPage />} />
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;

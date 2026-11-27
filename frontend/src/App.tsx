import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ui/ScrollToTop";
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
import TripDetailsLayout from "./pages/trip/pages/TripDetailsLayout";
import TripPostsPage from "./pages/trip/pages/TripPostsPage";
import OverviewTrip from "./pages/trip/pages/OverviewTrip";
import PostsTrip from "./pages/trip/pages/TripPostsPage";
import ItineraryTrip from "./pages/trip/pages/ItineraryTrip";
import ParticipantsTrips from "./pages/trip/pages/TripParticipants";
import EditTripPage from "./pages/trip/pages/EditTrip";

import ProfilePage from "./pages/profile/ProfilePage";
import UserProfilePage from "./pages/profile/UserProfilePage";
import SettingsPage from "./pages/settings/SettingsPage";
import FeedPage from "./pages/posts/feed/FeedPage";
import FriendsPage from "./pages/friends/FriendsPage";

function App() {
  return (
    <BrowserRouter>
    <ScrollToTop />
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

            <Route path="/trips/:id/posts" element={<TripPostsPage/>} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/users/:userId" element={<UserProfilePage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/friends" element={<FriendsPage />} />


              <Route path="/trips/:id" element={<TripDetailsLayout />} >
                <Route index element={<OverviewTrip />} />
                /<Route path="itinerary" element={<ItineraryTrip />} />
                <Route path="participants" element={<ParticipantsTrips />} />
                <Route path="posts" element={<PostsTrip />} />
                <Route path="/trips/:id/edit" element={<EditTripPage />} />
                {/* <Route path="CheckList" element={<Checklist />} /> */}
              </Route>

          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;

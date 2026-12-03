import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ui/ScrollToTop";
import LandingPage from "./pages/landing/LandingPage";
import RegisterPage from "./pages/auth/RegisterPage";
import LoginPage from "./pages/auth/LoginPage";
import DashboardPage from "./pages/dashboard/DashboardPage"

import ExplorePage from "./pages/explore/ExplorePage";
import ProtectedRoute from "./pages/auth/ProtectedRoute";
import FirstAidsPage from "./pages/safety/FirstAidsPage";
import UsermanagentPage from "./pages/usermanagementPage/UserManagementpage";
import AdminDashboard from "./pages/admindashboard/AdminDashboardLayout";
import AdminDashboardPage from "./pages/admindashboard/DashboardPage/AdminDashboardPage";
import DashboardLayout from "./components/layout/DashboardLayout";
import CreateTripPage from "./pages/trip/pages/CreateTripPage";
import TripPage from "./pages/trip/pages/TripPage"
import TripDetailsLayout from "./pages/trip/pages/TripDetailsLayout";
import OverviewTrip from "./pages/trip/pages/OverviewTrip";
import PostsTrip from "./pages/trip/pages/TripPostsPage";
import ItineraryTrip from "./pages/trip/pages/ItineraryTrip";
import ParticipantsTrips from "./pages/trip/pages/TripParticipants";
import EditTripPage from "./pages/trip/pages/EditTrip";

import ProfilePage from "./pages/profile/ProfilePage";
import UserProfilePage from "./pages/profile/UserProfilePage";
import SettingsPage from "./pages/settings/SettingsPage";
import Destinationpage from "./pages/destination-card/DestinationPage";
import ActivitiesPage from "./pages/activities-card/ActivitiesPage";
import DestinationDetailsPage from "./pages/destinations-details/DestinationDestailsPae";
//import DestinationDetailsPage from "./pages/destinations-details/DestinationDestailsPae";
import FriendsPage from "./pages/friends/FriendsPage";
import NotifPage from "./pages/notifications/notificationsPage";
import FeedPage from "./pages/posts/feed/FeedPage";
import ChatPage from "./pages/chat/ChatPage";

function App() {
  return (
    <BrowserRouter>
    <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />


        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />} >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/destinations" element={<Destinationpage />} />
            <Route path="/destinations/:id" element={<DestinationDetailsPage />} />
            <Route path="/activities" element={<ActivitiesPage />} />
            <Route path="/safety" element={<FirstAidsPage />} />
            <Route path="/trips/create" element= {<CreateTripPage />} />
            <Route path="/trips" element={< TripPage />} />
            <Route path="/chat" element={<ChatPage />} />

            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/users/:userId" element={<UserProfilePage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/notifications" element={<NotifPage />} />


              <Route path="/trips/:id" element={<TripDetailsLayout />} >
                <Route index element={<OverviewTrip />} />
                <Route path="itinerary" element={<ItineraryTrip />} />
                <Route path="participants" element={<ParticipantsTrips />} />
                <Route path="posts" element={<PostsTrip />} />
                <Route path="edit" element={<EditTripPage />} />
                {/* <Route path="CheckList" element={<Checklist />} /> */}
                {/* <Route path="chat" element={<GroupChat /> */}
              </Route>

          </Route>

          <Route element={<AdminDashboard />} >
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/User-Management" element={<UsermanagentPage />} />
            <Route path="/admin/safety" element={<FirstAidsPage />} />
            <Route path="/admin/trips/create" element= {<CreateTripPage />} />
            <Route path="/admin/trips" element={< TripPage />} />
            <Route path="/admin/destinations/:id" element={<DestinationDetailsPage />} />
            <Route path="/admin/activity" element={<ActivitiesPage />} />
            <Route path="/admin/profile" element={<ProfilePage />} />
            <Route path="/admin/chat" element={<ChatPage />} />
            <Route path="/admin/settings" element={<SettingsPage />} />
            <Route path="/admin/users/:userId" element={<UserProfilePage />} />
            <Route path="/admin/feed" element={<FeedPage />} />
            <Route path="/admin/friends" element={<FriendsPage />} />
            <Route path="/admin/notifications" element={<NotifPage />} />
            <Route path="/admin/destinations/" element={<Destinationpage />}/>
            
            <Route path="/admin/trips/:id" element={<TripDetailsLayout />} >
              <Route index element={<OverviewTrip />} />
              <Route path="itinerary" element={<ItineraryTrip />} />
              {/* <Route path="participants" element={<ParticipantsTrip />} /> */}
              <Route path="posts" element={<PostsTrip />} />
              {/* <Route path="CheckList" element={<Checklist />} /> */}
          </Route>
          </Route>
          </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

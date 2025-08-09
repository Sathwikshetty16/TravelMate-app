import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/LoginPage';
import Signup from './components/SignupPage';
import Landing from './components/LandingPage';
import { AuthProvider } from "./components/context/AuthContext"
import OAuth2Callback from './components/OAuth2Callback';
import ProfilePage from './components/ProfilePage';
import JourneyLog from './components/JourneyLog';
import ViewJourneyPage from './components/journey/ViewJourney';
import SharedJourneyPage from './components/journey/SharedJourneyPage';
import PublicProfilePage from './components/PublicProfilePage';
import Settings from './components/profile/Settings';
import { DashboardLayout } from './components/Dashboard';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPasswordPage from './components/ResetPasswordPage';
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path='/' element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/oauth/callback" element={<OAuth2Callback />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Navigate to="journey-log" replace />} />
            <Route path="journey-log" element={<JourneyLog />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="/journeys/:journeyId" element={<ViewJourneyPage />} />
          <Route path="/shared/:shareToken" element={<SharedJourneyPage />} />
          <Route path="/travelmate.in/:username" element={<PublicProfilePage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
          <Route path="/reset-password" element={<ResetPasswordPage/>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { Layout } from "./components/layout/layout/Layout";
import { LoginPage } from "./features/authorization/LoginPage";
import { RegisterPage } from "./features/authorization/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { HomePage } from "./pages/HomePage";
import { SkillsPage } from "./pages/SkillsPage";

// Global style imports ensuring all pages have full styles loaded
import "./features/authorization/Auth.css";
import "./index.css";
import "./pages/Dashboard.css";
import "./pages/Skills.css";

import { EmailVerificationSuccessPage } from "./features/authorization/EmailVerificationSuccessPage";
import { ForgotPasswordPage } from "./features/authorization/ForgotPasswordPage";
import { ResetPasswordOtpPage } from "./features/authorization/ResetPasswordOtpPage";
import { ResetPasswordPage } from "./features/authorization/ResetPasswordPage";
import { ResetPasswordSuccessPage } from "./features/authorization/ResetPasswordSuccessPage";
import { VerifyEmailPage } from "./features/authorization/VerifyEmailPage";
import { MatchesPage } from "./pages/MatchesPage";
import { MySkillsPage } from "./pages/MySkillsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SwapsPage } from "./pages/SwapsPage";
import { UserProfilePage } from "./pages/UserProfilePage";

// Global style imports ensuring all pages have full styles loaded
import "./features/authorization/Auth.css";
import "./features/authorization/VerifyEmail.css";
import "./index.css";
import "./pages/Dashboard.css";
import "./pages/Matches.css";
import "./pages/MySkills.css";
import "./pages/Profile.css";
import "./pages/Skills.css";
import "./pages/Swaps.css";
import "./pages/UserProfile.css";

export function App() {
  return (
    <Layout>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
      <Route path="/skills" element={<SkillsPage />} />
        
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/users" element={<UserProfilePage />} />
        <Route path="/users/:id" element={<UserProfilePage />} />

        {/* Password reset routes */}
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route
          path="/reset-password/verify"
          element={<ResetPasswordOtpPage />}
        />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/reset-password/success"
          element={<ResetPasswordSuccessPage />}
        />

        {/* Email verification routes */}
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route
          path="/verify-email/success"
          element={<EmailVerificationSuccessPage />}
        />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="/swaps" element={<SwapsPage />} />

          <Route path="/my-skills" element={<MySkillsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </Layout>
  );
}

export default App;

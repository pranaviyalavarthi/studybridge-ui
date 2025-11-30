import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { ChatDockProvider } from "./components/chat/ChatDock";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import StudentDashboard from "./pages/StudentDashboard";
import TutorDashboard from "./pages/TutorDashboard";
import FindTutor from "./pages/FindTutor";
import TutorProfile from "./pages/TutorProfile";
import BookingFlow from "./pages/BookingFlow";
import SessionRoom from "./pages/SessionRoom";
import StudyPlanner from "./pages/StudyPlanner";
import StudyPlanDetail from "./pages/StudyPlanDetail";
import History from "./pages/History";
import Notifications from "./pages/Notifications";
import MySessions from "./pages/MySessions";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import Home from "./pages/Home";
import Schedule from "./pages/Schedule";
import Students from "./pages/Students";
import Reviews from "./pages/Reviews";
import Availability from "./pages/Availability";
import FindTutorMarketing from "./pages/FindTutorMarketing";
import Analytics from "./pages/Analytics";
import { apiFetch } from "./lib/api";
const queryClient = new QueryClient();

const ProtectedRoute = ({ role, children }) => {
  const { data: me, isLoading, isError } = useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch("/auth/me"),
    retry: false,
  });

  if (isLoading) return null;

  if (isError || !me) {
    return <Navigate to="/login" replace />;
  }

  if (role && me.role !== role) {
    const target = me.role === "tutor" ? "/tutor" : "/student";
    return <Navigate to={target} replace />;
  }

  return children;
};
const App = () => <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter basename={import.meta.env.DEV ? "/" : "/phase_2"}>
        <Routes>
          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Public Home */}
          <Route path="/" element={<Home />} />
          <Route path="/find-tutor" element={<FindTutorMarketing />} />

          {/* Student Area */}
          <Route
            path="/student"
            element={
              <ProtectedRoute role="student">
                <ChatDockProvider>
                  <AppLayout role="student" />
                </ChatDockProvider>
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="find-tutor" element={<FindTutor />} />
            <Route path="tutor/:id" element={<TutorProfile />} />
            <Route path="booking/:id" element={<BookingFlow />} />
            <Route path="session/:id" element={<SessionRoom />} />
            <Route path="planner" element={<StudyPlanner />} />
            <Route path="planner/:id" element={<StudyPlanDetail />} />
            <Route path="history" element={<History />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="sessions" element={<MySessions />} />
            <Route path="messages" element={<Messages />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Tutor Area */}
          <Route
            path="/tutor"
            element={
              <ProtectedRoute role="tutor">
                <ChatDockProvider>
                  <AppLayout role="tutor" />
                </ChatDockProvider>
              </ProtectedRoute>
            }
          >
            <Route index element={<TutorDashboard />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="students" element={<Students />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="availability" element={<Availability />} />
            <Route path="sessions" element={<MySessions />} />
            <Route path="messages" element={<Messages />} />
            <Route path="session/:id" element={<SessionRoom />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Legacy redirects for backward compatibility */}
          <Route path="/sessions" element={<Navigate to="/student/sessions" replace />} />
          <Route path="/planner" element={<Navigate to="/student/planner" replace />} />
          <Route path="/planner/:id" element={<Navigate to="/student/planner/:id" replace />} />
          <Route path="/history" element={<Navigate to="/student/history" replace />} />
          <Route path="/notifications" element={<Navigate to="/student/notifications" replace />} />
          <Route path="/profile" element={<Navigate to="/student/profile" replace />} />
          <Route path="/schedule" element={<Navigate to="/tutor/schedule" replace />} />
          <Route path="/students" element={<Navigate to="/tutor/students" replace />} />
          <Route path="/reviews" element={<Navigate to="/tutor/reviews" replace />} />
          <Route path="/availability" element={<Navigate to="/tutor/availability" replace />} />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>;
export default App;
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import { ToastProvider } from '@/hooks/useToast';
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { NewAssessmentPage } from '@/pages/NewAssessmentPage';
import { PredictionResultsPage } from '@/pages/PredictionResultsPage';
import { ExplainableAIPage } from '@/pages/ExplainableAIPage';
import { AssessmentHistoryPage } from '@/pages/AssessmentHistoryPage';
import { ProfileSettingsPage } from '@/pages/ProfileSettingsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
            </Route>

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Clinical SaaS Application Workspace */}
            <Route path="/app" element={<DashboardLayout />}>
              <Route index element={<Navigate to="/app/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="assessments/new" element={<NewAssessmentPage />} />
              <Route path="results" element={<PredictionResultsPage />} />
              <Route path="results/:id" element={<PredictionResultsPage />} />
              <Route path="explainability" element={<ExplainableAIPage />} />
              <Route path="history" element={<AssessmentHistoryPage />} />
              <Route path="settings" element={<ProfileSettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </HashRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;

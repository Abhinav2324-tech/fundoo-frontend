/*
 * Maps Fundoo URLs to account and workspace pages and applies the route
 * access rules.
 */
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { WorkspaceLayout } from '../components/WorkspaceLayout.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { LoginPage, RegisterPage, VerifyEmailPage } from '../pages/AuthPages.jsx';

import { ForgotPasswordPage, ResetPasswordPage } from '../pages/RecoveryPages.jsx';

import { NotesPage } from '../pages/NotesPage.jsx';

import { LabelPage } from '../pages/LabelPage.jsx';

import { ImportPage } from '../pages/ImportPage.jsx';

function RequireAuth() {
  // Keep the shared values together for the operations below.
  const { token, user, checkError } = useAuth();
  if (user) return <Outlet />;
  if (!token) return <Navigate to="/login" replace />;
  return (
    <main className="screen-message">
      {checkError ? <><p role="alert">{checkError}</p><button className="button button-secondary"
        onClick={() => window.location.reload()}>Try again</button></> : <p role="status">Opening your notes…</p>}
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<WorkspaceLayout />}>
          <Route index element={<NotesPage key="active" />} />
          <Route path="/reminders" element={<NotesPage key="reminders" status="REMINDERS" />} />
          <Route path="/archive" element={<NotesPage key="archive" status="ARCHIVED" />} />
          <Route path="/trash" element={<NotesPage key="trash" status="TRASHED" />} />
          <Route path="/labels/:labelId" element={<LabelPage />} />
          <Route path="/imports" element={<ImportPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

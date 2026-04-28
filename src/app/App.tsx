import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router';
import { PerplexityChat } from './components/PerplexityChat';
import { AdminDashboard } from './components/AdminDashboard';
import { supabase } from './utils/supabase/client';
import { Toaster } from 'sonner';
import { HomePage } from './components/HomePage';
import { WorkPage } from './components/WorkPage';
import { ContactPage } from './components/ContactPage';
import { SiteLayout } from './components/SiteLayout';


function LegacyHashRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    if (window.location.hash === '#admin') {
      navigate('/admin', { replace: true });
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  }, [navigate]);

  return null;
}

function AdminRoute() {
  const navigate = useNavigate();
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!cancelled && session?.access_token) {
          setAccessToken(session.access_token);
        }
      } catch (e) {
        console.error('Error checking auth session:', e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleBackToHome = () => navigate('/');

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setAccessToken(null);
    navigate('/');
  };

  return (
    <AdminDashboard
      accessToken={accessToken ?? ''}
      onSignOut={handleSignOut}
      onBackToHome={handleBackToHome}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" />
      <LegacyHashRedirect />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>
        <Route path="/chat" element={<PerplexityChat />} />
        <Route path="/admin" element={<AdminRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

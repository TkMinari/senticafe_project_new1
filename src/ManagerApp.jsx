import { useEffect, useState } from 'react';
import { ReviewsProvider } from './context/ReviewsContext.jsx';
import AdminLogin from './components/admin/AdminLogin.jsx';
import AdminDashboard from './components/admin/AdminDashboard.jsx';
import ReviewsStatus from './components/shared/ReviewsStatus.jsx';

export default function ManagerApp() {
  const [authenticated, setAuthenticated] = useState(null);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch('/api/auth/session');
        if (response.status === 401) {
          if (active) setAuthenticated(false);
          return;
        }

        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Could not verify manager sign-in.');
        }
        if (active) setAuthenticated(true);
      } catch (error) {
        if (active) {
          setSessionError(error.message || 'Could not verify manager sign-in.');
          setAuthenticated(false);
        }
      }
    }

    checkSession();
    return () => { active = false; };
  }, []);

  if (authenticated === null) {
    return <p role="status" className="p-6 text-center">Checking manager sign-in…</p>;
  }

  if (!authenticated) {
    return <AdminLogin initialError={sessionError} onSuccess={() => setAuthenticated(true)} />;
  }

  return (
    <ReviewsProvider manager>
      <ReviewsStatus />
      <AdminDashboard
        onLogout={async () => {
          const response = await fetch('/api/auth/logout', { method: 'POST' });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || 'Could not log out.');
          setAuthenticated(false);
        }}
      />
    </ReviewsProvider>
  );
}

import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginScreen } from './components/AdminLoginScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ViewerHomePage } from './components/ViewerHomePage';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ensureAuthorizedAdminProfile } from './firebase/contentService';
import { auth, testFirestoreConnection } from './firebase/firebaseClient';
import { AppView, Language } from './types/agriculture';

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'welcome';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1' || params.get('view') === 'viewer') {
    return 'viewer';
  }
  if (params.get('view') === 'admin-login') {
    return 'admin-login';
  }
  return 'welcome';
}

function AppContent() {
  const [language, setLanguage] = useState<Language>('gu');
  const [view, setView] = useState<AppView>(getInitialView);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [firestoreOnline, setFirestoreOnline] = useState<boolean | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    let active = true;
    testFirestoreConnection().then((res) => {
      if (active) setFirestoreOnline(res.online);
    });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAdminUser(null);
        setAuthChecked(true);
        return;
      }
      try {
        const isAdmin = await ensureAuthorizedAdminProfile(user);
        setAdminUser(isAdmin ? user : null);
      } catch {
        setAdminUser(null);
      } finally {
        setAuthChecked(true);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleToggleLanguage = () => {
    setLanguage((prev) => (prev === 'gu' ? 'en' : 'gu'));
  };

  const handleGoToAdmin = () => {
    if (authChecked && adminUser) {
      setView('admin-dashboard');
    } else {
      setView('admin-login');
    }
  };

  if (view === 'viewer') {
    return (
      <ViewerHomePage
        language={language}
        firestoreOnline={firestoreOnline}
        onToggleLanguage={handleToggleLanguage}
        onBackToWelcome={() => setView('welcome')}
        onGoToAdminLogin={handleGoToAdmin}
      />
    );
  }

  if (view === 'admin-dashboard' && adminUser) {
    return (
      <AdminDashboard
        user={adminUser}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        onOpenViewer={() => setView('viewer')}
        onLoggedOut={() => {
          setAdminUser(null);
          setView('welcome');
        }}
      />
    );
  }

  if (view === 'admin-login') {
    return (
      <AdminLoginScreen
        language={language}
        onToggleLanguage={handleToggleLanguage}
        onBackToWelcome={() => setView('welcome')}
        onOpenViewer={() => setView('viewer')}
        onLoginSuccess={(user) => {
          setAdminUser(user);
          setView('admin-dashboard');
        }}
      />
    );
  }

  return (
    <WelcomeScreen
      language={language}
      onToggleLanguage={handleToggleLanguage}
      onEnterViewer={() => setView('viewer')}
      onEnterAdminLogin={handleGoToAdmin}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

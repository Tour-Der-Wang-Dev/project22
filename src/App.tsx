import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SocialMediaProvider } from './contexts/SocialMediaContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Ideation from './pages/Ideation';
import Strategy from './pages/Strategy';
import Library from './pages/Library';
import Analytics from './pages/Analytics';
import Collaboration from './pages/Collaboration';
import SocialMedia from './pages/SocialMedia';
import AuthPages from './pages/AuthPages';
import AuthCallback from './pages/AuthCallback';
import OAuthSetup from './pages/OAuthSetup';
import SystemTests from './pages/SystemTests';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sage"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {isAuthenticated && <Navigation />}
      <main className="transition-all duration-300 ease-in-out">
        <Routes>
          {/* Authentication routes */}
          <Route path="/auth/signin" element={<AuthPages mode="signin" />} />
          <Route path="/auth/signup" element={<AuthPages mode="signup" />} />
          <Route path="/auth/reset" element={<AuthPages mode="reset" />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/oauth-setup" element={<OAuthSetup />} />
          <Route path="/system-tests" element={<SystemTests />} />

          {/* Protected routes */}
          {isAuthenticated ? (
            <>
              <Route path="/" element={<Dashboard />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/ideation" element={<Ideation />} />
              <Route path="/strategy" element={<Strategy />} />
              <Route path="/library" element={<Library />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/collaboration" element={<Collaboration />} />
              <Route path="/social" element={<SocialMedia />} />
            </>
          ) : (
            <Route path="*" element={<AuthPages mode="signin" />} />
          )}
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DndProvider backend={HTML5Backend}>
          <SocialMediaProvider>
            <Router>
              <AppContent />
            </Router>
          </SocialMediaProvider>
        </DndProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;

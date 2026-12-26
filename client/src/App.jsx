import React, { useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Common Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import JobBoard from './pages/JobBoard';
import Services from './pages/Services';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';
import Privacy from './pages/Privacy';
import { PAGES } from './data/pages';
import { scrollToTarget, useSmoothScroll } from './scroll';

const ADMIN_TITLES = {
  '/admin/login': 'Admin log in | Elogixa',
  '/admin/dashboard': 'Admin | Elogixa',
};


const AppLayout = () => {
  const { pathname, hash, key } = useLocation();
  const isAdminRoute = pathname === '/admin/login' || pathname.startsWith('/admin/dashboard');

  const lastPathname = useRef(null);

  useSmoothScroll(!isAdminRoute);

  // Every link click lands here: a new page starts in place, a link within the page glides there.
  useEffect(() => {
    const immediate = lastPathname.current !== pathname;
    lastPathname.current = pathname;
    const target = hash ? document.getElementById(hash.slice(1)) : 0;
    if (target !== null) scrollToTarget(target, { immediate });
  }, [pathname, hash, key]);

  useEffect(() => {
    const path = pathname.replace(/(.)\/$/, '$1');
    const page = PAGES[path];
    document.title = page?.title || ADMIN_TITLES[path] || 'Page not found | Elogixa';
    document.querySelector('meta[name="description"]')?.setAttribute('content', (page || PAGES['/']).description);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background text-primary">
      
        <Toaster position="top-right" toastOptions={{ style: { background: 'var(--surface)', color: 'var(--primary)', border: '1px solid var(--line)' } }} />
        {!isAdminRoute && <a href="#main" className="skip-link">Skip to content</a>}
        {!isAdminRoute && <Navbar />}

        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<JobBoard />} />
          <Route path="/services" element={<Services />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/admin/login" element={<Login />} />

          {/* Protected Route */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Unknown Routes */}
          <Route path="*" element={<NotFound />} />
        </Routes>

        {!isAdminRoute && <Footer />}
        {!isAdminRoute && <ScrollToTop />}
        {!isAdminRoute && <Chatbot />}
      </div>
  );
};

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
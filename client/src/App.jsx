import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Common Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import JobBoard from './pages/JobBoard';
import Services from './pages/Services';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

const PAGE_TITLES = {
  '/': 'Elogixa | Managed IT, infrastructure and repairs',
  '/services': 'Our services | Elogixa',
  '/jobs': 'Careers | Elogixa',
  '/admin/login': 'Admin log in | Elogixa',
  '/admin/dashboard': 'Admin | Elogixa',
};


const AppLayout = () => {
  const { pathname, hash, key } = useLocation();
  const isAdminRoute = pathname === '/admin/login' || pathname.startsWith('/admin/dashboard');

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, key]);

  useEffect(() => {
    document.title = PAGE_TITLES[pathname.replace(/(.)\/$/, '$1')] || 'Page not found | Elogixa';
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
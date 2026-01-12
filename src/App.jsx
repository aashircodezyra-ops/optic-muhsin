import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home } from './components/Home';
import { Predictions } from './components/Predictions';
import { MatchBulletin } from './components/MatchBulletin';
import { LiveScores } from './components/LiveScores';
import { VIPMembership } from './components/VIPMembership';
import { Community } from './components/Community';
import { News } from './components/News';
import { SportsNews } from './components/SportsNews';
import { AdminPanel } from './components/AdminPanel';
import { AdminLogin } from './components/AdminLogin';
import { Navigation } from './components/Navigation';
import { AuthModal } from './components/AuthModal';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { Footer } from './components/Footer';
import { InfoBanner } from './components/InfoBanner';
import { Profile } from './components/Profile';
import { Settings } from './components/Settings';
import { Notifications } from './components/Notifications';
import { APIDebugPanel } from './components/APIDebugPanel';
import {
  login as authLogin,
  register as authRegister,
  adminLogin,
  verifySession,
  clearAuth,
  saveAuth,
  getUser,
  getToken,
  isAdmin as checkIsAdmin,
  isVIP as checkIsVIP
} from './utils/auth';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isVIP, setIsVIP] = useState(false);
  const [language, setLanguage] = useState('en');
  const [isVerifying, setIsVerifying] = useState(true);

  // Handle page changes with scroll to top and URL update
  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Update URL without reload
    const url = page.includes('?') ? `/${page}` : `/${page}`;
    window.history.pushState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Initialize page from URL on mount and check admin status
  useEffect(() => {
    const path = window.location.pathname.slice(1) || 'home';
    const search = window.location.search;
    const fullPath = search ? `${path}${search}` : path;
    setCurrentPage(fullPath);

    // Check if user is admin from localStorage on mount
    const storedUser = getUser();
    const token = getToken();
    if (storedUser?.role === 'admin' && token) {
      setIsAdmin(true);
      setIsAuthenticated(true);
      console.log('Admin session restored from localStorage');
    }
  }, []);

  const handleLogin = async (email, password) => {
    try {
      // Check if this is admin email - if so, use admin login
      const ADMIN_EMAIL = 'sameer123@gmail.com'; // Match backend .env
      if (email === ADMIN_EMAIL) {
        // This is admin login - use admin endpoint
        const result = await adminLogin(email, password);
        saveAuth(result.token, result.user);
        setIsAuthenticated(true);
        setIsAdmin(true);
        setIsVIP(false);
        setShowAuthModal(false);
        handlePageChange('admin');
        return;
      }

      // Regular user login
      const result = await authLogin(email, password);

      // Save authentication (this stores the role and isVIP)
      saveAuth(result.token, result.user);

      // Update state - ensure role is checked correctly
      setIsAuthenticated(true);
      const userRole = result.user?.role || getUser()?.role;
      setIsAdmin(userRole === 'admin');
      setIsVIP(result.user?.isVIP || false);
      setShowAuthModal(false);

      // Redirect based on role
      if (userRole === 'admin') {
        handlePageChange('admin');
      } else {
        // Regular user - redirect to home
        handlePageChange('home');
      }
    } catch (error) {
      // Error is handled in AuthModal
      throw error;
    }
  };

  const handleSignup = async (name, email, password) => {
    try {
      const result = await authRegister(name, email, password);

      // Save authentication (this stores the role and isVIP)
      saveAuth(result.token, result.user);

      // Update state - ensure role is checked correctly
      setIsAuthenticated(true);
      const userRole = result.user?.role || getUser()?.role;
      setIsAdmin(userRole === 'admin');
      setIsVIP(result.user?.isVIP || false);
      setShowAuthModal(false);

      // Redirect based on role
      if (userRole === 'admin') {
        handlePageChange('admin');
      } else {
        // Regular user - redirect to home/dashboard
        handlePageChange('home');
      }
    } catch (error) {
      // Error is handled in AuthModal
      throw error;
    }
  };

  const handleAdminLogin = async (email, password) => {
    try {
      const result = await adminLogin(email, password);

      // Save admin authentication
      saveAuth(result.token, result.user);

      // Update state
      setIsAuthenticated(true);
      setIsAdmin(true);
      setIsVIP(false);

      // Redirect to admin dashboard
      handlePageChange('admin');
    } catch (error) {
      // Re-throw with better error message
      const errorMessage = error.message || 'Login failed. Please check your credentials and ensure the backend server is running.';
      throw new Error(errorMessage);
    }
  };

  const handleLogout = () => {
    // Clear authentication
    clearAuth();

    // Reset state
    setIsAuthenticated(false);
    setIsAdmin(false);
    setIsVIP(false);

    // Redirect based on current page
    const pagePath = currentPage.split('?')[0];
    if (pagePath === 'admin' || pagePath === 'admin/login') {
      handlePageChange('home');
    }
  };

  // Verify session on mount and when page changes
  useEffect(() => {
    const checkAuth = async () => {
      setIsVerifying(true);
      try {
        const result = await verifySession();
        if (result.authenticated && result.user) {
          setIsAuthenticated(true);
          // Check role from both result and localStorage as fallback
          const userRole = result.user?.role || getUser()?.role;
          setIsAdmin(userRole === 'admin');
          setIsVIP(result.user?.isVIP || false);
        } else {
          // Verification failed - check localStorage as fallback
          const storedUser = getUser();
          const token = getToken();
          if (storedUser && token) {
            // We have stored credentials, trust them temporarily
            setIsAuthenticated(true);
            setIsAdmin(storedUser.role === 'admin');
            setIsVIP(storedUser.isVIP || false);
            console.log('Using cached auth state (verification failed)');
          } else {
            setIsAuthenticated(false);
            setIsAdmin(false);
            setIsVIP(false);
          }
        }
      } catch (error) {
        console.error('Auth verification error:', error);
        // On error, fallback to localStorage
        const storedUser = getUser();
        const token = getToken();
        if (storedUser && token) {
          setIsAuthenticated(true);
          setIsAdmin(storedUser.role === 'admin');
          setIsVIP(storedUser.isVIP || false);
          console.log('Using cached auth state (verification error)');
        } else {
          setIsAuthenticated(false);
          setIsAdmin(false);
          setIsVIP(false);
        }
      } finally {
        setIsVerifying(false);
      }
    };

    checkAuth();
  }, []);

  // Protect routes based on authentication and role
  useEffect(() => {
    if (isVerifying) return; // Don't check routes while verifying

    const pagePath = currentPage.split('?')[0];
    const token = getToken();
    const storedUser = getUser();

    // Check if user is admin (from state or localStorage)
    const userIsAdmin = isAdmin || storedUser?.role === 'admin';

    // If admin status from localStorage but not in state, update state
    if (!isAdmin && storedUser?.role === 'admin' && token) {
      setIsAdmin(true);
      setIsAuthenticated(true);
    }

    // Admin login page - accessible to everyone (but will redirect if already admin)
    if (pagePath === 'admin/login') {
      if (userIsAdmin && token) {
        // Already logged in as admin, redirect to dashboard
        handlePageChange('admin');
      }
      return;
    }

    // All admin pages (dashboard, users, predictions, comments, settings, reports)
    const adminPages = ['admin', 'admin/dashboard', 'admin/users', 'admin/predictions', 'admin/comments', 'admin/settings', 'admin/reports'];
    if (adminPages.includes(pagePath)) {
      // If no token → redirect to /admin/login
      if (!token) {
        handlePageChange('admin/login');
        return;
      }

      // If token exists but role !== "admin" → redirect to /
      if (!userIsAdmin) {
        handlePageChange('home');
        return;
      }
    }

    // VIP pages - check if user has VIP access
    if (pagePath === 'vip' && !isVIP && isAuthenticated) {
      // User is logged in but not VIP - they can see the VIP page to upgrade
      // This is handled in VIPMembership component
    }
  }, [currentPage, isAdmin, isVIP, isAuthenticated, isVerifying]);

  const openAuthModal = (mode) => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const renderPage = () => {
    // Show ads only for authenticated regular users (not VIP, not admin)
    const showAds = isAuthenticated && !isVIP && !isAdmin;

    // Show loading state while verifying
    if (isVerifying) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-400">Loading...</p>
          </div>
        </div>
      );
    }

    // Parse current page and query params
    const pagePath = currentPage.split('?')[0];
    const params = new URLSearchParams(window.location.search);

    switch (pagePath) {
      case 'home':
        return <Home setCurrentPage={handlePageChange} showAds={showAds} />;
      case 'predictions':
        return <Predictions isAuthenticated={isAuthenticated} isVIP={isVIP} showAds={showAds} />;
      case 'bulletin': {
        return <MatchBulletin showAds={showAds} isAuthenticated={isAuthenticated} />;
      }
      case 'live': {
        const sportType = params.get('type') || 'football';
        return <LiveScores sportType={sportType} showAds={showAds} isAuthenticated={isAuthenticated} />;
      }
      case 'vip':
        return <VIPMembership isAuthenticated={isAuthenticated} isVIP={isVIP} openAuthModal={openAuthModal} />;
      case 'community':
        return <Community isAuthenticated={isAuthenticated} openAuthModal={openAuthModal} showAds={showAds} />;
      case 'news':
        return <News showAds={showAds} />;
      case 'sports-news':
        return <SportsNews showAds={showAds} />;
      case 'admin/login':
        // Admin login page - check if already logged in
        const loginStoredUser = getUser();
        const loginUserIsAdmin = isAdmin || loginStoredUser?.role === 'admin';
        if (loginUserIsAdmin) {
          // Already logged in, redirect to dashboard
          handlePageChange('admin');
          return null;
        }
        return <AdminLogin onLogin={handleAdminLogin} />;
      case 'admin':
        // Double check admin access - check both state and localStorage
        const storedUser = getUser();
        const userIsAdmin = isAdmin || storedUser?.role === 'admin';
        if (!userIsAdmin) {
          // Redirect to home if not admin
          handlePageChange('home');
          return null;
        }
        return <AdminPanel onLogout={handleLogout} />;
      case 'profile':
        if (!isAuthenticated) {
          openAuthModal('login');
          return <Home setCurrentPage={handlePageChange} showAds={showAds} />;
        }
        return <Profile onLogout={handleLogout} openAuthModal={openAuthModal} setCurrentPage={handlePageChange} />;
      case 'settings':
        if (!isAuthenticated) {
          openAuthModal('login');
          return <Home setCurrentPage={handlePageChange} showAds={showAds} />;
        }
        return <Settings />;
      case 'notifications':
        if (!isAuthenticated) {
          openAuthModal('login');
          return <Home setCurrentPage={handlePageChange} showAds={showAds} />;
        }
        return <Notifications openAuthModal={openAuthModal} />;
      default:
        return <Home setCurrentPage={handlePageChange} showAds={showAds} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {currentPage !== 'admin' && currentPage !== 'admin/login' && (
        <>
          <Navigation
            currentPage={currentPage}
            setCurrentPage={handlePageChange}
            isAuthenticated={isAuthenticated}
            isAdmin={isAdmin}
            isVIP={isVIP}
            onLogout={handleLogout}
            openAuthModal={openAuthModal}
            language={language}
            setLanguage={setLanguage}
          />

          <InfoBanner />
        </>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>

      {currentPage !== 'admin' && currentPage !== 'admin/login' && <Footer setCurrentPage={handlePageChange} language={language} />}

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        onLogin={handleLogin}
        onSignup={handleSignup}
        setMode={setAuthMode}
        language={language}
      />

      {/* API Debug Panel (Development Only) */}
      <APIDebugPanel />
    </div>
  );
}


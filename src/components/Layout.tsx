import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HomeIcon, 
  PlusIcon, 
  ClipboardDocumentListIcon, 
  DocumentTextIcon,
  WalletIcon, 
  UserIcon,
  Cog6ToothIcon,
  SunIcon,
  MoonIcon,
  BellIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { 
  HomeIcon as HomeIconSolid,
  PlusIcon as PlusIconSolid,
  ClipboardDocumentListIcon as ClipboardDocumentListIconSolid,
  DocumentTextIcon as DocumentTextIconSolid,
  WalletIcon as WalletIconSolid,
  UserIcon as UserIconSolid,
  BellIcon as BellIconSolid
} from '@heroicons/react/24/solid';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { logout } from '../store/slices/authSlice';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth >= 1024) {
        setSidebarOpen(false);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('[data-dropdown]')) {
        setUserMenuOpen(false);
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem('rentscout_user');
    navigate('/');
  };

  const navItems = [
    { 
      path: '/feed', 
      label: 'Feed', 
      icon: HomeIcon, 
      iconSolid: HomeIconSolid,
      public: true
    },
    { 
      path: '/my-requests', 
      label: 'My Requests', 
      icon: ClipboardDocumentListIcon, 
      iconSolid: ClipboardDocumentListIconSolid,
      public: false
    },
    { 
      path: '/submissions', 
      label: 'Submissions', 
      icon: DocumentTextIcon, 
      iconSolid: DocumentTextIconSolid,
      public: false
    },
    { 
      path: '/wallet', 
      label: 'Wallet', 
      icon: WalletIcon, 
      iconSolid: WalletIconSolid,
      public: false
    },
  ];

  // Filter nav items based on authentication
  const visibleNavItems = navItems.filter(item => item.public || user);

  // Navbar items (frequently used actions)
  const navbarItems = user ? [
    {
      path: '/post-request',
      label: 'Post Request',
      icon: PlusIconSolid,
      primary: true
    }
  ] : [
    {
      path: '/auth',
      label: 'Login',
      icon: UserIcon,
      primary: true
    }
  ];

  // User menu items
  const userMenuItems = [
    {
      path: '/profile',
      label: 'Profile',
      icon: UserIcon
    }
  ];

  if (user?.role === 'superAdmin' || user?.role === 'kycAdmin') {
    userMenuItems.push({
      path: '/admin',
      label: 'Admin Panel',
      icon: Cog6ToothIcon
    });
  }

  return (
    <div className="h-screen flex flex-col bg-secondary-50 dark:bg-secondary-900 transition-colors duration-200 overflow-hidden">
      {/* Top Navigation Bar - Fixed */}
      <header className="flex-shrink-0 h-16 bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700 shadow-sm">
        <div className="h-full px-4 sm:px-6 flex items-center justify-between">
          {/* Left side */}
          <div className="flex items-center space-x-4">
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
            >
              <Bars3Icon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
            </button>
            
            {/* Logo */}
            <Link to="/feed" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">R</span>
              </div>
              <span className="hidden sm:block text-xl font-bold text-primary-600">RentScout</span>
            </Link>
            
            {/* Search bar - hidden on mobile */}
            <div className="hidden md:flex items-center relative">
              <MagnifyingGlassIcon className="absolute left-3 h-4 w-4 text-secondary-400" />
              <input
                type="text"
                placeholder="Search properties..."
                className="pl-10 pr-4 py-2 w-64 lg:w-80 border border-secondary-200 dark:border-secondary-600 rounded-lg bg-secondary-50 dark:bg-secondary-700 text-secondary-900 dark:text-secondary-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Center - Main Actions */}
          <div className="hidden sm:flex items-center space-x-2">
            {navbarItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  item.primary
                    ? 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm'
                    : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700'
                }`}
              >
                <item.icon className="h-4 w-4 mr-2" />
                {item.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-2">
            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? (
                <SunIcon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
              ) : (
                <MoonIcon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
              )}
            </button>

            {/* Notifications */}
            <div className="relative" data-dropdown>
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors relative"
              >
                {location.pathname === '/notifications' ? (
                  <BellIconSolid className="h-5 w-5 text-primary-600" />
                ) : (
                  <BellIcon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
                )}
                <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full"></span>
              </button>
              
              {/* Notifications dropdown */}
              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-secondary-800 rounded-lg shadow-lg border border-secondary-200 dark:border-secondary-700 z-50"
                  >
                    <div className="p-4">
                      <h3 className="text-sm font-semibold text-secondary-900 dark:text-secondary-100 mb-3">Notifications</h3>
                      <div className="space-y-2">
                        <div className="p-3 rounded-lg bg-secondary-50 dark:bg-secondary-700 text-sm">
                          <p className="text-secondary-900 dark:text-secondary-100">New submission received</p>
                          <p className="text-secondary-500 dark:text-secondary-400 text-xs mt-1">2 minutes ago</p>
                        </div>
                        <div className="p-3 rounded-lg text-sm">
                          <p className="text-secondary-900 dark:text-secondary-100">Your request expired</p>
                          <p className="text-secondary-500 dark:text-secondary-400 text-xs mt-1">1 hour ago</p>
                        </div>
                      </div>
                      <button className="w-full mt-3 text-center text-sm text-primary-600 hover:text-primary-700 font-medium">
                        View all notifications
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User menu or Login button */}
            {user ? (
              <div className="relative" data-dropdown>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center space-x-2 p-1 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                >
                  <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                      {user.name}
                    </p>
                    <p className="text-xs text-secondary-500 dark:text-secondary-400">
                      {user.ownedCredits || 0} credits
                    </p>
                  </div>
                  <ChevronDownIcon className="hidden sm:block h-4 w-4 text-secondary-500 dark:text-secondary-400" />
                </button>
                
                {/* User dropdown */}
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-56 bg-white dark:bg-secondary-800 rounded-lg shadow-lg border border-secondary-200 dark:border-secondary-700 z-50"
                    >
                      <div className="p-2">
                        {userMenuItems.map((item) => (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center px-3 py-2 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
                          >
                            <item.icon className="h-4 w-4 mr-3" />
                            {item.label}
                          </Link>
                        ))}
                        <hr className="my-2 border-secondary-200 dark:border-secondary-600" />
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            handleLogout();
                          }}
                          className="flex items-center w-full px-3 py-2 text-sm text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded-lg transition-colors"
                        >
                          <ArrowRightOnRectangleIcon className="h-4 w-4 mr-3" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
              >
                <UserIcon className="h-4 w-4 mr-2" />
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar - Fixed for desktop, overlay for mobile */}
        <aside className={`${
          isMobile 
            ? `fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-secondary-800 border-r border-secondary-200 dark:border-secondary-700 transform transition-transform duration-300 ease-in-out ${
                sidebarOpen ? 'translate-x-0' : '-translate-x-full'
              }`
            : 'w-16 lg:w-56 bg-white dark:bg-secondary-800 border-r border-secondary-200 dark:border-secondary-700 flex-shrink-0'
        }`}>
          <div className="h-full flex flex-col pt-4">
            {/* Sidebar header for mobile */}
            {isMobile && (
              <div className="px-4 pb-4 border-b border-secondary-200 dark:border-secondary-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">Navigation</h2>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="p-1 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700"
                  >
                    <XMarkIcon className="h-5 w-5 text-secondary-500 dark:text-secondary-400" />
                  </button>
                </div>
              </div>
            )}
            
            {/* Navigation items */}
            <nav className="flex-1 px-3 space-y-1">
              {visibleNavItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = isActive ? item.iconSolid : item.icon;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => isMobile && setSidebarOpen(false)}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors group ${
                      isActive
                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                        : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700 hover:text-secondary-900 dark:hover:text-secondary-100'
                    }`}
                    title={!isMobile && !sidebarOpen ? item.label : undefined}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <span className={`ml-3 ${!isMobile && 'lg:block hidden'} ${isMobile ? 'block' : ''}`}>
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>
            
            {/* Mobile Action Button */}
            {isMobile && (
              <div className="p-3 border-t border-secondary-200 dark:border-secondary-700">
                {user ? (
                  <Link
                    to="/post-request"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center justify-center w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
                  >
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Post Request
                  </Link>
                ) : (
                  <Link
                    to="/auth"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center justify-center w-full px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
                  >
                    <UserIcon className="h-5 w-5 mr-2" />
                    Login
                  </Link>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        {isMobile && sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30" 
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content area */}
        <main className="flex-1 min-w-0 overflow-hidden">
          <div className="h-full overflow-y-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile floating action button */}
      {isMobile && (
        <Link
          to="/post-request"
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center z-30 transition-all duration-200"
        >
          <PlusIcon className="h-6 w-6" />
        </Link>
      )}
    </div>
  );
};

// Helper functions (these should be imported from utils)
const formatCredits = (credits: number): string => {
  return `${credits.toLocaleString()} credits`;
};

const getCredibilityLabel = (score: number): string => {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Very Good';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Average';
  if (score >= 40) return 'Below Average';
  return 'Poor';
};

export default Layout;
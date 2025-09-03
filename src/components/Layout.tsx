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
  XMarkIcon
} from '@heroicons/react/24/outline';
import { 
  HomeIcon as HomeIconSolid,
  PlusIcon as PlusIconSolid,
  ClipboardDocumentListIcon as ClipboardDocumentListIconSolid,
  DocumentTextIcon as DocumentTextIconSolid,
  WalletIcon as WalletIconSolid,
  UserIcon as UserIconSolid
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
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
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
      iconSolid: HomeIconSolid 
    },
    { 
      path: '/my-requests', 
      label: 'My Requests', 
      icon: ClipboardDocumentListIcon, 
      iconSolid: ClipboardDocumentListIconSolid 
    },
    { 
      path: '/submissions', 
      label: 'Submissions', 
      icon: DocumentTextIcon, 
      iconSolid: DocumentTextIconSolid 
    },
    { 
      path: '/wallet', 
      label: 'Wallet', 
      icon: WalletIcon, 
      iconSolid: WalletIconSolid 
    },
    { 
      path: '/profile', 
      label: 'Profile', 
      icon: UserIcon, 
      iconSolid: UserIconSolid 
    },
  ];

  if (user?.role === 'superAdmin' || user?.role === 'kycAdmin') {
    navItems.push({
      path: '/admin',
      label: 'Admin',
      icon: Cog6ToothIcon,
      iconSolid: Cog6ToothIcon
    });
  }

  const NavLink: React.FC<{ item: typeof navItems[0]; mobile?: boolean }> = ({ item, mobile = false }) => {
    const isActive = location.pathname === item.path;
    const Icon = isActive ? item.iconSolid : item.icon;

    return (
      <Link
        to={item.path}
        onClick={() => mobile && setSidebarOpen(false)}
        className={`
          flex items-center px-4 py-3 rounded-lg transition-all duration-200 group
          ${isActive 
            ? 'bg-primary-600 text-white shadow-lg' 
            : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700'
          }
          ${mobile ? 'w-full' : ''}
        `}
      >
        <Icon className={`h-5 w-5 ${mobile ? 'mr-3' : 'mr-4'}`} />
        {(mobile || !isMobile) && (
          <span className="font-medium">{item.label}</span>
        )}
      </Link>
    );
  };

  const PostButton: React.FC<{ mobile?: boolean }> = ({ mobile = false }) => (
    <Link
      to="/post-request"
      onClick={() => mobile && setSidebarOpen(false)}
      className={`
        flex items-center justify-center bg-primary-600 hover:bg-primary-700 
        text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl
        ${mobile 
          ? 'px-4 py-3 w-full' 
          : isMobile 
            ? 'p-3 fixed bottom-20 right-6 z-50 rounded-full' 
            : 'px-4 py-3 w-full'
        }
      `}
    >
      <PlusIcon className={`h-5 w-5 ${mobile || !isMobile ? 'mr-3' : ''}`} />
      {(mobile || !isMobile) && (
        <span className="font-medium">Post Request</span>
      )}
    </Link>
  );

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 transition-colors duration-200">
      {/* Mobile Header */}
      {isMobile && (
        <header className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700"
          >
            <Bars3Icon className="h-6 w-6 text-secondary-600 dark:text-secondary-300" />
          </button>
          
          <h1 className="text-xl font-bold text-primary-600">RentScout</h1>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700"
            >
              {darkMode ? (
                <SunIcon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
              ) : (
                <MoonIcon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
              )}
            </button>
            
            <button className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 relative">
              <BellIcon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full"></span>
            </button>
          </div>
        </header>
      )}

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobile && sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="absolute left-0 top-0 h-full w-80 bg-white dark:bg-secondary-800 shadow-xl"
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-primary-600">RentScout</h2>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700"
                  >
                    <XMarkIcon className="h-6 w-6 text-secondary-600 dark:text-secondary-300" />
                  </button>
                </div>

                <div className="space-y-2 mb-6">
                  {navItems.map((item) => (
                    <NavLink key={item.path} item={item} mobile />
                  ))}
                </div>

                <PostButton mobile />

                <div className="mt-6 pt-6 border-t border-secondary-200 dark:border-secondary-700">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium">
                        {user?.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-secondary-900 dark:text-secondary-100">
                        {user?.name}
                      </p>
                      <p className="text-sm text-secondary-500 dark:text-secondary-400">
                        {formatCredits(user?.ownedCredits || 0)} • {getCredibilityLabel(user?.credibilityScore || 50)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-3 text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded-lg transition-colors duration-200"
                  >
                    <ArrowRightOnRectangleIcon className="h-5 w-5 mr-3" />
                    <span className="font-medium">Logout</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex">
        {/* Desktop Sidebar */}
        {!isMobile && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            className="w-64 bg-white dark:bg-secondary-800 border-r border-secondary-200 dark:border-secondary-700 min-h-screen"
          >
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-8">
                <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">R</span>
                </div>
                <h1 className="text-2xl font-bold text-primary-600">RentScout</h1>
              </div>

              <nav className="space-y-2 mb-6">
                {navItems.map((item) => (
                  <NavLink key={item.path} item={item} />
                ))}
              </nav>

              <PostButton />

              <div className="mt-8 pt-6 border-t border-secondary-200 dark:border-secondary-700">
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={toggleDarkMode}
                    className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700"
                  >
                    {darkMode ? (
                      <SunIcon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
                    ) : (
                      <MoonIcon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
                    )}
                  </button>
                  
                  <button className="p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 relative">
                    <BellIcon className="h-5 w-5 text-secondary-600 dark:text-secondary-300" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full"></span>
                  </button>
                </div>

                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium text-lg">
                      {user?.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-secondary-900 dark:text-secondary-100 truncate">
                      {user?.name}
                    </p>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 truncate">
                      Score: {user?.credibilityScore || 50}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-3 text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded-lg transition-colors duration-200"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5 mr-3" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          </motion.aside>
        )}

        {/* Main Content */}
        <main className={`flex-1 ${isMobile ? '' : 'ml-0'}`}>
          {children}
        </main>

        {/* Mobile Post Button */}
        {isMobile && <PostButton />}

        {/* Mobile Bottom Navigation */}
        {isMobile && (
          <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-secondary-800 border-t border-secondary-200 dark:border-secondary-700 px-4 py-2">
            <div className="flex justify-around">
              {navItems.slice(0, 4).map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = isActive ? item.iconSolid : item.icon;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex flex-col items-center py-2 px-3 rounded-lg transition-colors duration-200 ${
                      isActive 
                        ? 'text-primary-600' 
                        : 'text-secondary-500 dark:text-secondary-400'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="text-xs mt-1">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </div>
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
import React, { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useTheme } from '@/lib/theme-context';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Image from 'next/image';

export default function Layout({ children }) {
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const navigationItems = [
    { id: 'overview', name: 'Overview', icon: '📊', path: '/dashboard/overview' },
    { id: 'quick-send', name: 'Quick Send', icon: '⚡', path: '/dashboard/quick-send' },
    { id: 'templates', name: 'Templates', icon: '📝', path: '/dashboard/templates' },
    { id: 'devices', name: 'WhatsApp Devices', icon: '📱', path: '/dashboard/devices' },
    { id: 'contacts', name: 'Contacts', icon: '👥', path: '/dashboard/contacts' },
    { id: 'groups', name: 'Groups', icon: '🏷️', path: '/dashboard/groups' },
    { id: 'campaigns', name: 'Campaigns', icon: '📢', path: '/dashboard/campaigns' }
  ];

  const isActiveRoute = (path) => {
    return router.pathname === path;
  };

  const handleSignOut = async () => {
    const confirmed = window.confirm('Are you sure you want to sign out?');
    if (!confirmed) return;
    
    setSigningOut(true);
    try {
      await signOut({ 
        callbackUrl: '/sign-in',
        redirect: true 
      });
    } catch (error) {
      console.error('Error signing out:', error);
      // Fallback redirect
      router.push('/sign-in');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sidebar Navigation */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-2xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Logo */}
        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center">
              <Image
                src="/images/logo.png"
                alt="NidhiMsg Logo"
                width={100}
                height={100}
                className="rounded-lg w-full h-full object-cover"
              />
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-white">NidhTechLabs</h1>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-hidden sidebar-nav">
          {navigationItems.map((item) => (
            <Link
              key={item.id}
              href={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                isActiveRoute(item.path)
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <span className="text-lg sm:text-xl">{item.icon}</span>
              <span className="text-sm sm:text-base font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* User Section */}
        <div className="p-3 sm:p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center space-x-3 p-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-gray-600 dark:text-gray-300 text-sm sm:text-lg">👤</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-800 dark:text-white truncate">
                {session?.user?.name || 'User'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Admin</p>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? (
                <span className="text-gray-600 text-sm">🌙</span>
              ) : (
                <span className="text-gray-600 text-sm">☀️</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col ml-0 lg:ml-64">
        {/* Mobile Header */}
        <header className="bg-white dark:bg-gray-800 shadow-lg border-b border-gray-200 dark:border-gray-700 lg:hidden sticky top-0 z-40">
          <div className="flex items-center justify-between p-3 sm:p-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Toggle menu"
            >
              <span className="text-xl">☰</span>
            </button>
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="w-8 h-8 flex items-center justify-center">
                <Image
                  src="/images/nidhimsg-logo.png"
                  alt="NidhiMsg Logo"
                  width={32}
                  height={32}
                  className="rounded-lg w-full h-full object-cover"
                />
              </div>
              <h1 className="text-base sm:text-lg font-bold text-gray-800 dark:text-white">NidhiMsg</h1>
            </div>
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all duration-200 border border-green-200 hover:border-green-300 dark:border-green-700 dark:hover:border-green-600 font-medium hover:shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {signingOut ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-green-600 mr-1"></div>
                  <span className="hidden sm:inline">Signing out...</span>
                  <span className="sm:hidden">...</span>
                </div>
              ) : (
                <>
                  <span className="hidden sm:inline">Sign Out</span>
                  <span className="sm:hidden">Out</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Desktop Header */}
        <header className="bg-white dark:bg-gray-800 shadow-lg border-b border-gray-200 dark:border-gray-700 hidden lg:block">
          <div className="flex justify-between items-center py-4 px-6">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 flex items-center justify-center">
                <Image
                  src="/images/nidhimsg-logo.png"
                  alt="NidhiMsg Logo"
                  width={40}
                  height={40}
                  className="rounded-lg w-full h-full object-cover"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  NidhiMsg
                </h1>
                <p className="text-xs text-gray-500">Professional Bulk Messaging Platform</p>
              </div>
            </div>
            
            {session && (
              <div className="flex items-center space-x-4">
                <button 
                  onClick={toggleTheme}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                  {theme === 'light' ? (
                    <span className="text-gray-600 text-sm">🌙</span>
                  ) : (
                    <span className="text-gray-600 text-sm">☀️</span>
                  )}
                </button>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Welcome, {session.user?.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Ready to send messages</p>
                </div>
                <button
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="px-4 py-2 text-sm text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-all duration-200 border border-green-200 hover:border-green-300 dark:border-green-700 dark:hover:border-green-600 font-medium hover:shadow-md hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {signingOut ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600 mr-2"></div>
                      Signing out...
                    </div>
                  ) : (
                    'Sign Out'
                  )}
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-3 sm:p-4 lg:p-6 bg-gray-50 dark:bg-gray-900">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-2 mb-4">
                <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center">
                  <Image
                    src="/images/nidhimsg-logo.png"
                    alt="NidhiMsg Logo"
                    width={32}
                    height={32}
                    className="rounded-lg w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">NidhiMsg</h3>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2 px-4">
                A professional bulk messaging platform by NidhTechLabs
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-6 text-xs text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                  Secure
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
                  Reliable
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                  Easy to use
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-4">
                &copy; 2024 All rights reserved
              </p>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
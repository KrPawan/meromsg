import React, { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Image from 'next/image';

export default function Layout({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Debug logging
  console.log('Layout render - Session:', session, 'Status:', status);

  const navigation = [
    { name: 'Overview', href: '/dashboard/overview', icon: '📊' },
    { name: 'Quick Send', href: '/dashboard/quick-send', icon: '⚡' },
    { name: 'Templates', href: '/dashboard/templates', icon: '📝' },
    { name: 'WhatsApp Devices', href: '/dashboard/devices', icon: '📱' },
    { name: 'Contacts', href: '/dashboard/contacts', icon: '👥' },
    { name: 'Groups', href: '/dashboard/groups', icon: '🏷️' },
    { name: 'Campaigns', href: '/dashboard/campaigns', icon: '📢' }
  ];

  const isActiveRoute = (href) => {
    return router.pathname === href;
  };

  const handleSignOut = async () => {
    try {
      console.log('Starting signout process...');
      console.log('Current session:', session);
      console.log('Current router path:', router.pathname);
      setIsSigningOut(true);
      
      // For NextAuth v4, use the correct signOut API
      const result = await signOut({ 
        callbackUrl: '/sign-in'
      });
      
      console.log('Signout result:', result);
      console.log('Signout completed successfully');
    } catch (error) {
      console.error('Signout error:', error);
      // Fallback: manually redirect to sign-in page
      console.log('Using fallback redirect to sign-in page');
      router.push('/sign-in');
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50" style={{ display: 'flex' }}>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white/90 backdrop-blur-md shadow-2xl border-r border-gray-200/50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:flex-shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ flexShrink: 0, width: '16rem' }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-gray-200/50 bg-gradient-to-r from-white to-gray-50/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 via-emerald-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg overflow-hidden">
              <Image 
                src="/images/nidhimsg-logo.png" 
                alt="NidhiMsg Logo" 
                width={40} 
                height={40}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-blue-600 bg-clip-text text-transparent">
                NidhiMsg
              </h1>
              <p className="text-xs text-gray-500">Professional Platform</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100/50 transition-colors"
          >
            <span className="text-lg">✕</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-8 space-y-3">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActiveRoute(item.href)
                  ? 'bg-gradient-to-r from-green-500/10 to-emerald-500/10 text-green-700 border border-green-200/50 shadow-sm'
                  : 'text-gray-600 hover:bg-white/50 hover:text-gray-900 hover:shadow-sm'
              }`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* User Section */}
        {session && (
          <div className="px-4 py-6 border-t border-gray-200/50 bg-gradient-to-r from-gray-50/50 to-white/50">
            <div className="flex items-center space-x-3 p-4 rounded-xl bg-white/50 shadow-sm border border-gray-200/30">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                <span className="text-blue-600 text-lg">👤</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{session.user?.name || 'User'}</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <button
                onClick={handleSignOut}
                className="p-2 rounded-lg hover:bg-red-50 text-gray-600 hover:text-red-600 transition-colors disabled:opacity-50"
                title="Sign Out"
                disabled={isSigningOut}
              >
                {isSigningOut ? (
                  <span className="text-xs">...</span>
                ) : (
                  <span className="text-sm">🚪</span>
                )}
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div 
        className="flex-1 flex flex-col min-w-0"
        style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}
      >
        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-gray-200/50 sticky top-0 z-30">
          <div className="flex items-center justify-between px-8 py-6">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-3 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100/50 transition-colors"
            >
              <span className="text-xl">☰</span>
            </button>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">📊</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {navigation.find(item => isActiveRoute(item.href))?.name || 'Dashboard'}
                  </h2>
                  <p className="text-sm text-gray-500">Welcome back, {session?.user?.name || 'User'}!</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button className="p-3 rounded-xl border border-gray-300/50 hover:bg-gray-50/50 hover:border-gray-400/50 transition-all duration-200 shadow-sm hover:shadow-md">
                <span className="text-gray-600 text-lg">🌙</span>
              </button>
              <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-white text-sm">🔔</span>
              </div>
              {session && (
                <button
                  onClick={handleSignOut}
                  className="px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Sign Out"
                  disabled={isSigningOut}
                >
                  {isSigningOut ? 'Signing Out...' : 'Sign Out'}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
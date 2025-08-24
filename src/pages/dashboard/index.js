import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import Link from 'next/link';
import { ShimmerCard } from '../../shared/components/shimmer.component';

export default function Dashboard() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <Layout>
        <div className="space-y-6 p-3 sm:p-4 lg:p-6">
          <div className="mb-8">
            <div className="bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 bg-[length:200%_100%] animate-[shimmer_2s_infinite] w-64 sm:w-80 h-8 rounded mb-2"></div>
            <div className="bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 bg-[length:200%_100%] animate-[shimmer_2s_infinite] w-80 sm:w-96 h-5 rounded"></div>
          </div>
          
          {/* Features Grid Shimmer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <ShimmerCard />
            <ShimmerCard />
            <ShimmerCard />
            <ShimmerCard />
            <ShimmerCard />
            <ShimmerCard />
            <ShimmerCard />
          </div>
          
          {/* Quick Access Shimmer */}
          <div className="mt-12">
            <ShimmerCard />
          </div>
        </div>
      </Layout>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Access Denied</h1>
            <p className="text-gray-600 dark:text-gray-400">Please sign in to access the dashboard.</p>
          </div>
        </div>
      </Layout>
    );
  }

  const features = [
    {
      id: 'overview',
      name: 'Dashboard Overview',
      description: 'View your WhatsApp account summary and recent activity',
      icon: '📊',
      path: '/dashboard/overview',
      color: 'bg-blue-500'
    },
    {
      id: 'quick-send',
      name: 'Quick Send',
      description: 'Send messages quickly to individual contacts or groups',
      icon: '⚡',
      path: '/dashboard/quick-send',
      color: 'bg-green-500'
    },
    {
      id: 'templates',
      name: 'Message Templates',
      description: 'Create and manage message templates for quick access',
      icon: '📝',
      path: '/dashboard/templates',
      color: 'bg-purple-500'
    },
    {
      id: 'devices',
      name: 'WhatsApp Devices',
      description: 'Manage your connected WhatsApp accounts and devices',
      icon: '📱',
      path: '/dashboard/devices',
      color: 'bg-indigo-500'
    },
    {
      id: 'contacts',
      name: 'Contacts Management',
      description: 'Manage your contacts and organize them into groups',
      icon: '👥',
      path: '/dashboard/contacts',
      color: 'bg-pink-500'
    },
    {
      id: 'groups',
      name: 'Groups Management',
      description: 'Create and manage contact groups for organized messaging',
      icon: '🏷️',
      path: '/dashboard/groups',
      color: 'bg-yellow-500'
    },
    {
      id: 'campaigns',
      name: 'Campaign Management',
      description: 'Create and manage bulk messaging campaigns',
      icon: '📢',
      path: '/dashboard/campaigns',
      color: 'bg-red-500'
    }
  ];

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-2 sm:mb-3">
          Welcome to NidhiMsg
        </h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
          Choose a feature to get started with your WhatsApp bulk messaging
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {features.map((feature) => (
          <Link
            key={feature.id}
            href={feature.path}
            className="group block"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1 active:scale-95">
              <div className="flex items-center space-x-3 sm:space-x-4 mb-3 sm:mb-4">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 ${feature.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
                  <span className="text-white text-lg sm:text-xl">{feature.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors truncate">
                    {feature.name}
                  </h3>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-3 sm:mb-4">
                {feature.description}
              </p>
              <div className="flex items-center text-green-600 dark:text-green-400 text-xs sm:text-sm font-medium group-hover:text-green-700 dark:group-hover:text-green-300">
                Get Started
                <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-1 transform group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="mt-8 sm:mt-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white mb-3 sm:mb-4">Quick Access</h2>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {features.map((feature) => (
            <Link
              key={feature.id}
              href={feature.path}
              className="px-3 sm:px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/20 hover:text-green-700 dark:hover:text-green-400 transition-all duration-200 text-xs sm:text-sm font-medium active:scale-95"
            >
              {feature.icon} {feature.name}
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
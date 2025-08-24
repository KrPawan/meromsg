import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import QuickMessage from '../../shared/components/quick-message.component';
import { ShimmerPageHeader, ShimmerForm } from '../../shared/components/shimmer.component';

export default function QuickSend() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <ShimmerPageHeader />
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <ShimmerForm />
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
            <p className="text-gray-600 dark:text-gray-400">Please sign in to access quick send.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      {/* <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Quick Send</h1>
        <p className="text-gray-600 dark:text-gray-400">Send messages quickly to individual contacts or groups</p>
      </div> */}

      {/* Quick Message Component */}
      <QuickMessage onMessageSent={() => {}} />
    </Layout>
  );
}

import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import TemplatesManager from '../../shared/components/templates-manager.component';

export default function Templates() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading templates...</p>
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
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
            <p className="text-gray-600">Please sign in to access templates.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <TemplatesManager onStatsUpdate={() => {}} />
    </Layout>
  );
}

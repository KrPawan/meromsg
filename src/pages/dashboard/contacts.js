import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import ContactsManager from '../../shared/components/contacts-manager.component';
import { ShimmerPageHeader, ShimmerTable } from '../../shared/components/shimmer.component';

export default function Contacts() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <ShimmerPageHeader />
          <ShimmerTable rows={8} columns={5} />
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
            <p className="text-gray-600 dark:text-gray-400">Please sign in to access contacts.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
 

      {/* Contacts Manager Component */}
      <ContactsManager onStatsUpdate={() => {}} />
    </Layout>
  );
}

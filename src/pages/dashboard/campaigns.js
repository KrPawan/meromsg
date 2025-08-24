import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import CampaignManager from '../../shared/components/campaign-manager.component';
import { ShimmerPageHeader, ShimmerCampaignCard } from '../../shared/components/shimmer.component';

export default function Campaigns() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <ShimmerPageHeader />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <ShimmerCampaignCard />
            <ShimmerCampaignCard />
            <ShimmerCampaignCard />
            <ShimmerCampaignCard />
            <ShimmerCampaignCard />
            <ShimmerCampaignCard />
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
            <p className="text-gray-600 dark:text-gray-400">Please sign in to access campaigns.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      {/* <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Campaign Management</h1>
        <p className="text-gray-600 dark:text-gray-400">Create and manage bulk messaging campaigns</p>
      </div> */}

      {/* Campaign Manager Component */}
      <CampaignManager onStatsUpdate={() => {}} />
    </Layout>
  );
}

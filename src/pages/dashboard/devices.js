import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import WhatsAppDevices from '../../shared/components/whatsapp-devices.component';
import { ShimmerPageHeader, ShimmerDeviceCard } from '../../shared/components/shimmer.component';

export default function Devices() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <ShimmerPageHeader />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <ShimmerDeviceCard />
            <ShimmerDeviceCard />
            <ShimmerDeviceCard />
            <ShimmerDeviceCard />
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
            <p className="text-gray-600 dark:text-gray-400">Please sign in to access devices.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>

      {/* WhatsApp Devices Component */}
      <WhatsAppDevices onStatsUpdate={() => {}} />
    </Layout>
  );
}

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import WhatsAppDevices from '../../shared/components/whatsapp-devices.component';
import ContactsManager from '../../shared/components/contacts-manager.component';
import GroupsManager from '../../shared/components/groups-manager.component';
import CampaignManager from '../../shared/components/campaign-manager.component';
import DashboardStats from '../../shared/components/dashboard-stats.component';
import QuickMessage from '../../shared/components/quick-message.component';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalContacts: 0,
    totalGroups: 0,
    totalDevices: 0,
    totalCampaigns: 0,
    sentMessages: 0,
    failedMessages: 0
  });

  useEffect(() => {
    if (session) {
      fetchDashboardStats();
    }
  }, [session]);

  const fetchDashboardStats = async () => {
    try {
      // Fetch stats from API endpoints
      const [contactsRes, groupsRes, devicesRes, campaignsRes] = await Promise.all([
        fetch('/api/whatsapp/contacts'),
        fetch('/api/whatsapp/groups'),
        fetch('/api/whatsapp/devices'),
        fetch('/api/whatsapp/campaigns')
      ]);

      const contacts = await contactsRes.json();
      const groups = await groupsRes.json();
      const devices = await devicesRes.json();
      const campaigns = await campaignsRes.json();

      // Calculate stats
      const sentMessages = campaigns.reduce((total, campaign) => {
        return total + (campaign.CampaignRecipients?.filter(r => r.status === 'sent').length || 0);
      }, 0);

      const failedMessages = campaigns.reduce((total, campaign) => {
        return total + (campaign.CampaignRecipients?.filter(r => r.status === 'failed').length || 0);
      }, 0);

      setStats({
        totalContacts: contacts.length,
        totalGroups: groups.length,
        totalDevices: devices.length,
        totalCampaigns: campaigns.length,
        sentMessages,
        failedMessages
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  if (status === 'loading') {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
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
            <p className="text-gray-600">Please sign in to access the dashboard.</p>
          </div>
        </div>
      </Layout>
    );
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: '📊' },
    { id: 'quick-send', name: 'Quick Send', icon: '⚡' },
    { id: 'devices', name: 'WhatsApp Devices', icon: '📱' },
    { id: 'contacts', name: 'Contacts', icon: '👥' },
    { id: 'groups', name: 'Groups', icon: '🏷️' },
    { id: 'campaigns', name: 'Campaigns', icon: '📢' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardStats stats={stats} />;
      case 'quick-send':
        return <QuickMessage onMessageSent={fetchDashboardStats} />;
      case 'devices':
        return <WhatsAppDevices onStatsUpdate={fetchDashboardStats} />;
      case 'contacts':
        return <ContactsManager onStatsUpdate={fetchDashboardStats} />;
      case 'groups':
        return <GroupsManager onStatsUpdate={fetchDashboardStats} />;
      case 'campaigns':
        return <CampaignManager onStatsUpdate={fetchDashboardStats} />;
      default:
        return <DashboardStats stats={stats} />;
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">WhatsApp Dashboard</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Manage your WhatsApp devices, contacts, and bulk messaging campaigns
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="text-sm text-gray-500">
                  Welcome back, <span className="font-medium text-gray-900">{session?.user?.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-20 z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-1 overflow-x-auto pb-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-lg">{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderTabContent()}
        </div>
      </div>
    </Layout>
  );
}
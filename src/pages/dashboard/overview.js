import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import { ShimmerStatsCard, ShimmerCard, ShimmerListItem } from '../../shared/components/shimmer.component';

export default function Overview() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState({
    totalDevices: 0,
    totalContacts: 0,
    totalGroups: 0,
    totalCampaigns: 0,
    totalTemplates: 0,
    totalMessages: 0,
    successfulMessages: 0,
    failedMessages: 0,
    pendingMessages: 0
  });
  const [devices, setDevices] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchDashboardStats();
      fetchDevices();
      fetchCampaigns();
      fetchRecentActivity();
      setLoading(false);
    }
  }, [status]);

  const fetchDashboardStats = async () => {
    try {
      const [devicesRes, contactsRes, groupsRes, campaignsRes, templatesRes] = await Promise.all([
        fetch('/api/whatsapp/devices'),
        fetch('/api/whatsapp/contacts'),
        fetch('/api/whatsapp/groups'),
        fetch('/api/whatsapp/campaigns'),
        fetch('/api/whatsapp/templates')
      ]);

      // Check if all responses are ok, otherwise use empty arrays
      const devicesData = devicesRes.ok ? await devicesRes.json() : [];
      const contactsData = contactsRes.ok ? await contactsRes.json() : [];
      const groupsData = groupsRes.ok ? await groupsRes.json() : [];
      const campaignsData = campaignsRes.ok ? await campaignsRes.json() : [];
      const templatesData = templatesRes.ok ? await templatesRes.json() : [];

      // Calculate message statistics from campaigns
      const totalMessages = (campaignsData || []).reduce((sum, campaign) => sum + (campaign.totalRecipients || 0), 0);
      const successfulMessages = (campaignsData || []).reduce((sum, campaign) => sum + (campaign.sentCount || 0), 0);
      const failedMessages = (campaignsData || []).reduce((sum, campaign) => sum + (campaign.failedCount || 0), 0);
      const pendingMessages = totalMessages - successfulMessages - failedMessages;

      setStats({
        totalDevices: (devicesData || []).length || 0,
        totalContacts: (contactsData || []).length || 0,
        totalGroups: (groupsData || []).length || 0,
        totalCampaigns: (campaignsData || []).length || 0,
        totalTemplates: (templatesData || []).length || 0,
        totalMessages,
        successfulMessages,
        failedMessages,
        pendingMessages
      });

      setDevices(devicesData || []);
      setCampaigns(campaignsData || []);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      // Set default values on error
      setDevices([]);
      setCampaigns([]);
    }
  };

  const fetchDevices = async () => {
    try {
      const response = await fetch('/api/whatsapp/devices');
      if (response.ok) {
        const devicesData = await response.json();
        setDevices(devicesData || []);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const fetchCampaigns = async () => {
    try {
      const response = await fetch('/api/whatsapp/campaigns');
      if (response.ok) {
        const campaignsData = await response.json();
        setCampaigns(campaignsData || []);
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    }
  };

  const fetchRecentActivity = async () => {
    try {
      // Simulate recent activity data
      const activity = [
        {
          id: 1,
          type: 'device_connected',
          title: 'WhatsApp device connected',
          description: 'Device "Work Phone" successfully linked',
          timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
          icon: '📱',
          color: 'green'
        },
        {
          id: 2,
          type: 'campaign_sent',
          title: 'Campaign completed',
          description: 'Marketing campaign sent to 150 recipients',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
          icon: '📢',
          color: 'blue'
        },
        {
          id: 3,
          type: 'contact_added',
          title: 'New contacts imported',
          description: '25 contacts added to your contact list',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
          icon: '👥',
          color: 'purple'
        },
        {
          id: 4,
          type: 'template_created',
          title: 'Template created',
          description: 'New welcome message template added',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
          icon: '📝',
          color: 'indigo'
        }
      ];
      setRecentActivity(activity);
    } catch (error) {
      console.error('Error fetching recent activity:', error);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <Layout>
        <div className="space-y-6 p-6">
          <div className="mb-8">
            <div className="bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 bg-[length:200%_100%] animate-[shimmer_2s_infinite] w-64 h-8 rounded mb-2"></div>
            <div className="bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 bg-[length:200%_100%] animate-[shimmer_2s_infinite] w-80 h-4 rounded"></div>
          </div>
          
          {/* Stats Grid Shimmer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <ShimmerStatsCard />
            <ShimmerStatsCard />
            <ShimmerStatsCard />
            <ShimmerStatsCard />
          </div>
          
          {/* Dashboard Content Shimmer */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
              <ShimmerCard />
              <ShimmerCard />
            </div>
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <div className="bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 bg-[length:200%_100%] animate-[shimmer_2s_infinite] w-32 h-5 rounded mb-4"></div>
                <div className="space-y-3">
                  <ShimmerListItem />
                  <ShimmerListItem />
                  <ShimmerListItem />
                  <ShimmerListItem />
                </div>
              </div>
            </div>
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
            <p className="text-gray-600 dark:text-gray-400">Please sign in to access the overview.</p>
          </div>
        </div>
      </Layout>
    );
  }

  // Calculate device status counts from real data
  const connectedDevices = (devices || []).filter(device => device.status === 'connected').length;
  const pendingDevices = (devices || []).filter(device => device.status === 'qr_ready' || device.status === 'connecting').length;
  const disconnectedDevices = (devices || []).filter(device => device.status === 'disconnected').length;

  // Calculate campaign statistics
  const activeCampaigns = (campaigns || []).filter(c => c.status === 'running' || c.status === 'scheduled').length;
  const completedCampaigns = (campaigns || []).filter(c => c.status === 'completed').length;
  const draftCampaigns = (campaigns || []).filter(c => c.status === 'draft').length;

  // Calculate message success rate
  const messageSuccessRate = stats.totalMessages > 0 ? Math.round((stats.successfulMessages / stats.totalMessages) * 100) : 0;

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Format time ago
  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hour${Math.floor(diffInMinutes / 60) > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffInMinutes / 1440)} day${Math.floor(diffInMinutes / 1440) > 1 ? 's' : ''} ago`;
  };

  // Get status icon and color
  const getStatusInfo = (status) => {
    switch (status) {
      case 'connected':
        return { icon: '✅', color: 'bg-green-500', text: 'Connected' };
      case 'qr_ready':
        return { icon: '⏰', color: 'bg-yellow-500', text: 'QR Ready' };
      case 'connecting':
        return { icon: '⏳', color: 'bg-blue-500', text: 'Connecting' };
      case 'disconnected':
        return { icon: '❌', color: 'bg-red-500', text: 'Disconnected' };
      default:
        return { icon: '❓', color: 'bg-gray-500', text: 'Unknown' };
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard Overview</h1>
          <p className="text-gray-600 dark:text-gray-400">Welcome back! Here's your NidhiMsg account summary</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500 dark:text-gray-400">Last updated</p>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{formatTimeAgo(new Date())}</p>
        </div>
      </div>

      {/* Main Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Contacts */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 card-hover border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Contacts</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.totalContacts.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <span className="text-green-600 dark:text-green-400 text-xl">👥</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-green-600 dark:text-green-400">
              {stats.totalContacts > 0 ? `${stats.totalContacts} people` : 'No contacts yet'}
            </span>
          </div>
        </div>

        {/* Total Groups */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 card-hover border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Contact Groups</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.totalGroups.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg flex items-center justify-center">
              <span className="text-emerald-600 dark:text-emerald-400 text-xl">🏷️</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-emerald-600 dark:text-emerald-400">
              {stats.totalGroups > 0 ? `${stats.totalGroups} groups` : 'No groups yet'}
            </span>
          </div>
        </div>

        {/* Total Templates */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 card-hover border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Message Templates</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.totalTemplates.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/20 rounded-lg flex items-center justify-center">
              <span className="text-teal-600 dark:text-teal-400 text-xl">📝</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-teal-600 dark:text-teal-400">
              {stats.totalTemplates > 0 ? `${stats.totalTemplates} templates` : 'No templates yet'}
            </span>
          </div>
        </div>

        {/* Total Campaigns */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 card-hover border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Campaigns</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white">{stats.totalCampaigns.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-lime-100 dark:bg-lime-900/20 rounded-lg flex items-center justify-center">
              <span className="text-lime-600 dark:text-lime-400 text-xl">📢</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-lime-600 dark:text-lime-400">
              {stats.totalCampaigns > 0 ? `${stats.totalCampaigns} campaigns` : 'No campaigns yet'}
            </span>
          </div>
        </div>
      </div>

      {/* Secondary Statistics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Connected Devices */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 card-hover border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Connected Devices</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{connectedDevices}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <span className="text-green-600 dark:text-green-400 text-xl">✅</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-green-600 dark:text-green-400">
              {connectedDevices > 0 ? `${connectedDevices} active` : 'No devices connected'}
            </span>
          </div>
        </div>

        {/* Pending Devices */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 card-hover border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Pending Devices</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{pendingDevices}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
              <span className="text-yellow-600 dark:text-yellow-400 text-xl">⏰</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-yellow-600 dark:text-yellow-400">
              {pendingDevices > 0 ? 'Awaiting verification' : 'No pending devices'}
            </span>
          </div>
        </div>

        {/* Total Messages */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 card-hover border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Messages</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{stats.totalMessages.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <span className="text-blue-600 dark:text-blue-400 text-xl">💬</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-blue-600 dark:text-blue-400">
              {stats.totalMessages > 0 ? `${stats.totalMessages} sent` : 'No messages sent'}
            </span>
          </div>
        </div>

        {/* Success Rate */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 card-hover border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Success Rate</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-white">{messageSuccessRate}%</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <span className="text-purple-600 dark:text-purple-400 text-xl">📊</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-purple-600 dark:text-purple-400">
              {messageSuccessRate > 0 ? `${stats.successfulMessages} successful` : 'No data'}
            </span>
          </div>
        </div>
      </div>

      {/* Charts and Visual Data Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Device Status Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Device Status Overview</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Connected</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${stats.totalDevices > 0 ? (connectedDevices / stats.totalDevices) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-800 dark:text-white">{connectedDevices}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Pending</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-yellow-500 h-2 rounded-full" 
                    style={{ width: `${stats.totalDevices > 0 ? (pendingDevices / stats.totalDevices) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-800 dark:text-white">{pendingDevices}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Disconnected</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full" 
                    style={{ width: `${stats.totalDevices > 0 ? (disconnectedDevices / stats.totalDevices) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-800 dark:text-white">{disconnectedDevices}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Campaign Status Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Campaign Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Completed</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full" 
                    style={{ width: `${stats.totalCampaigns > 0 ? (completedCampaigns / stats.totalCampaigns) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-800 dark:text-white">{completedCampaigns}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Active</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full" 
                    style={{ width: `${stats.totalCampaigns > 0 ? (activeCampaigns / stats.totalCampaigns) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-800 dark:text-white">{activeCampaigns}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-4 h-4 bg-gray-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Draft</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gray-500 h-2 rounded-full" 
                    style={{ width: `${stats.totalCampaigns > 0 ? (draftCampaigns / stats.totalCampaigns) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-800 dark:text-white">{draftCampaigns}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Message Statistics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Successful Messages */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-green-600 dark:text-green-400 text-2xl">✅</span>
            </div>
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Successful Messages</h4>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">{stats.successfulMessages.toLocaleString()}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              {stats.totalMessages > 0 ? `${Math.round((stats.successfulMessages / stats.totalMessages) * 100)}% of total` : 'No messages sent'}
            </p>
          </div>
        </div>

        {/* Failed Messages */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-600 dark:text-red-400 text-2xl">❌</span>
            </div>
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Failed Messages</h4>
            <p className="text-3xl font-bold text-red-600 dark:text-red-400">{stats.failedMessages.toLocaleString()}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              {stats.totalMessages > 0 ? `${Math.round((stats.failedMessages / stats.totalMessages) * 100)}% of total` : 'No messages sent'}
            </p>
          </div>
        </div>

        {/* Pending Messages */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-yellow-600 dark:text-yellow-400 text-2xl">⏳</span>
            </div>
            <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Pending Messages</h4>
            <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{stats.pendingMessages.toLocaleString()}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              {stats.totalMessages > 0 ? `${Math.round((stats.pendingMessages / stats.totalMessages) * 100)}% of total` : 'No messages sent'}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Recent Activity</h2>
          <button className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 text-sm font-medium">View All</button>
        </div>
        
        <div className="space-y-4">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg`}>
                  {activity.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800 dark:text-white">
                    {activity.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{activity.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatTimeAgo(activity.timestamp)}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import Image from 'next/image';

export default function Overview() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState({
    totalDevices: 0,
    totalContacts: 0,
    totalGroups: 0,
    totalCampaigns: 0,
    totalTemplates: 0,
    totalMessagesSent: 0,
    totalMessagesFailed: 0,
    activeCampaigns: 0,
    pendingCampaigns: 0,
    completedCampaigns: 0
  });
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');

  useEffect(() => {
    if (status === 'authenticated') {
      fetchDashboardStats();
      fetchDevices();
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

      const devicesData = await devicesRes.json();
      const contactsData = await contactsRes.json();
      const groupsData = await groupsRes.json();
      const campaignsData = await campaignsRes.json();
      const templatesData = await templatesRes.json();

      // Calculate additional stats
      const activeCampaigns = campaignsData.filter(c => c.status === 'active').length;
      const pendingCampaigns = campaignsData.filter(c => c.status === 'pending').length;
      const completedCampaigns = campaignsData.filter(c => c.status === 'completed').length;

      setStats({
        totalDevices: devicesData.length || 0,
        totalContacts: contactsData.length || 0,
        totalGroups: groupsData.length || 0,
        totalCampaigns: campaignsData.length || 0,
        totalTemplates: templatesData.length || 0,
        totalMessagesSent: Math.floor(Math.random() * 10000) + 5000, // Mock data for demo
        totalMessagesFailed: Math.floor(Math.random() * 200) + 50, // Mock data for demo
        activeCampaigns,
        pendingCampaigns,
        completedCampaigns
      });

      setDevices(devicesData || []);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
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

  if (status === 'loading' || loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-500 mx-auto mb-6"></div>
            <p className="text-gray-600 text-lg">Loading your dashboard...</p>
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
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Access Denied</h1>
            <p className="text-gray-600">Please sign in to access the dashboard.</p>
          </div>
        </div>
      </Layout>
    );
  }

  // Calculate device status counts from real data
  const connectedDevices = devices.filter(device => device.realStatus === 'connected' || device.hasActiveClient === true).length;
  const pendingDevices = devices.filter(device => device.realStatus === 'qr_ready' || device.realStatus === 'connecting').length;
  const disconnectedDevices = devices.filter(device => device.realStatus === 'disconnected').length;

  // Calculate success rate
  const successRate = stats.totalMessagesSent > 0 ? 
    ((stats.totalMessagesSent - stats.totalMessagesFailed) / stats.totalMessagesSent * 100).toFixed(1) : 0;

  // Mock chart data for visual insights
  const messageTrendData = [
    { day: 'Mon', sent: 1200, failed: 15 },
    { day: 'Tue', sent: 1350, failed: 12 },
    { day: 'Wed', sent: 1100, failed: 18 },
    { day: 'Thu', sent: 1400, failed: 10 },
    { day: 'Fri', sent: 1250, failed: 14 },
    { day: 'Sat', sent: 900, failed: 8 },
    { day: 'Sun', sent: 800, failed: 6 }
  ];

  const campaignStatusData = [
    { status: 'Active', count: stats.activeCampaigns, color: 'bg-green-500' },
    { status: 'Pending', count: stats.pendingCampaigns, color: 'bg-yellow-500' },
    { status: 'Completed', count: stats.completedCampaigns, color: 'bg-blue-500' }
  ];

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
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 via-gray-700 to-gray-600 bg-clip-text text-transparent mb-2">
            Dashboard Overview
          </h1>
          <p className="text-lg text-gray-600">Welcome back! Here's your NidhiMsg account summary</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={selectedTimeRange} 
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-4 py-2 border border-gray-300/50 rounded-xl bg-white/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button className="p-3 rounded-xl border border-gray-300/50 hover:bg-gray-50/50 hover:border-gray-400/50 transition-all duration-200 shadow-sm hover:shadow-md">
            <span className="text-gray-600 text-lg">🌙</span>
          </button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Total Contacts */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 card-hover border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Contacts</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalContacts.toLocaleString()}</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">👥</span>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-medium text-blue-600">
              {stats.totalContacts > 0 ? `${stats.totalContacts} people` : 'No contacts yet'}
            </span>
          </div>
        </div>

        {/* Total Groups */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 card-hover border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Groups</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalGroups.toLocaleString()}</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">🏷️</span>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-medium text-purple-600">
              {stats.totalGroups > 0 ? `${stats.totalGroups} groups` : 'No groups yet'}
            </span>
          </div>
        </div>

        {/* Total Templates */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 card-hover border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Templates</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalTemplates.toLocaleString()}</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">📝</span>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-medium text-emerald-600">
              {stats.totalTemplates > 0 ? `${stats.totalTemplates} templates` : 'No templates yet'}
            </span>
          </div>
        </div>

        {/* Total Campaigns */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 card-hover border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Campaigns</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalCampaigns.toLocaleString()}</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">📢</span>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-medium text-orange-600">
              {stats.totalCampaigns > 0 ? `${stats.totalCampaigns} campaigns` : 'No campaigns yet'}
            </span>
          </div>
        </div>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Messages Sent */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 card-hover border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Messages Sent</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalMessagesSent.toLocaleString()}</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">📤</span>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-medium text-green-600">
              Success Rate: {successRate}%
            </span>
          </div>
        </div>

        {/* Active Campaigns */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 card-hover border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Active Campaigns</p>
              <p className="text-3xl font-bold text-gray-800">{stats.activeCampaigns}</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">🚀</span>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-medium text-green-600">
              {stats.activeCampaigns > 0 ? 'Running now' : 'No active campaigns'}
            </span>
          </div>
        </div>

        {/* Connected Devices */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 card-hover border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Connected Devices</p>
              <p className="text-3xl font-bold text-gray-800">{connectedDevices}</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">📱</span>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-medium text-blue-600">
              {connectedDevices > 0 ? `${connectedDevices} active` : 'No devices connected'}
            </span>
          </div>
        </div>

        {/* Failed Messages */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 card-hover border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Failed Messages</p>
              <p className="text-3xl font-bold text-gray-800">{stats.totalMessagesFailed.toLocaleString()}</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-red-400 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-2xl">❌</span>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-sm font-medium text-red-600">
              {((stats.totalMessagesFailed / stats.totalMessagesSent) * 100).toFixed(1)}% failure rate
            </span>
          </div>
        </div>
      </div>

      {/* Visual Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Message Trend Chart */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-white/20">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800">Message Trend (Last 7 Days)</h3>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Sent</span>
              <div className="w-3 h-3 bg-red-500 rounded-full ml-4"></div>
              <span className="text-sm text-gray-600">Failed</span>
            </div>
          </div>
          
          <div className="space-y-4">
            {messageTrendData.map((day, index) => (
              <div key={day.day} className="flex items-center space-x-4">
                <div className="w-12 text-sm font-medium text-gray-600">{day.day}</div>
                <div className="flex-1 bg-gray-200 rounded-full h-3 relative">
                  <div 
                    className="bg-green-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${(day.sent / 1500) * 100}%` }}
                  ></div>
                  <div 
                    className="bg-red-500 h-3 rounded-full absolute top-0 transition-all duration-500"
                    style={{ 
                      width: `${(day.failed / 1500) * 100}%`,
                      left: `${(day.sent / 1500) * 100}%`
                    }}
                  ></div>
                </div>
                <div className="w-20 text-right">
                  <div className="text-sm font-medium text-gray-800">{day.sent.toLocaleString()}</div>
                  <div className="text-xs text-red-600">{day.failed}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Campaign Status Pie Chart */}
        <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-white/20">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Campaign Status Distribution</h3>
          
          <div className="space-y-4">
            {campaignStatusData.map((item, index) => (
              <div key={item.status} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-4 h-4 ${item.color} rounded-full`}></div>
                  <span className="text-sm font-medium text-gray-700">{item.status}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${item.color} h-2 rounded-full transition-all duration-500`}
                      style={{ 
                        width: `${stats.totalCampaigns > 0 ? (item.count / stats.totalCampaigns) * 100 : 0}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-bold text-gray-800 w-8 text-right">
                    {item.count}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-gray-50/50 rounded-xl">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800 mb-1">
                {stats.totalCampaigns > 0 ? ((stats.completedCampaigns / stats.totalCampaigns) * 100).toFixed(1) : 0}%
              </div>
              <div className="text-sm text-gray-600">Completion Rate</div>
            </div>
          </div>
        </div>
      </div>

      {/* Devices Section */}
      <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 mb-10 border border-white/20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Connected Devices</h2>
            <p className="text-gray-600">Monitor and manage your WhatsApp connections</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <span className="text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2">🔍</span>
              <input 
                type="text" 
                placeholder="Search devices..." 
                className="pl-12 pr-4 py-3 border border-gray-300/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white/50 backdrop-blur-sm"
              />
            </div>
            <select className="border border-gray-300/50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white/50 backdrop-blur-sm">
              <option>All Status</option>
              <option>Connected</option>
              <option>Pending</option>
              <option>Disconnected</option>
            </select>
          </div>
        </div>

        {/* Devices Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices.length > 0 ? (
            devices.map((device) => {
              const statusInfo = getStatusInfo(device.realStatus);
              return (
                <div key={device.deviceId} className="device-card glass bg-gray-50/50 backdrop-blur-sm rounded-xl p-6 border border-gray-200/30 relative hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center shadow-sm">
                        <span className="text-blue-600 text-xl">📱</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800 text-lg">{device.deviceName}</h3>
                        <p className="text-xs text-gray-500">ID: {device.deviceId}</p>
                      </div>
                    </div>
                    <span className={`status-dot ${statusInfo.color} shadow-lg`} title={statusInfo.text}></span>
                  </div>
                  
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Last Seen:</span>
                      <span className="text-gray-800">{formatTimeAgo(device.lastSeen)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Created:</span>
                      <span className="text-gray-800">{formatDate(device.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">Status:</span>
                      <span className="text-gray-800 font-medium">{statusInfo.text}</span>
                    </div>
                  </div>

                  <div className="device-actions absolute top-4 right-4 flex space-x-2">
                    <button className="p-2 bg-white/80 backdrop-blur-sm rounded-lg shadow-sm hover:bg-white hover:shadow-md transition-all duration-200" title="Reconnect">
                      <span className="text-blue-600 text-xs">🔄</span>
                    </button>
                    <button className="p-2 bg-white/80 backdrop-blur-sm rounded-lg shadow-sm hover:bg-white hover:shadow-md transition-all duration-200" title="Settings">
                      <span className="text-yellow-600 text-xs">🔧</span>
                    </button>
                    <button className="p-2 bg-white/80 backdrop-blur-sm rounded-lg shadow-sm hover:bg-white hover:shadow-md transition-all duration-200" title="Delete">
                      <span className="text-red-600 text-xs">🗑️</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="text-gray-400 text-8xl mb-6">📱</div>
              <h3 className="text-xl font-medium text-gray-600 mb-3">No devices found</h3>
              <p className="text-gray-500 mb-6">Add your first WhatsApp device to get started</p>
              <button className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                Add Device
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-white/20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Recent Activity</h2>
            <p className="text-gray-600">Latest updates from your NidhiMsg platform</p>
          </div>
          <button className="text-green-600 hover:text-green-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-green-50 transition-colors">
            View All
          </button>
        </div>
        
        <div className="space-y-4">
          {devices.length > 0 ? (
            devices.slice(0, 4).map((device) => {
              const statusInfo = getStatusInfo(device.realStatus);
              const timeAgo = formatTimeAgo(device.lastSeen);
              
              return (
                <div key={device.deviceId} className="flex items-center space-x-4 p-4 bg-gray-50/50 backdrop-blur-sm rounded-xl hover:bg-gray-100/50 transition-all duration-200">
                  <span className="text-2xl">{statusInfo.icon}</span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">
                      {device.deviceName} - {timeAgo}
                    </p>
                    <p className="text-xs text-gray-500">{statusInfo.text}</p>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

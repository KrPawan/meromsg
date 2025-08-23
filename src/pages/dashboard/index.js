import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Layout from '../../shared/layouts/layout.component';
import WhatsAppDevices from '../../shared/components/whatsapp-devices.component';
import ContactsManager from '../../shared/components/contacts-manager.component';
import GroupsManager from '../../shared/components/groups-manager.component';
import CampaignManager from '../../shared/components/campaign-manager.component';
import DashboardStats from '../../shared/components/dashboard-stats.component';
import QuickMessage from '../../shared/components/quick-message.component';
import MessageTemplates from '../../shared/components/message-templates.component';
import TemplatesManager from '../../shared/components/templates-manager.component';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalDevices: 0,
    totalContacts: 0,
    totalGroups: 0,
    totalCampaigns: 0,
    totalTemplates: 0
  });
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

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

      setStats({
        totalDevices: devicesData.length || 0,
        totalContacts: contactsData.length || 0,
        totalGroups: groupsData.length || 0,
        totalCampaigns: campaignsData.length || 0,
        totalTemplates: templatesData.length || 0
      });

      // Set devices data for the overview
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
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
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
    { id: 'templates', name: 'Templates', icon: '📝' },
    { id: 'devices', name: 'WhatsApp Devices', icon: '📱' },
    { id: 'contacts', name: 'Contacts', icon: '👥' },
    { id: 'groups', name: 'Groups', icon: '🏷️' },
    { id: 'campaigns', name: 'Campaigns', icon: '📢' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardOverview stats={stats} devices={devices} />;
      case 'quick-send':
        return <QuickMessage onMessageSent={fetchDashboardStats} />;
      case 'templates':
        return <TemplatesManager onStatsUpdate={fetchDashboardStats} />;
      case 'devices':
        return <WhatsAppDevices onStatsUpdate={fetchDashboardStats} />;
      case 'contacts':
        return <ContactsManager onStatsUpdate={fetchDashboardStats} />;
      case 'groups':
        return <GroupsManager onStatsUpdate={fetchDashboardStats} />;
      case 'campaigns':
        return <CampaignManager onStatsUpdate={fetchDashboardStats} />;
      default:
        return <DashboardOverview stats={stats} devices={devices} />;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex">
      {/* Sidebar Navigation */}
      <div className="w-64 bg-white shadow-lg flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <span className="text-white text-lg">💬</span>
            </div>
            <h1 className="text-xl font-bold text-gray-800">WhatsApp Manager</h1>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-green-50 text-green-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3 p-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-gray-600 text-lg">👤</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">{session?.user?.name || 'User'}</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
            <button className="p-2 rounded-lg hover:bg-gray-100">
              <span className="text-gray-600 text-sm">⚙️</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        {renderTabContent()}
      </div>
    </div>
  );
}

// Dashboard Overview Component
function DashboardOverview({ stats, devices }) {
  const [showAddModal, setShowAddModal] = useState(false);

  // Calculate device status counts from real data
  const connectedDevices = devices.filter(device => device.status === 'connected').length;
  const pendingDevices = devices.filter(device => device.status === 'qr_ready' || device.status === 'connecting').length;
  const disconnectedDevices = devices.filter(device => device.status === 'disconnected').length;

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
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
          <p className="text-gray-600">Welcome back! Here's your WhatsApp account summary</p>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            <span className="text-lg">+</span>
            <span>Add Device</span>
          </button>
          <button className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100">
            <span className="text-gray-600 text-lg">🌙</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {/* Connected Devices */}
        <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Connected Devices</p>
              <p className="text-2xl font-bold text-gray-800">{connectedDevices}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-green-600 text-xl">✅</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-green-600">
              {connectedDevices > 0 ? `${connectedDevices} active` : 'No devices connected'}
            </span>
          </div>
        </div>

        {/* Pending */}
        <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-800">{pendingDevices}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <span className="text-yellow-600 text-xl">⏰</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-yellow-600">
              {pendingDevices > 0 ? 'Awaiting verification' : 'No pending devices'}
            </span>
          </div>
        </div>

        {/* Disconnected */}
        <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Disconnected</p>
              <p className="text-2xl font-bold text-gray-800">{disconnectedDevices}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <span className="text-red-600 text-xl">❌</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-red-600">
              {disconnectedDevices > 0 ? 'Needs attention' : 'All devices connected'}
            </span>
          </div>
        </div>

        {/* Total Devices */}
        <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Devices</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalDevices}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-blue-600 text-xl">📱</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-blue-600">All registered devices</span>
          </div>
        </div>

        {/* Templates */}
        <div className="bg-white rounded-xl shadow-sm p-6 card-hover">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Templates</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalTemplates}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <span className="text-purple-600 text-xl">📝</span>
            </div>
          </div>
          <div className="mt-2">
            <span className="text-sm text-purple-600">
              {stats.totalTemplates > 0 ? `${stats.totalTemplates} available` : 'No templates yet'}
            </span>
          </div>
        </div>
      </div>

      {/* Devices Section */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Connected Devices</h2>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <span className="text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2">🔍</span>
              <input 
                type="text" 
                placeholder="Search devices..." 
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <select className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500">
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
              const statusInfo = getStatusInfo(device.status);
              return (
                <div key={device.deviceId} className="device-card bg-gray-50 rounded-lg p-4 border border-gray-200 relative">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span className="text-blue-600 text-lg">📱</span>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-800">{device.deviceName}</h3>
                        <p className="text-xs text-gray-500">ID: {device.deviceId}</p>
                      </div>
                    </div>
                    <span className={`status-dot ${statusInfo.color}`} title={statusInfo.text}></span>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Seen:</span>
                      <span className="text-gray-800">{formatTimeAgo(device.lastSeen)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="text-gray-800">{formatDate(device.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className="text-gray-800">{statusInfo.text}</span>
                    </div>
                  </div>

                  <div className="device-actions absolute top-3 right-3 flex space-x-1">
                    <button className="p-1 bg-white rounded shadow-sm hover:bg-gray-100" title="Reconnect">
                      <span className="text-blue-600 text-xs">🔄</span>
                    </button>
                    <button className="p-1 bg-white rounded shadow-sm hover:bg-gray-100" title="Settings">
                      <span className="text-yellow-600 text-xs">🔧</span>
                    </button>
                    <button className="p-1 bg-white rounded shadow-sm hover:bg-gray-100" title="Delete">
                      <span className="text-red-600 text-xs">🗑️</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full text-center py-8">
              <div className="text-gray-400 text-6xl mb-4">📱</div>
              <h3 className="text-lg font-medium text-gray-600 mb-2">No devices found</h3>
              <p className="text-gray-500">Add your first WhatsApp device to get started</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Recent Activity</h2>
          <button className="text-green-600 hover:text-green-700 text-sm font-medium">View All</button>
        </div>
        
        <div className="space-y-4">
          {devices.length > 0 ? (
            devices.slice(0, 4).map((device) => {
              const statusInfo = getStatusInfo(device.status);
              const timeAgo = formatTimeAgo(device.lastSeen);
              
              return (
                <div key={device.deviceId} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <span className="text-lg">{statusInfo.icon}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">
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

      {/* Add Device Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg mx-4 transform transition-all">
            <div className="p-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center">
                  <span className="text-3xl">📱</span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Add WhatsApp Device</h3>
                  <p className="text-gray-600">Link a new WhatsApp account</p>
                </div>
              </div>
              
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Device Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., My Phone, Work Phone, Business Account"
                  className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 text-lg"
                />
                <p className="text-sm text-gray-500 mt-3">Choose a descriptive name to identify this device</p>
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-4 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-6 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-all duration-200 font-semibold shadow-lg"
                >
                  Add Device
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
import React from 'react';

export default function DashboardStats({ stats }) {
  const statCards = [
    {
      title: 'Total Contacts',
      value: stats.totalContacts,
      icon: '👥',
      color: 'bg-blue-500',
      description: 'People in your contact list'
    },
    {
      title: 'Total Groups',
      value: stats.totalGroups,
      icon: '🏷️',
      color: 'bg-green-500',
      description: 'Contact groups created'
    },
    {
      title: 'Linked Devices',
      value: stats.totalDevices,
      icon: '📱',
      color: 'bg-purple-500',
      description: 'WhatsApp devices connected'
    },
    {
      title: 'Total Campaigns',
      value: stats.totalCampaigns,
      icon: '📢',
      color: 'bg-orange-500',
      description: 'Message campaigns created'
    },
    {
      title: 'Messages Sent',
      value: stats.sentMessages,
      icon: '✅',
      color: 'bg-emerald-500',
      description: 'Successfully delivered messages'
    },
    {
      title: 'Failed Messages',
      value: stats.failedMessages,
      icon: '❌',
      color: 'bg-red-500',
      description: 'Messages that failed to send'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard Overview</h2>
        <p className="text-gray-600">Monitor your WhatsApp messaging activities and performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
              </div>
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                <span className="text-2xl text-white">{stat.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1">
            <div className="text-2xl mb-2">📱</div>
            <div className="font-semibold">Add Device</div>
            <div className="text-sm opacity-90">Link WhatsApp</div>
          </button>
          
          <button className="p-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1">
            <div className="text-2xl mb-2">👥</div>
            <div className="font-semibold">Add Contact</div>
            <div className="text-sm opacity-90">Import contacts</div>
          </button>
          
          <button className="p-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1">
            <div className="text-2xl mb-2">🏷️</div>
            <div className="font-semibold">Create Group</div>
            <div className="text-sm opacity-90">Organize contacts</div>
          </button>
          
          <button className="p-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1">
            <div className="text-2xl mb-2">📢</div>
            <div className="font-semibold">New Campaign</div>
            <div className="text-sm opacity-90">Send bulk messages</div>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600">📱</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">WhatsApp device connected</p>
              <p className="text-xs text-gray-500">Device successfully linked to your account</p>
            </div>
            <span className="text-xs text-gray-400">Just now</span>
          </div>
          
          <div className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-600">👥</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">New contacts imported</p>
              <p className="text-xs text-gray-500">25 contacts added to your contact list</p>
            </div>
            <span className="text-xs text-gray-400">2 hours ago</span>
          </div>
          
          <div className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <span className="text-purple-600">📢</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Campaign completed</p>
              <p className="text-xs text-gray-500">Marketing campaign sent to 150 recipients</p>
            </div>
            <span className="text-xs text-gray-400">1 day ago</span>
          </div>
        </div>
      </div>
    </div>
  );
}


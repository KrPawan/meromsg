import React, { useState, useEffect } from 'react';
import MediaUpload from './media-upload.component';

export default function CampaignManager({ onStatsUpdate }) {
  const [campaigns, setCampaigns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    message: '',
    type: 'text',
    mediaUrl: '',
    scheduledAt: '',
    deviceId: '',
    contactIds: [],
    groupIds: []
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [campaignsRes, contactsRes, groupsRes, devicesRes] = await Promise.all([
        fetch('/api/whatsapp/campaigns'),
        fetch('/api/whatsapp/contacts'),
        fetch('/api/whatsapp/groups?withContacts=true'),
        fetch('/api/whatsapp/devices')
      ]);

      if (campaignsRes.ok) setCampaigns(await campaignsRes.json());
      if (contactsRes.ok) setContacts(await contactsRes.json());
      if (groupsRes.ok) {
        const groupsData = await groupsRes.json();
        setGroups(groupsData);
      }
      if (devicesRes.ok) setDevices(await devicesRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isEditing = !!editingCampaign;

    try {
      const response = await fetch('/api/whatsapp/campaigns', {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          id: editingCampaign?.id
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (isEditing) {
          setCampaigns(campaigns.map(c => c.id === result.id ? result : c));
        } else {
          setCampaigns([result, ...campaigns]);
        }
        resetForm();
        onStatsUpdate?.();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to save campaign');
      }
    } catch (error) {
      console.error('Error saving campaign:', error);
      alert('Failed to save campaign');
    }
  };

  const sendCampaignNow = async (campaignId) => {
    if (!confirm('Are you sure you want to send this campaign now? This action cannot be undone.')) return;

    try {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'campaign',
          campaignId,
          deviceId: campaigns.find(c => c.id === campaignId)?.deviceId,
          message: campaigns.find(c => c.id === campaignId)?.message,
          mediaUrl: campaigns.find(c => c.id === campaignId)?.mediaUrl
        }),
      });

      if (response.ok) {
        const result = await response.json();
        alert(`Campaign sent successfully! ${result.summary.successful} messages sent, ${result.summary.failed} failed.`);
        fetchData(); // Refresh data to show updated status
        onStatsUpdate?.();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to send campaign');
      }
    } catch (error) {
      console.error('Error sending campaign:', error);
      alert('Failed to send campaign');
    }
  };

  const deleteCampaign = async (id) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return;

    try {
      const response = await fetch('/api/whatsapp/campaigns', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setCampaigns(campaigns.filter(c => c.id !== id));
        onStatsUpdate?.();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete campaign');
      }
    } catch (error) {
      console.error('Error deleting campaign:', error);
        alert('Failed to delete campaign');
    }
  };

  const editCampaign = (campaign) => {
    setEditingCampaign(campaign);
    setFormData({
      name: campaign.name,
      message: campaign.message,
      type: campaign.type,
      mediaUrl: campaign.mediaUrl || '',
      scheduledAt: campaign.scheduledAt ? new Date(campaign.scheduledAt).toISOString().slice(0, 16) : '',
      deviceId: campaign.deviceId,
      contactIds: [],
      groupIds: []
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      message: '',
      type: 'text',
      mediaUrl: '',
      scheduledAt: '',
      deviceId: '',
      contactIds: [],
      groupIds: []
    });
    setEditingCampaign(null);
    setShowAddModal(false);
    setShowEditModal(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'running':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'paused':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'draft':
        return '📝';
      case 'scheduled':
        return '⏰';
      case 'running':
        return '▶️';
      case 'completed':
        return '✅';
      case 'paused':
        return '⏸️';
      case 'cancelled':
        return '❌';
      default:
        return '❓';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Section */}
      <div className="text-center space-y-3 sm:space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 rounded-2xl shadow-lg">
          <span className="text-xl sm:text-2xl">📢</span>
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Message Campaigns
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-2 px-4">
            Create and manage bulk messaging campaigns with ease
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass p-3 sm:p-6 rounded-2xl text-center">
          <div className="text-xl sm:text-3xl font-bold text-green-600 dark:text-green-400">{campaigns.length}</div>
          <div className="text-xs sm:text-base text-gray-600 dark:text-gray-400">Total Campaigns</div>
        </div>
        <div className="glass p-3 sm:p-6 rounded-2xl text-center">
          <div className="text-xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {campaigns.filter(c => c.status === 'completed').length}
          </div>
          <div className="text-xs sm:text-base text-gray-600 dark:text-gray-400">Completed</div>
        </div>
        <div className="glass p-3 sm:p-6 rounded-2xl text-center">
          <div className="text-xl sm:text-3xl font-bold text-yellow-600 dark:text-yellow-400">
            {campaigns.filter(c => c.status === 'running').length}
          </div>
          <div className="text-xs sm:text-base text-gray-600 dark:text-gray-400">Running</div>
        </div>
        <div className="glass p-3 sm:p-6 rounded-2xl text-center">
          <div className="text-xl sm:text-3xl font-bold text-red-600 dark:text-red-400">
            {campaigns.filter(c => c.status === 'cancelled').length}
          </div>
          <div className="text-xs sm:text-base text-gray-600 dark:text-gray-400">Cancelled</div>
        </div>
      </div>

      {/* Action Button */}
      <div className="text-center">
        <button
          onClick={() => setShowAddModal(true)}
          className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white rounded-2xl hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl active:scale-95"
        >
          <span className="text-base sm:text-lg font-semibold">+ Create New Campaign</span>
        </button>
      </div>

      {/* Campaigns List */}
      {campaigns.length === 0 ? (
        <div className="glass text-center py-16 rounded-2xl">
          <div className="text-8xl mb-6">📢</div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">No campaigns created yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
            Start your first campaign to reach multiple contacts at once
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105"
          >
            Create Your First Campaign
          </button>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="glass p-4 sm:p-6 rounded-2xl hover:shadow-lg transition-all duration-300">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 sm:mb-6 space-y-3 sm:space-y-0">
                <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                    <span className="text-lg sm:text-xl">📢</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white truncate">{campaign.name} 
                    {campaign.scheduledAt && (() => {
                      const scheduledDate = new Date(campaign.scheduledAt);
                      const now = new Date();
                      const isFuture = scheduledDate > now;
                      const dateColor = isFuture
                        ? "text-green-600 dark:text-green-400"
                        : "text-gray-500 dark:text-gray-400";
                      return (
                        <span className={`text-xs pl-3 sm:text-sm ${dateColor}`}>
                          <span className="inline-flex items-center">
                            <svg className="w-4 h-4 mr-1 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
                              <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                              <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                              <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                            </svg>
                            {scheduledDate.toLocaleString()}
                          </span>
                        </span>
                      );
                    })()}
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                      {campaign.type} • {campaign.totalRecipients} recipients
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                  <span className={`px-3 py-2 text-xs sm:text-sm font-medium rounded-full ${getStatusColor(campaign.status)} text-center`}>
                    {getStatusIcon(campaign.status)} {campaign.status}
                  </span>
                  <div className="flex space-x-2">
                    {campaign.status === 'draft' && (
                      <button
                        onClick={() => sendCampaignNow(campaign.id)}
                        className="px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors font-medium active:scale-95"
                      >
                        Send Now
                      </button>
                    )}
                    <button
                      onClick={() => editCampaign(campaign)}
                      className="px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors font-medium active:scale-95"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteCampaign(campaign.id)}
                      className="px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors font-medium active:scale-95"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-4 sm:mb-6">
                <p className="text-sm sm:text-lg text-gray-700 dark:text-gray-300">{campaign.message}</p>
                {campaign.mediaUrl && (
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2 truncate">Media: {campaign.mediaUrl}</p>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 text-xs sm:text-sm">
                <div className="text-center">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">Device</span>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {devices.find(d => d.deviceId === campaign.deviceId)?.deviceName || 'Unknown'}
                  </p>
                </div>
                <div className="text-center">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">Sent</span>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {campaign.sentCount} / {campaign.totalRecipients}
                  </p>
                </div>
                <div className="text-center">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">Failed</span>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">{campaign.failedCount}</p>
                </div>
                <div className="text-center">
                  <span className="font-semibold text-gray-700 dark:text-gray-300">Created</span>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {new Date(campaign.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Campaign Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass p-8 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {editingCampaign ? 'Edit Campaign' : 'Create New Campaign'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {editingCampaign ? 'Update your campaign details' : 'Set up a new bulk messaging campaign'}
              </p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Campaign Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                    placeholder="Enter campaign name..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Message Type *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="text">Text Message</option>
                    <option value="media">Media Message</option>
                    <option value="template">Template Message</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Message *
                </label>
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows="4"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                  placeholder="Enter your message here..."
                />
              </div>
              
              {formData.type === 'media' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Media
                  </label>
                  <MediaUpload
                    onMediaSelect={(url) => setFormData({...formData, mediaUrl: url})}
                    currentMediaUrl={formData.mediaUrl}
                  />
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    WhatsApp Device *
                  </label>
                  <select
                    required
                    value={formData.deviceId}
                    onChange={(e) => setFormData({...formData, deviceId: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                  >
                    <option value="">Select a device</option>
                    {devices.filter(d => d.status === 'connected').map(device => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.deviceName} ({device.phoneNumber || 'No phone'})
                      </option>
                    ))}
                  </select>
                  {devices.filter(d => d.status === 'connected').length === 0 && (
                    <p className="text-sm text-red-600 dark:text-red-400 mt-2">
                      ⚠️ No connected devices found. Please go to "WhatsApp Devices" tab to connect a device first.
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Schedule (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.scheduledAt}
                    onChange={(e) => setFormData({...formData, scheduledAt: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
                  Select Recipients
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Individual Contacts</label>
                    <select
                      multiple
                      value={formData.contactIds}
                      onChange={(e) => setFormData({
                        ...formData, 
                        contactIds: Array.from(e.target.selectedOptions, option => parseInt(option.value))
                      })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                      size="4"
                    >
                      {contacts.map(contact => (
                        <option key={contact.id} value={contact.id}>
                          {contact.name} ({contact.phone})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Contact Groups</label>
                    <select
                      multiple
                      value={formData.groupIds}
                      onChange={(e) => setFormData({
                        ...formData, 
                        groupIds: Array.from(e.target.selectedOptions, option => parseInt(option.value))
                      })}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
                      size="4"
                    >
                      {groups.map(group => {
                        const contactCount = group.Contacts ? group.Contacts.length : 0;
                        return (
                          <option key={group.id} value={group.id}>
                            {group.name} ({contactCount} contacts)
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 text-center">
                  Hold Ctrl/Cmd to select multiple. At least one contact or group must be selected.
                </p>
              </div>
              
              <div className="flex space-x-4 pt-6">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-6 py-3 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!formData.name || !formData.message || !formData.deviceId || 
                           (formData.contactIds.length === 0 && formData.groupIds.length === 0)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                >
                  {editingCampaign ? 'Update Campaign' : 'Create Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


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
        return 'bg-gray-100 text-gray-800';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'running':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'paused':
        return 'bg-orange-100 text-orange-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Message Campaigns</h2>
          <p className="text-gray-600">Create and manage bulk messaging campaigns</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          New Campaign
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <div className="text-6xl mb-4">📢</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No campaigns created</h3>
          <p className="text-gray-500 mb-4">Create your first campaign to start sending bulk messages</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create Your First Campaign
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 text-xl">📢</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{campaign.name}</h3>
                    <p className="text-sm text-gray-500">
                      {campaign.type} • {campaign.totalRecipients} recipients
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(campaign.status)}`}>
                    {getStatusIcon(campaign.status)} {campaign.status}
                  </span>
                  {campaign.status === 'draft' && (
                    <button
                      onClick={() => sendCampaignNow(campaign.id)}
                      className="px-2 py-1 text-xs text-green-600 hover:bg-green-50 rounded-md transition-colors"
                    >
                      Send Now
                    </button>
                  )}
                  <button
                    onClick={() => editCampaign(campaign)}
                    className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteCampaign(campaign.id)}
                    className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-700">{campaign.message}</p>
                {campaign.mediaUrl && (
                  <p className="text-sm text-gray-500 mt-1">Media: {campaign.mediaUrl}</p>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">Device:</span>
                  <p>{devices.find(d => d.deviceId === campaign.deviceId)?.deviceName || 'Unknown'}</p>
                </div>
                <div>
                  <span className="font-medium">Sent:</span>
                  <p>{campaign.sentCount} / {campaign.totalRecipients}</p>
                </div>
                <div>
                  <span className="font-medium">Failed:</span>
                  <p>{campaign.failedCount}</p>
                </div>
                <div>
                  <span className="font-medium">Created:</span>
                  <p>{new Date(campaign.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {campaign.scheduledAt && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">
                    📅 Scheduled for: {new Date(campaign.scheduledAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Campaign Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingCampaign ? 'Edit Campaign' : 'Create New Campaign'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Campaign Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message Type *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="text">Text Message</option>
                    <option value="media">Media Message</option>
                    <option value="template">Template Message</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message *
                </label>
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your message here..."
                />
              </div>
              
              {formData.type === 'media' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Media
                  </label>
                  <MediaUpload
                    onMediaSelect={(url) => setFormData({...formData, mediaUrl: url})}
                    currentMediaUrl={formData.mediaUrl}
                  />
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    WhatsApp Device *
                  </label>
                  <select
                    required
                    value={formData.deviceId}
                    onChange={(e) => setFormData({...formData, deviceId: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a device</option>
                    {devices.filter(d => d.status === 'connected').map(device => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.deviceName} ({device.phoneNumber || 'No phone'})
                      </option>
                    ))}
                  </select>
                  {devices.filter(d => d.status === 'connected').length === 0 && (
                    <p className="text-xs text-red-600 mt-1">
                      ⚠️ No connected devices found. Please go to "WhatsApp Devices" tab to connect a device first.
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Schedule (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.scheduledAt}
                    onChange={(e) => setFormData({...formData, scheduledAt: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Recipients
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Individual Contacts</label>
                    <select
                      multiple
                      value={formData.contactIds}
                      onChange={(e) => setFormData({
                        ...formData, 
                        contactIds: Array.from(e.target.selectedOptions, option => parseInt(option.value))
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    <label className="block text-xs font-medium text-gray-600 mb-1">Contact Groups</label>
                    <select
                      multiple
                      value={formData.groupIds}
                      onChange={(e) => setFormData({
                        ...formData, 
                        groupIds: Array.from(e.target.selectedOptions, option => parseInt(option.value))
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                <p className="text-xs text-gray-500 mt-1">
                  Hold Ctrl/Cmd to select multiple. At least one contact or group must be selected.
                </p>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!formData.name || !formData.message || !formData.deviceId || 
                           (formData.contactIds.length === 0 && formData.groupIds.length === 0)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {editingCampaign ? 'Update' : 'Create'} Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


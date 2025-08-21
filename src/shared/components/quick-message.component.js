import React, { useState, useEffect } from 'react';
import MediaUpload from './media-upload.component';
import MessageTemplates from './message-templates.component';

export default function QuickMessage({ onMessageSent }) {
  const [contacts, setContacts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [messageType, setMessageType] = useState('individual');
  const [formData, setFormData] = useState({
    deviceId: '',
    message: '',
    mediaUrl: '',
    phoneNumbers: [],
    contactIds: [],
    groupIds: [],
    campaignId: ''
  });
  const [phoneInput, setPhoneInput] = useState('');
  const [results, setResults] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [contactsRes, groupsRes, campaignsRes, devicesRes] = await Promise.all([
        fetch('/api/whatsapp/contacts'),
        fetch('/api/whatsapp/groups'),
        fetch('/api/whatsapp/campaigns'),
        fetch('/api/whatsapp/devices')
      ]);

      if (contactsRes.ok) setContacts(await contactsRes.json());
      if (groupsRes.ok) setGroups(await groupsRes.json());
      if (campaignsRes.ok) setCampaigns(await campaignsRes.json());
      if (devicesRes.ok) setDevices(await devicesRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const addPhoneNumber = () => {
    if (phoneInput.trim() && !formData.phoneNumbers.includes(phoneInput.trim())) {
      setFormData({
        ...formData,
        phoneNumbers: [...formData.phoneNumbers, phoneInput.trim()]
      });
      setPhoneInput('');
    }
  };

  const removePhoneNumber = (phone) => {
    setFormData({
      ...formData,
      phoneNumbers: formData.phoneNumbers.filter(p => p !== phone)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.deviceId || !formData.message) {
      alert('Device and message are required');
      return;
    }

    // Validate based on message type
    switch (messageType) {
      case 'individual':
        if (formData.phoneNumbers.length === 0) {
          alert('Please add at least one phone number');
          return;
        }
        break;
      case 'contacts':
        if (formData.contactIds.length === 0) {
          alert('Please select at least one contact');
          return;
        }
        break;
      case 'group':
        if (formData.groupIds.length === 0) {
          alert('Please select at least one group');
          return;
        }
        break;
      case 'campaign':
        if (!formData.campaignId) {
          alert('Please select a campaign');
          return;
        }
        break;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: messageType,
          ...formData
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setResults(result);
        onMessageSent?.(result);
        
        // Reset form for individual messages
        if (messageType === 'individual') {
          setFormData({
            ...formData,
            message: '',
            mediaUrl: '',
            phoneNumbers: []
          });
        }
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      deviceId: '',
      message: '',
      mediaUrl: '',
      phoneNumbers: [],
      contactIds: [],
      groupIds: [],
      campaignId: ''
    });
    setResults(null);
  };

  const connectedDevices = devices.filter(d => d.status === 'connected');

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Message Sender</h3>
        <p className="text-sm text-gray-600">Send messages to individuals, groups, or run campaigns</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Message Type Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message Type
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              { value: 'individual', label: 'Individual', icon: '📱' },
              { value: 'contacts', label: 'Contacts', icon: '👥' },
              { value: 'group', label: 'Groups', icon: '👨‍👩‍👧‍👦' },
              { value: 'campaign', label: 'Campaign', icon: '📢' }
            ].map(type => (
              <button
                key={type.value}
                type="button"
                onClick={() => setMessageType(type.value)}
                className={`p-3 text-center rounded-lg border transition-colors ${
                  messageType === type.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="text-2xl mb-1">{type.icon}</div>
                <div className="text-xs font-medium">{type.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Device Selection */}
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
            {connectedDevices.map(device => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.deviceName} ({device.phoneNumber || 'No phone'})
              </option>
            ))}
          </select>
          {connectedDevices.length === 0 && (
            <p className="text-xs text-red-600 mt-1">
              ⚠️ No connected devices found. Please go to "WhatsApp Devices" tab to connect a device first.
            </p>
          )}
        </div>

        {/* Message Content */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Message *
          </label>
          <div className="space-y-3">
            <textarea
              required
              value={formData.message}
              onChange={(e) => setFormData({...formData, message: e.target.value})}
              rows="4"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your message here..."
            />
            <MessageTemplates
              onTemplateSelect={(content) => setFormData({...formData, message: content})}
              currentMessage={formData.message}
            />
          </div>
        </div>

        {/* Media Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Media (Optional)
          </label>
          <MediaUpload
            onMediaSelect={(url) => setFormData({...formData, mediaUrl: url})}
            currentMediaUrl={formData.mediaUrl}
          />
        </div>

        {/* Dynamic Fields Based on Message Type */}
        {messageType === 'individual' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Numbers *
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Enter phone number"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={addPhoneNumber}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Add
              </button>
            </div>
            {formData.phoneNumbers.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.phoneNumbers.map((phone, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {phone}
                    <button
                      type="button"
                      onClick={() => removePhoneNumber(phone)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {messageType === 'contacts' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Contacts *
            </label>
            <select
              multiple
              required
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
            <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
          </div>
        )}

        {messageType === 'group' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Groups *
            </label>
            <select
              multiple
              required
              value={formData.groupIds}
              onChange={(e) => setFormData({
                ...formData, 
                groupIds: Array.from(e.target.selectedOptions, option => parseInt(option.value))
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              size="4"
            >
              {groups.map(group => (
                <option key={group.id} value={group.id}>
                  {group.name} ({group.Contacts ? group.Contacts.length : 0} contacts)
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
          </div>
        )}

        {messageType === 'campaign' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Campaign *
            </label>
            <select
              required
              value={formData.campaignId}
              onChange={(e) => setFormData({...formData, campaignId: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a campaign</option>
              {campaigns.filter(c => c.status === 'draft' || c.status === 'scheduled').map(campaign => (
                <option key={campaign.id} value={campaign.id}>
                  {campaign.name} ({campaign.totalRecipients} recipients)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={resetForm}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        </div>
      </form>

      {/* Results Display */}
      {results && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Message Results</h4>
          <div className="text-sm text-gray-600 mb-3">
            {results.message}
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-white p-3 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{results.summary.total}</div>
              <div className="text-xs text-gray-500">Total</div>
            </div>
            <div className="bg-white p-3 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{results.summary.successful}</div>
              <div className="text-xs text-gray-500">Successful</div>
            </div>
            <div className="bg-white p-3 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{results.summary.failed}</div>
              <div className="text-xs text-gray-500">Failed</div>
            </div>
          </div>
          
          {results.results && results.results.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm text-blue-600 hover:text-blue-800">
                View detailed results
              </summary>
              <div className="mt-2 max-h-40 overflow-y-auto">
                {results.results.map((result, index) => (
                  <div key={index} className="text-xs p-2 bg-white rounded border mb-1">
                    <div className="flex justify-between items-center">
                      <span>{result.phone || result.name || 'Unknown'}</span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        result.success 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {result.success ? '✓' : '✗'}
                      </span>
                    </div>
                    {!result.success && (
                      <div className="text-red-600 mt-1">{result.error}</div>
                    )}
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}

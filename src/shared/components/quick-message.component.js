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
        fetch('/api/whatsapp/groups?withContacts=true'),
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

        // Show success message
        alert(`Message sent successfully! ${result.summary?.successful || 1} message(s) delivered.`);
      } else {
        const error = await response.json();
        alert(`Failed to send message: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      alert(`Failed to send message: ${error.message}`);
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header - Premium Glassmorphism */}
        <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl shadow-2xl mb-8 overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 dark:from-green-700 dark:via-emerald-700 dark:to-teal-700 p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-white/20 dark:bg-gray-700/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30 dark:border-gray-600/30 shadow-lg">
                  <span className="text-3xl">💬</span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">Quick Message Sender</h1>
                  <p className="text-green-100 dark:text-green-200 text-lg">Send messages to individuals, groups, or run campaigns</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button className="w-12 h-12 bg-white/20 dark:bg-gray-700/20 backdrop-blur-sm rounded-xl flex items-center justify-center hover:bg-white/30 dark:hover:bg-gray-600/30 transition-all duration-300 border border-white/30 dark:border-gray-600/30 shadow-lg hover:scale-105">
                  <span className="text-xl">⚙️</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Message Type Selection - Premium Tabs */}
            <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl p-8 shadow-2xl">
              <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-6">
                Message Type
              </label>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { value: 'individual', label: 'Individual', icon: '📱', color: 'from-green-500 to-green-600' },
                  { value: 'contacts', label: 'Contacts', icon: '👥', color: 'from-emerald-500 to-emerald-600' },
                  { value: 'group', label: 'Groups', icon: '👨‍👩‍👧‍👦', color: 'from-teal-500 to-teal-600' },
                  { value: 'campaign', label: 'Campaign', icon: '📢', color: 'from-lime-500 to-lime-600' }
                ].map(type => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setMessageType(type.value)}
                    className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-500 transform hover:scale-105 ${
                      messageType === type.value
                        ? 'bg-gradient-to-br ' + type.color + ' text-white shadow-xl'
                        : 'bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm text-gray-700 dark:text-gray-200 hover:bg-white/80 dark:hover:bg-gray-600/80 border border-white/40 dark:border-gray-500/40'
                    }`}
                  >
                    <div className="text-center space-y-3">
                      <div className={`text-4xl transition-transform duration-300 group-hover:scale-110 ${
                        messageType === type.value ? 'animate-pulse' : ''
                      }`}>
                        {type.icon}
                      </div>
                      <div className="font-semibold text-sm">{type.label}</div>
                    </div>
                    {messageType === type.value && (
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Device & Phone Selection Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Device Selection - Premium Glassmorphism */}
              <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl p-8 shadow-2xl">
                <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  WhatsApp Device *
                </label>
                <select
                  required
                  value={formData.deviceId}
                  onChange={(e) => setFormData({...formData, deviceId: e.target.value})}
                  className="w-full px-6 py-4 border border-white/40 dark:border-gray-500/40 rounded-2xl focus:outline-none focus:ring-4 focus:ring-green-500/30 focus:border-green-500 bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm text-gray-800 dark:text-white font-medium transition-all duration-300 hover:bg-white/80 dark:hover:bg-gray-600/80"
                >
                  <option value="">Select a device</option>
                  {connectedDevices.map(device => (
                    <option key={device.deviceId} value={device.deviceId}>
                      {device.deviceName} ({device.phoneNumber || 'No phone'})
                    </option>
                  ))}
                </select>
                {connectedDevices.length === 0 && (
                  <div className="mt-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl">
                    <div className="flex items-center space-x-3">
                      <span className="text-amber-600 dark:text-amber-400 text-xl">⚠️</span>
                      <p className="text-amber-800 dark:text-amber-200 font-medium">
                        No connected devices found. Please go to "WhatsApp Devices" tab to connect a device first.
                      </p>
                    </div>
                  </div>
                )}
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 font-medium">* The Message will be sent from the selected device.</p>
              </div>

              {/* Phone Numbers - Premium Glassmorphism */}
              {messageType === 'individual' && (
                <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-2xl p-6 shadow-xl">
                  <label className="block text-base font-semibold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    Phone Numbers *
                  </label>
                  <div className="flex gap-3 mb-3">
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="Enter phone number"
                      className="flex-1 px-4 py-3 border border-white/40 dark:border-gray-500/40 rounded-xl focus:outline-none focus:ring-3 focus:ring-green-500/30 focus:border-green-500 bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm text-gray-800 dark:text-white font-medium transition-all duration-300 hover:bg-white/80 dark:hover:bg-gray-600/80 text-sm"
                    />
                    <button
                      type="button"
                      onClick={addPhoneNumber}
                      className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Add
                    </button>
                  </div>
                  {formData.phoneNumbers.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.phoneNumbers.map((phone, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 text-green-800 dark:text-green-200 rounded-xl text-sm font-medium border border-green-200 dark:border-green-600 shadow-sm"
                        >
                          <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {phone}
                          <button
                            type="button"
                            onClick={() => removePhoneNumber(phone)}
                            className="w-5 h-5 bg-green-200 dark:bg-green-700 rounded-full flex items-center justify-center hover:bg-green-300 dark:hover:bg-green-600 transition-all duration-200 hover:scale-110 text-green-700 dark:text-green-300 hover:text-green-800 dark:hover:text-green-200"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/*  */}
   {/* Contact/Group/Campaign Selection */}
   {messageType === 'contacts' && (
              <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl p-8 shadow-2xl">
                <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-4">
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
                  className="w-full px-6 py-4 border border-white/40 dark:border-gray-500/40 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/30 focus:border-emerald-500 bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm text-gray-800 dark:text-white font-medium"
                  size="4"
                >
                  {contacts.map(contact => (
                    <option key={contact.id} value={contact.id}>
                      {contact.name} ({contact.phone})
                    </option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 font-medium">Hold Ctrl/Cmd to select multiple</p>
              </div>
            )}

            {messageType === 'group' && (
              <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl p-8 shadow-2xl">
                <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-4">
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
                  className="w-full px-6 py-4 border border-white/40 dark:border-gray-500/40 rounded-2xl focus:outline-none focus:ring-4 focus:ring-teal-500/30 focus:border-teal-500 bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm text-gray-800 dark:text-white font-medium"
                  size="4"
                >
                  {groups.map(group => (
                    <option key={group.id} value={group.id}>
                      {group.name} ({group.contactCount !== undefined ? group.contactCount : (group.Contacts ? group.Contacts.length : 0)} contacts)
                    </option>
                  ))}
                </select>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 font-medium">Hold Ctrl/Cmd to select multiple</p>
              </div>
            )}

            {messageType === 'campaign' && (
              <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl p-8 shadow-2xl">
                <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  Select Campaign *
                </label>
                <select
                  required
                  value={formData.campaignId}
                  onChange={(e) => setFormData({...formData, campaignId: e.target.value})}
                  className="w-full px-6 py-4 border border-white/40 dark:border-gray-500/40 rounded-2xl focus:outline-none focus:ring-4 focus:ring-lime-500/30 focus:border-lime-500 bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm text-gray-800 dark:text-white font-medium"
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

              {/*  */}
            </div>

            {/* Message & Media Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Message Content - Premium Glassmorphism */}
              <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl p-8 shadow-2xl">
                <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  Message *
                </label>
                <div className="space-y-6">
                  <textarea
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    rows="6"
                    className="w-full px-6 py-4 border border-white/40 dark:border-gray-500/40 rounded-2xl focus:outline-none focus:ring-4 focus:ring-green-500/30 focus:border-green-500 bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm text-gray-800 dark:text-white font-medium resize-none transition-all duration-300 hover:bg-white/80 dark:hover:bg-gray-600/80"
                    placeholder="Type your message here..."
                  />
                  <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  Media (Optional)
                </label>
                <div className="space-y-4">
                  <div className="flex-1">
                    <MediaUpload
                      onMediaSelect={(url) => setFormData({...formData, mediaUrl: url})}
                      currentMediaUrl={formData.mediaUrl}
                    />
                  </div>
                  {formData.mediaUrl && (
                    <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-700 rounded-2xl">
                      <div className="flex items-center space-x-3">
                        <span className="text-green-600 dark:text-green-400 font-medium">Selected:</span>
                        <span className="text-green-800 dark:text-green-200 font-semibold">{formData.mediaUrl}</span>
                      </div>
                    </div>
                  )}
                </div>
                 
                </div>
              </div>

              {/* Media Upload - Premium Glassmorphism */}
              <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl p-8 shadow-2xl">
                 {/* Message Templates */}
                 <label className="block text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  Message Templates
                </label>
                 <div className="border-t border-white/30 dark:border-gray-500/30 pt-6">
                    <MessageTemplates
                      onTemplateSelect={(content) => {
                        // Instead of sending, just set the message field
                        setFormData(prev => ({ ...prev, message: content }));
                      }}
                      currentMessage={formData.message}
                    />
                  </div>
              </div>
            </div>

         
            {/* Submit Buttons - Premium Glassmorphism */}
            <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl p-8 shadow-2xl">
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <button
                  type="button"
                  onClick={resetForm}
                  className="w-full sm:w-auto px-12 py-4 text-gray-700 dark:text-gray-300 border border-white/40 dark:border-gray-500/40 rounded-2xl hover:bg-white/40 dark:hover:bg-gray-700/40 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-12 py-4 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white rounded-2xl hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-300 font-bold shadow-xl hover:shadow-2xl transform hover:scale-105 disabled:transform-none"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-3">
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Sending...</span>
                    </div>
                  ) : (
                    'Send Message'
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Results Display - Premium Glassmorphism */}
          {results && (
            <div className="backdrop-blur-xl bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-600/30 rounded-3xl p-8 shadow-2xl">
              <h4 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center space-x-3">
                <span className="text-green-500 text-3xl">✓</span>
                <span>Message Results</span>
              </h4>
              <div className="text-lg text-gray-700 dark:text-gray-300 mb-6 font-medium">
                {results.message}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div className="backdrop-blur-sm bg-white/40 dark:bg-gray-700/40 p-6 rounded-2xl border border-white/30 dark:border-gray-500/30 shadow-lg">
                  <div className="text-4xl font-bold text-gray-800 dark:text-white mb-2">{results.summary.total}</div>
                  <div className="text-gray-600 dark:text-gray-400 font-semibold">Total</div>
                </div>
                <div className="backdrop-blur-sm bg-white/40 dark:bg-gray-700/40 p-6 rounded-2xl border border-white/30 dark:border-gray-500/30 shadow-lg">
                  <div className="text-4xl font-bold text-green-600 mb-2">{results.summary.successful}</div>
                  <div className="text-gray-600 dark:text-gray-400 font-semibold">Successful</div>
                </div>
                <div className="backdrop-blur-sm bg-white/40 dark:bg-gray-700/40 p-6 rounded-2xl border border-white/30 dark:border-gray-500/30 shadow-lg">
                  <div className="text-4xl font-bold text-red-600 mb-2">{results.summary.failed}</div>
                  <div className="text-gray-600 dark:text-gray-400 font-semibold">Failed</div>
                </div>
              </div>
              
              {results.results && results.results.length > 0 && (
                <details className="mt-8">
                  <summary className="cursor-pointer text-lg text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 font-bold text-center">
                    View detailed results
                  </summary>
                  <div className="mt-6 max-h-60 overflow-y-auto space-y-3">
                    {results.results.map((result, index) => (
                      <div key={index} className="p-4 bg-white/40 dark:bg-gray-700/40 backdrop-blur-sm rounded-2xl border border-white/30 dark:border-gray-500/30 shadow-md">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-gray-800 dark:text-white">{result.phone || result.name || 'Unknown'}</span>
                          <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                            result.success 
                              ? 'bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-600' 
                              : 'bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-900/20 dark:to-pink-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-600'
                          }`}>
                            {result.success ? '✓ Delivered' : '✗ Failed'}
                          </span>
                        </div>
                        {!result.success && (
                          <div className="text-red-600 dark:text-red-400 mt-3 text-sm font-medium">{result.error}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

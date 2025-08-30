import React, { useState, useEffect, useCallback } from 'react';

export default function WhatsAppDevices({ onStatsUpdate }) {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDeviceName, setNewDeviceName] = useState('');
  const [addingDevice, setAddingDevice] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState(null);
  const [selectedDevices, setSelectedDevices] = useState(new Set());
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [autoReconnectEnabled, setAutoReconnectEnabled] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Auto-refresh devices every 3 seconds to catch QR code updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading && !addingDevice) {
        fetchDevices();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [loading, addingDevice]);

  useEffect(() => {
    fetchDevices();
    checkAutoReconnectStatus();
  }, []);

  const checkAutoReconnectStatus = async () => {
    try {
      const response = await fetch('/api/whatsapp/auto-reconnect');
      if (response.ok) {
        const data = await response.json();
        setAutoReconnectEnabled(data.autoReconnectEnabled);
      }
    } catch (error) {
      console.error('Error checking auto-reconnect status:', error);
    }
  };

  const toggleAutoReconnect = async () => {
    try {
      const response = await fetch('/api/whatsapp/auto-reconnect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ enabled: !autoReconnectEnabled }),
      });

      if (response.ok) {
        const data = await response.json();
        setAutoReconnectEnabled(data.autoReconnectEnabled);
        alert(data.message);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update auto-reconnect setting');
      }
    } catch (error) {
      console.error('Error toggling auto-reconnect:', error);
      alert('Failed to update auto-reconnect setting');
    }
  };

  const fetchDevices = useCallback(async () => {
    try {
      setRefreshing(true);
      const response = await fetch('/api/whatsapp/devices');
      if (response.ok) {
        const data = await response.json();
        setDevices(data);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, []);

  const addDevice = async () => {
    if (!newDeviceName.trim()) return;

    try {
      setAddingDevice(true);
      const response = await fetch('/api/whatsapp/devices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceName: newDeviceName.trim() }),
      });

      if (response.ok) {
        const newDevice = await response.json();
        setDevices([newDevice, ...devices]);
        setNewDeviceName('');
        setShowAddModal(false);
        onStatsUpdate?.();
        
        // Force immediate refresh to show QR code
        setTimeout(() => {
          fetchDevices();
        }, 1000);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to add device');
      }
    } catch (error) {
      console.error('Error adding device:', error);
      alert('Failed to add device');
    } finally {
      setAddingDevice(false);
    }
  };

  const disconnectDevice = async (deviceId) => {
    if (!confirm('Are you sure you want to disconnect this device?')) return;

    try {
      const response = await fetch('/api/whatsapp/devices', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceId }),
      });

      if (response.ok) {
        setDevices(devices.filter(device => device.deviceId !== deviceId));
        onStatsUpdate?.();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to disconnect device');
      }
    } catch (error) {
      console.error('Error disconnecting device:', error);
      alert('Failed to disconnect device');
    }
  };

  const reconnectDevice = async (deviceId) => {
    if (!confirm('Are you sure you want to reconnect this device? This may take a few moments.')) return;

    try {
      const response = await fetch('/api/whatsapp/devices/reconnect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceId }),
      });

      if (response.ok) {
        fetchDevices();
        alert('Device reconnection initiated. Please wait a moment for the connection to establish.');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to reconnect device');
      }
    } catch (error) {
      console.error('Error reconnecting device:', error);
      alert('Failed to reconnect device');
    }
  };

  const getDebugInfo = async () => {
    try {
      const response = await fetch('/api/whatsapp/debug');
      if (response.ok) {
        const debugInfo = await response.json();
        console.log('WhatsApp Debug Info:', debugInfo);
        
        const summary = debugInfo.summary;
        const deviceDetails = debugInfo.deviceStatuses.map(d => 
          `${d.deviceName}: DB=${d.databaseStatus}, Client=${d.hasActiveClient}`
        ).join('\n');
        
        alert(`Debug Info:\n\nSummary:\n- Total Devices: ${summary.totalDevices}\n- Connected (DB): ${summary.connectedDevices}\n- Active Clients: ${summary.devicesWithActiveClients}\n\nDevice Details:\n${deviceDetails}\n\nCheck console for full debug info.`);
      } else {
        const error = await response.json();
        alert('Failed to get debug info: ' + error.error);
      }
    } catch (error) {
      console.error('Error getting debug info:', error);
      alert('Failed to get debug info');
    }
  };

  const confirmDelete = (device) => {
    setDeviceToDelete(device);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deviceToDelete) return;

    try {
      const response = await fetch('/api/whatsapp/devices', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceId: deviceToDelete.deviceId }),
      });

      if (response.ok) {
        setDevices(devices.filter(device => device.deviceId !== deviceToDelete.deviceId));
        onStatsUpdate?.();
        setShowDeleteModal(false);
        setDeviceToDelete(null);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete device');
      }
    } catch (error) {
      console.error('Error deleting device:', error);
      alert('Failed to delete device');
    }
  };

  const toggleDeviceSelection = (deviceId) => {
    const newSelected = new Set(selectedDevices);
    if (newSelected.has(deviceId)) {
      newSelected.delete(deviceId);
    } else {
      newSelected.add(deviceId);
    }
    setSelectedDevices(newSelected);
  };

  const selectAllDevices = () => {
    setSelectedDevices(new Set(devices.map(d => d.deviceId)));
  };

  const clearSelection = () => {
    setSelectedDevices(new Set());
  };

  const handleBulkDelete = async () => {
    if (selectedDevices.size === 0) return;

    try {
      const deletePromises = Array.from(selectedDevices).map(deviceId =>
        fetch('/api/whatsapp/devices', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deviceId })
        })
      );

      const responses = await Promise.all(deletePromises);
      const allSuccessful = responses.every(r => r.ok);

      if (allSuccessful) {
        setDevices(devices.filter(device => !selectedDevices.has(device.deviceId)));
        setSelectedDevices(new Set());
        setShowBulkDeleteModal(false);
        onStatsUpdate?.();
        alert(`Successfully deleted ${selectedDevices.size} device(s)`);
      } else {
        alert('Some devices could not be deleted. Please try again.');
      }
    } catch (error) {
      console.error('Error bulk deleting devices:', error);
      alert('Failed to delete devices');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'connecting':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'reconnecting':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'qr_ready':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'disconnected':
        return 'bg-slate-50 text-slate-700 border-slate-200';
      case 'error':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected':
        return '🟢';
      case 'connecting':
        return '🟡';
      case 'reconnecting':
        return '🔵';
      case 'qr_ready':
        return '📱';
      case 'disconnected':
        return '⚫';
      case 'error':
        return '🔴';
      default:
        return '❓';
    }
  };

  // Filter devices based on search and status
  const filteredDevices = devices.filter(device => {
    const matchesSearch = device.deviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (device.phoneNumber && device.phoneNumber.includes(searchTerm));
    const matchesStatus = statusFilter === 'all' || device.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading WhatsApp devices...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">WhatsApp Devices</h1>
          <p className="text-gray-600">Manage your linked WhatsApp accounts</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowAddModal(true)}
            disabled={devices.length >= 5}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <span className="text-lg">+</span>
            {devices.length >= 5 ? 'Max Devices Reached' : 'Add Device'}
          </button>
          <button
            onClick={toggleAutoReconnect}
            className={`px-4 py-2 rounded-lg transition-colors ${
              autoReconnectEnabled
                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-300'
                : 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-300'
            }`}
            title={autoReconnectEnabled ? 'Auto-reconnection is enabled' : 'Auto-reconnection is disabled'}
          >
            {autoReconnectEnabled ? '🔄 Auto-Reconnect ON' : '⏸️ Auto-Reconnect OFF'}
          </button>
          <button
            onClick={getDebugInfo}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            title="Get debug information for troubleshooting"
          >
            🐛 Debug
          </button>
        </div>
      </div>

      {/* Status Summary */}
      {devices.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-4">📊 Connection Status Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-700">Database Status</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {devices.filter(d => d.status === 'connected').length} connected
                </span>
              </div>
              <p className="text-xs text-blue-600 mt-2">Status stored in database</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-700">Real-time Connection</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {devices.filter(d => d.hasActiveClient === true).length} active
                </span>
              </div>
              <p className="text-xs text-blue-600 mt-2">Actual client connection status</p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-700">Quick Send Ready</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {devices.filter(d => d.realStatus === 'connected' || d.hasActiveClient === true).length} ready
                </span>
              </div>
              <p className="text-xs text-blue-600 mt-2">Devices available for messaging</p>
            </div>
          </div>
          {devices.filter(d => d.status === 'connected' && d.hasActiveClient === false).length > 0 && (
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <span className="text-amber-600">⚠️</span>
                <p className="text-amber-800 text-sm">
                  <strong>Note:</strong> Some devices show as "connected" in the database but don't have active client connections. 
                  These devices won't be available in Quick Send until reconnected.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search and Filter */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Connected Devices</h2>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <span className="text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2">🔍</span>
              <input 
                type="text" 
                placeholder="Search devices..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Status</option>
              <option value="connected">Connected</option>
              <option value="qr_ready">Pending QR</option>
              <option value="connecting">Connecting</option>
              <option value="disconnected">Disconnected</option>
              <option value="error">Error</option>
            </select>
          </div>
        </div>

        {/* Bulk Actions */}
        {devices.length > 1 && (
          <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedDevices.size === devices.length}
                  onChange={selectedDevices.size === devices.length ? clearSelection : selectAllDevices}
                  className="w-5 h-5 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <span className="text-sm font-semibold text-gray-700">
                  {selectedDevices.size === devices.length ? 'Deselect All' : 'Select All'}
                </span>
              </label>
              {selectedDevices.size > 0 && (
                <span className="text-sm text-gray-600 bg-white px-4 py-2 rounded-full font-medium">
                  {selectedDevices.size} device(s) selected
                </span>
              )}
            </div>
            {selectedDevices.size > 0 && (
              <button
                onClick={() => setShowBulkDeleteModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold"
              >
                🗑️ Delete Selected ({selectedDevices.size})
              </button>
            )}
          </div>
        )}

        {/* Devices Grid */}
        {filteredDevices.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">📱</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No devices found</h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Add your first WhatsApp device to get started'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDevices.map((device) => (
              <div key={device.deviceId} className="device-card bg-gray-50 rounded-lg p-4 border border-gray-200 relative hover:shadow-md transition-all duration-200">
                {/* Device Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedDevices.has(device.deviceId)}
                        onChange={() => toggleDeviceSelection(device.deviceId)}
                        className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500 mr-2"
                      />
                    </label>
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 text-lg">📱</span>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-800">{device.deviceName}</h3>
                      <p className="text-xs text-gray-500">ID: {device.deviceId.slice(0, 8)}...</p>
                    </div>
                  </div>
                  <span className={`status-dot ${
                    device.hasActiveClient === true ? 'bg-green-500' :
                    device.status === 'qr_ready' ? 'bg-yellow-500' :
                    device.status === 'error' ? 'bg-red-500' :
                    'bg-gray-500'
                  }`}></span>
                </div>
                
                {/* Device Information */}
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex justify-between">
                    <span className="font-medium">Status:</span>
                    <span className={`${
                      device.status === 'connected' ? 'text-green-600' :
                      device.status === 'qr_ready' ? 'text-yellow-600' :
                      device.status === 'error' ? 'text-red-600' :
                      'text-gray-600'
                    }`}>
                      {device.status}
                    </span>
                  </div>
                  {device.hasActiveClient !== undefined && (
                    <div className="flex justify-between">
                      <span className="font-medium">Connection:</span>
                      <span className={`${
                        device.hasActiveClient ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {device.hasActiveClient ? '🟢 Active Client' : '🔴 No Active Client'}
                      </span>
                    </div>
                  )}
                  {device.phoneNumber && (
                    <div className="flex justify-between">
                      <span className="font-medium">Phone:</span>
                      <span className="text-gray-800">{device.phoneNumber}</span>
                    </div>
                  )}
                  {device.lastSeen && (
                    <div className="flex justify-between">
                      <span className="font-medium">Last seen:</span>
                      <span className="text-gray-800">{new Date(device.lastSeen).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="font-medium">Created:</span>
                    <span className="text-gray-800">{new Date(device.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* QR Code Display */}
                {device.qrCode && (
                  <div className="mb-4 p-4 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg border border-indigo-200">
                    <div className="text-center">
                      <p className="text-sm font-medium text-indigo-700 mb-3">📱 Scan QR Code to Connect</p>
                      <div className="bg-white p-2 rounded-lg inline-block shadow-sm">
                        <img 
                          src={device.qrCode} 
                          alt="QR Code for WhatsApp connection" 
                          className="w-32 h-32 mx-auto" 
                          style={{ imageRendering: 'crisp-edges' }}
                        />
                      </div>
                      <p className="text-xs text-indigo-600 mt-2">Open WhatsApp → Settings → Linked Devices → Link a Device</p>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col gap-2">
                  {(device.status === 'connected' || device.status === 'qr_ready') && (
                    <button
                      onClick={() => disconnectDevice(device.deviceId)}
                      className="w-full px-3 py-2 text-sm text-orange-600 border border-orange-300 rounded-lg hover:bg-orange-50 transition-colors font-medium"
                      title="Disconnect from WhatsApp (keeps device data)"
                    >
                      {device.status === 'connected' ? '🔌 Disconnect' : '❌ Cancel Setup'}
                    </button>
                  )}
                  {device.status === 'connected' && (
                    <button
                      onClick={() => reconnectDevice(device.deviceId)}
                      className="w-full px-3 py-2 text-sm text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                      title="Reconnect device if messages are not sending"
                    >
                      🔄 Reconnect
                    </button>
                  )}
                  <button
                    onClick={() => confirmDelete(device)}
                    className="w-full px-3 py-2 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors font-medium"
                    title="Permanently delete this device and all its data"
                  >
                    🗑️ Delete Account
                  </button>
                </div>

                {/* Hover Actions */}
                <div className="device-actions absolute top-3 right-3 flex space-x-1">
                  <button 
                    onClick={() => reconnectDevice(device.deviceId)}
                    className="p-1 bg-white rounded shadow-sm hover:bg-gray-100"
                    title="Reconnect"
                  >
                    <span className="text-blue-600 text-xs">🔄</span>
                  </button>
                  <button 
                    onClick={() => getDebugInfo()}
                    className="p-1 bg-white rounded shadow-sm hover:bg-gray-100"
                    title="Debug"
                  >
                    <span className="text-yellow-600 text-xs">🔧</span>
                  </button>
                  <button 
                    onClick={() => confirmDelete(device)}
                    className="p-1 bg-white rounded shadow-sm hover:bg-gray-100"
                    title="Delete"
                  >
                    <span className="text-red-600 text-xs">🗑️</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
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
                  value={newDeviceName}
                  onChange={(e) => setNewDeviceName(e.target.value)}
                  placeholder="e.g., My Phone, Work Phone, Business Account"
                  className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 text-lg"
                  onKeyPress={(e) => e.key === 'Enter' && addDevice()}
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
                  onClick={addDevice}
                  disabled={!newDeviceName.trim() || addingDevice}
                  className="flex-1 px-6 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-lg"
                >
                  {addingDevice ? (
                    <span className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Adding...
                    </span>
                  ) : (
                    'Add Device'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deviceToDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg mx-4 transform transition-all">
            <div className="p-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center">
                  <span className="text-3xl">⚠️</span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Delete WhatsApp Account</h3>
                  <p className="text-gray-600">This action cannot be undone</p>
                </div>
              </div>
              
              <div className="mb-8">
                <p className="text-gray-700 mb-6 text-lg">
                  Are you sure you want to delete <strong className="text-red-600">"{deviceToDelete.deviceName}"</strong>?
                </p>
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                  <p className="text-sm text-red-700 font-semibold mb-3">
                    This will permanently:
                  </p>
                  <ul className="text-sm text-red-600 space-y-2">
                    <li>• Remove the device from your account</li>
                    <li>• Delete all associated data and settings</li>
                    <li>• Disconnect from WhatsApp Web</li>
                    <li>• Remove from all campaigns and message history</li>
                  </ul>
                </div>
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeviceToDelete(null);
                  }}
                  className="flex-1 px-6 py-4 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="flex-1 px-6 py-4 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all duration-200 font-semibold shadow-lg"
                >
                  Yes, Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {showBulkDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg mx-4 transform transition-all">
            <div className="p-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center">
                  <span className="text-3xl">⚠️</span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Delete Multiple Accounts</h3>
                  <p className="text-gray-600">This action cannot be undone</p>
                </div>
              </div>
              
              <div className="mb-8">
                <p className="text-gray-700 mb-6 text-lg">
                  Are you sure you want to delete <strong className="text-red-600">{selectedDevices.size} WhatsApp account(s)</strong>?
                </p>
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                  <p className="text-sm text-red-700 font-semibold mb-3">
                    This will permanently:
                  </p>
                  <ul className="text-sm text-red-600 space-y-2">
                    <li>• Remove {selectedDevices.size} device(s) from your account</li>
                    <li>• Delete all associated data and settings</li>
                    <li>• Disconnect from WhatsApp Web</li>
                    <li>• Remove from all campaigns and message history</li>
                  </ul>
                </div>
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={() => setShowBulkDeleteModal(false)}
                  className="flex-1 px-6 py-4 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkDelete}
                  className="flex-1 px-6 py-4 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all duration-200 font-semibold shadow-lg"
                >
                  Yes, Delete {selectedDevices.size} Account(s)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Refresh Indicator */}
      {refreshing && (
        <div className="fixed bottom-6 right-6 bg-green-600 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-3">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          <span className="text-sm font-medium">Refreshing...</span>
        </div>
      )}
    </div>
  );
}


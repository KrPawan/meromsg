import React, { useState, useEffect } from 'react';

export default function WhatsAppDevices({ onStatsUpdate }) {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDeviceName, setNewDeviceName] = useState('');
  const [addingDevice, setAddingDevice] = useState(false);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/whatsapp/devices');
      if (response.ok) {
        const data = await response.json();
        setDevices(data);
      }
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'connecting':
        return 'bg-yellow-100 text-yellow-800';
      case 'qr_ready':
        return 'bg-blue-100 text-blue-800';
      case 'disconnected':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected':
        return '✅';
      case 'connecting':
        return '⏳';
      case 'qr_ready':
        return '📱';
      case 'disconnected':
        return '❌';
      case 'error':
        return '⚠️';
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
          <h2 className="text-2xl font-bold text-gray-900">WhatsApp Devices</h2>
          <p className="text-gray-600">Manage your linked WhatsApp devices</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          disabled={devices.length >= 5}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {devices.length >= 5 ? 'Max Devices Reached' : 'Add Device'}
        </button>
      </div>

      {devices.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <div className="text-6xl mb-4">📱</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No devices connected</h3>
          <p className="text-gray-500 mb-4">Link your first WhatsApp device to start sending messages</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Your First Device
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices.map((device) => (
            <div key={device.deviceId} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">📱</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{device.deviceName}</h3>
                    <p className="text-sm text-gray-500">{device.phoneNumber || 'Not connected'}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(device.status)}`}>
                  {getStatusIcon(device.status)} {device.status}
                </span>
              </div>

              {device.qrCode && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Scan QR code to connect:</p>
                  <img src={device.qrCode} alt="QR Code" className="w-32 h-32 mx-auto" />
                </div>
              )}

              <div className="space-y-2 text-sm text-gray-600">
                <div>Device ID: {device.deviceId}</div>
                {device.lastSeen && (
                  <div>Last seen: {new Date(device.lastSeen).toLocaleString()}</div>
                )}
                <div>Created: {new Date(device.createdAt).toLocaleDateString()}</div>
              </div>

              <div className="mt-4 flex space-x-2">
                <button
                  onClick={() => disconnectDevice(device.deviceId)}
                  className="flex-1 px-3 py-2 text-sm text-red-600 border border-red-300 rounded-md hover:bg-red-50 transition-colors"
                >
                  Disconnect
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Device Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add WhatsApp Device</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Device Name
              </label>
              <input
                type="text"
                value={newDeviceName}
                onChange={(e) => setNewDeviceName(e.target.value)}
                placeholder="e.g., My Phone, Work Phone"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addDevice}
                disabled={!newDeviceName.trim() || addingDevice}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {addingDevice ? 'Adding...' : 'Add Device'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


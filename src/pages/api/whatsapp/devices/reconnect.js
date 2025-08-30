import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth-options';
import whatsappService from '@server/services';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { deviceId } = req.body;
    
    if (!deviceId) {
      return res.status(400).json({ error: 'Device ID is required' });
    }

    // Check current device status before attempting reconnection
    const device = await whatsappService.getDeviceStatus(deviceId);
    const hasActiveClient = await whatsappService.hasActiveClient(deviceId);
    
    console.log(`Reconnect attempt for device ${deviceId}: Status=${device}, HasActiveClient=${hasActiveClient}`);

    // Attempt to reconnect the device
    const reconnected = await whatsappService.reconnectDevice(deviceId);
    
    if (reconnected) {
      res.status(200).json({
        success: true,
        message: 'Device reconnection initiated successfully. Please wait a moment for the connection to establish.',
        deviceStatus: device,
        hadActiveClient: hasActiveClient
      });
    } else {
      // Provide more specific error messages
      if (hasActiveClient) {
        res.status(400).json({
          success: false,
          error: 'Device already has an active connection and does not need reconnection'
        });
      } else if (device === 'qr_ready') {
        res.status(400).json({
          success: false,
          error: 'Device is waiting for QR code scan. Please complete the setup process first.'
        });
      } else if (device === 'connecting') {
        res.status(400).json({
          success: false,
          error: 'Device is currently connecting. Please wait for the process to complete.'
        });
      } else {
        res.status(400).json({
          success: false,
          error: `Device cannot be reconnected at this time. Current status: ${device}`
        });
      }
    }

  } catch (error) {
    console.error('Error reconnecting device:', error);
    res.status(500).json({ 
      error: 'Failed to reconnect device', 
      details: error.message 
    });
  }
}

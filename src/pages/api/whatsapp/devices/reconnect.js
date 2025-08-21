import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth-options';
import whatsappService from '@server/services/whatsapp.service';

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

    // Attempt to reconnect the device
    const reconnected = await whatsappService.reconnectDevice(deviceId);
    
    if (reconnected) {
      res.status(200).json({
        success: true,
        message: 'Device reconnection initiated successfully'
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Device is already connected or cannot be reconnected'
      });
    }

  } catch (error) {
    console.error('Error reconnecting device:', error);
    res.status(500).json({ 
      error: 'Failed to reconnect device', 
      details: error.message 
    });
  }
}

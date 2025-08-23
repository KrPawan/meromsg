import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import whatsappService from '@server/services';
import { WhatsAppDevice } from '@server/models';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    // Get debug info from WhatsApp service
    const serviceDebug = whatsappService.getDebugInfo();
    
    // Get all devices from database
    const devices = await WhatsAppDevice.findAll({
      where: { userId: session.user.id },
      attributes: ['deviceId', 'deviceName', 'status', 'phoneNumber', 'lastSeen']
    });

    // Check connection status for each device
    const deviceStatuses = await Promise.all(devices.map(async (device) => ({
      deviceId: device.deviceId,
      deviceName: device.deviceName,
      databaseStatus: device.status,
      hasActiveClient: await whatsappService.hasActiveClient(device.deviceId),
      phoneNumber: device.phoneNumber,
      lastSeen: device.lastSeen
    })));

    res.status(200).json({
      serviceDebug,
      deviceStatuses,
      summary: {
        totalDevices: devices.length,
        connectedDevices: devices.filter(d => d.status === 'connected').length,
        devicesWithActiveClients: deviceStatuses.filter(d => d.hasActiveClient).length
      }
    });

  } catch (error) {
    console.error('Error getting debug info:', error);
    res.status(500).json({ 
      error: 'Failed to get debug info', 
      details: error.message 
    });
  }
}

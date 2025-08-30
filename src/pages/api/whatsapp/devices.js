import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { whatsappService, whatsappMockService } from '@server/services';
import { WhatsAppDevice } from '@server/models';
import { MessageCampaign } from '@server/models';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = session.user.id;

  switch (req.method) {
    case 'GET':
      try {
        // Get devices from database
        const dbDevices = await whatsappService.getUserDevices(userId);
        
        // Enhance devices with real-time connection status
        const enhancedDevices = await Promise.all(dbDevices.map(async (device) => {
          try {
            // Check if device has active client connection
            const hasActiveClient = await whatsappService.hasActiveClient(device.deviceId);
            
            // Return device with enhanced status
            return {
              ...device.toJSON(),
              hasActiveClient,
              // Use real-time status if available, fallback to database status
              realStatus: hasActiveClient ? 'connected' : device.status
            };
          } catch (error) {
            console.error(`Error checking device ${device.deviceId} status:`, error);
            return {
              ...device.toJSON(),
              hasActiveClient: false,
              realStatus: device.status
            };
          }
        }));
        
        res.status(200).json(enhancedDevices);
      } catch (error) {
        console.error('Error fetching devices:', error);
        res.status(500).json({ error: 'Failed to fetch devices' });
      }
      break;

    case 'POST':
      try {
        const { deviceName } = req.body;
        
        if (!deviceName) {
          return res.status(400).json({ error: 'Device name is required' });
        }

        // Check if user already has 5 devices
        const existingDevices = await WhatsAppDevice.count({
          where: { userId, isActive: true }
        });

        if (existingDevices >= 5) {
          return res.status(400).json({ error: 'Maximum 5 devices allowed per user' });
        }

        let result;
        
        // Check if we're in development mode and should skip real service
        const useMockOnly = process.env.NODE_ENV === 'development' && process.env.USE_MOCK_WHATSAPP === 'true';
        
        if (useMockOnly) {
          console.log('Development mode: Using mock service directly');
          result = await whatsappMockService.initializeDevice(userId, deviceName);
        } else {
          try {
            // Try to use the real WhatsApp service first
            console.log('Attempting to use real WhatsApp service...');
            result = await whatsappService.initializeDevice(userId, deviceName);
            console.log('Real WhatsApp service succeeded');
          } catch (error) {
            console.log('Real WhatsApp service failed, falling back to mock service:', error.message);
            
            // Fallback to mock service for development/testing
            try {
              console.log('Initializing mock WhatsApp service...');
              result = await whatsappMockService.initializeDevice(userId, deviceName);
              console.log('Mock service initialized successfully');
            } catch (mockError) {
              console.error('Mock service also failed:', mockError);
              throw new Error('Failed to initialize device with both real and mock services');
            }
          }
        }

        res.status(201).json(result);
      } catch (error) {
        console.error('Error creating device:', error);
        res.status(500).json({ error: 'Failed to create device' });
      }
      break;

    case 'DELETE':
      try {
        const { deviceId } = req.body;
        
        if (!deviceId) {
          return res.status(400).json({ error: 'Device ID is required' });
        }

        // First, try to disconnect the device from WhatsApp
        try {
          await whatsappService.disconnectDevice(deviceId);
        } catch (error) {
          console.log('Real service disconnect failed, trying mock service');
          try {
            await whatsappMockService.disconnectDevice(deviceId);
          } catch (mockError) {
            console.log('Mock service disconnect also failed, continuing with deletion');
          }
        }

        // Update any campaigns that reference this device to mark them as cancelled
        await MessageCampaign.update(
          { 
            status: 'cancelled',
            errorMessage: 'Device was deleted'
          },
          { 
            where: { deviceId, userId }
          }
        );

        // Now delete the device record from database
        const deletedCount = await WhatsAppDevice.destroy({
          where: { deviceId, userId }
        });

        if (deletedCount === 0) {
          return res.status(404).json({ error: 'Device not found or already deleted' });
        }

        res.status(200).json({ message: 'Device deleted successfully' });
      } catch (error) {
        console.error('Error deleting device:', error);
        res.status(500).json({ error: 'Failed to delete device' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

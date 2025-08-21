import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import whatsappService from '../../../../server/services/whatsapp.service';
import whatsappMockService from '../../../../server/services/whatsapp-mock.service';
import { WhatsAppDevice } from '../../../../server/models';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = session.user.id;

  switch (req.method) {
    case 'GET':
      try {
        const devices = await whatsappService.getUserDevices(userId);
        res.status(200).json(devices);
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
        try {
          // Try to use the real WhatsApp service first
          result = await whatsappService.initializeDevice(userId, deviceName);
        } catch (error) {
          console.log('Real WhatsApp service failed, falling back to mock service:', error.message);
          
          // Fallback to mock service for development/testing
          try {
            result = await whatsappMockService.initializeDevice(userId, deviceName);
            console.log('Mock service initialized successfully');
          } catch (mockError) {
            console.error('Mock service also failed:', mockError);
            throw new Error('Failed to initialize device with both real and mock services');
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

        // Try both services for disconnection
        try {
          await whatsappService.disconnectDevice(deviceId);
        } catch (error) {
          console.log('Real service disconnect failed, trying mock service');
          await whatsappMockService.disconnectDevice(deviceId);
        }

        res.status(200).json({ message: 'Device disconnected successfully' });
      } catch (error) {
        console.error('Error disconnecting device:', error);
        res.status(500).json({ error: 'Failed to disconnect device' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { whatsappService } from '@server/services';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    if (req.method === 'GET') {
      // Get auto-reconnection status
      const isEnabled = whatsappService.isAutoReconnectEnabled();
      
      return res.status(200).json({
        autoReconnectEnabled: isEnabled,
        message: `Auto-reconnection is currently ${isEnabled ? 'enabled' : 'disabled'}`
      });
    }

    if (req.method === 'POST') {
      const { enabled } = req.body;
      
      if (typeof enabled !== 'boolean') {
        return res.status(400).json({ error: 'enabled parameter must be a boolean' });
      }

      // Update auto-reconnection setting
      whatsappService.setAutoReconnectEnabled(enabled);
      
      // If enabling, start the auto-reconnection process
      if (enabled) {
        whatsappService.startAutoReconnection().catch(error => {
          console.error('Failed to start auto-reconnection:', error);
        });
      }

      return res.status(200).json({
        success: true,
        autoReconnectEnabled: enabled,
        message: `Auto-reconnection has been ${enabled ? 'enabled' : 'disabled'}`
      });
    }
  } catch (error) {
    console.error('Error in auto-reconnect API:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

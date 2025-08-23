import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import whatsappService from '@server/services';
import { Contact, Group, MessageCampaign, CampaignRecipient } from '@server/models';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const { 
      type, 
      deviceId, 
      message, 
      mediaUrl, 
      phoneNumbers, 
      contactIds, 
      groupIds, 
      campaignId 
    } = req.body;

    console.log('Send API called with:', {
      type,
      deviceId,
      message: message?.substring(0, 50) + '...',
      mediaUrl,
      phoneNumbers,
      contactIds,
      groupIds,
      campaignId
    });

    if (!deviceId || !message) {
      return res.status(400).json({ error: 'Device ID and message are required' });
    }

    // Check if device has active client connection
    if (!(await whatsappService.hasActiveClient(deviceId))) {
      console.log(`Device ${deviceId} has no active client, attempting reconnection...`);
      // Try to reconnect the device
      try {
        const reconnected = await whatsappService.reconnectDevice(deviceId);
        if (!reconnected) {
          return res.status(400).json({ error: 'WhatsApp device is not connected. Please check the device status and reconnect if needed.' });
        }
        
        // Wait longer for the client to properly initialize and connect
        console.log('Waiting for client to connect...');
        let attempts = 0;
        const maxAttempts = 30; // 30 seconds max wait
        
        while (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          attempts++;
          
          if (await whatsappService.hasActiveClient(deviceId)) {
            console.log(`Client connected after ${attempts} seconds`);
            break;
          }
          
          if (attempts >= maxAttempts) {
            return res.status(400).json({ error: 'Device reconnection timed out. Please try again.' });
          }
        }
      } catch (error) {
        console.error('Reconnection failed:', error);
        return res.status(400).json({ error: 'WhatsApp device reconnection failed. Please check the device status and reconnect manually.' });
      }
    } else {
      console.log(`Device ${deviceId} has active client connection`);
    }

    let results = [];

    switch (type) {
      case 'individual':
        // Send to individual phone numbers
        if (!phoneNumbers || phoneNumbers.length === 0) {
          return res.status(400).json({ error: 'Phone numbers are required for individual messages' });
        }

        console.log(`Sending individual messages to ${phoneNumbers.length} phone numbers`);
        if (mediaUrl) {
          console.log(`Media URL provided: ${mediaUrl}`);
        }

        for (const phone of phoneNumbers) {
          try {
            console.log(`Sending message to ${phone}...`);
            const result = await whatsappService.sendMessage(deviceId, phone, message, mediaUrl);
            console.log(`Message sent successfully to ${phone}:`, result);
            results.push({ 
              phone, 
              success: true, 
              messageId: result?.messageId || result 
            });
          } catch (error) {
            console.error(`Failed to send message to ${phone}:`, error);
            results.push({ phone, success: false, error: error.message });
          }
        }
        break;

      case 'contacts':
        // Send to specific contacts
        if (!contactIds || contactIds.length === 0) {
          return res.status(400).json({ error: 'Contact IDs are required for contact messages' });
        }

        const contacts = await Contact.findAll({
          where: { id: contactIds, isActive: true },
          attributes: ['id', 'name', 'phone']
        });

        for (const contact of contacts) {
          try {
            const result = await whatsappService.sendMessage(deviceId, contact.phone, message, mediaUrl);
            results.push({ 
              contactId: contact.id, 
              name: contact.name, 
              phone: contact.phone, 
              success: true,
              messageId: result?.messageId || result
            });
          } catch (error) {
            results.push({ 
              contactId: contact.id, 
              name: contact.name, 
              phone: contact.phone, 
              success: false, 
              error: error.message 
            });
          }
        }
        break;

      case 'group':
        // Send to group members
        if (!groupIds || groupIds.length === 0) {
          return res.status(400).json({ error: 'Group IDs are required for group messages' });
        }

        // Get groups with their contacts using the proper association
        const groups = await Group.findAll({
          include: [{ 
            model: Contact, 
            through: { attributes: [] },
            where: { isActive: true },
            attributes: ['id', 'name', 'phone']
          }],
          where: { id: groupIds }
        });

        // Extract all contacts from the groups
        const groupContacts = groups.flatMap(g => g.Contacts || []);

        if (groupContacts.length === 0) {
          return res.status(400).json({ error: 'No active contacts found in the specified groups' });
        }

        for (const contact of groupContacts) {
          try {
            const result = await whatsappService.sendMessage(deviceId, contact.phone, message, mediaUrl);
            results.push({ 
              contactId: contact.id, 
              name: contact.name, 
              phone: contact.phone, 
              success: true,
              messageId: result?.messageId || result
            });
          } catch (error) {
            results.push({ 
              contactId: contact.id, 
              name: contact.name, 
              phone: contact.phone, 
              success: false, 
              error: error.message 
            });
          }
        }
        break;

      case 'campaign':
        // Send campaign messages
        if (!campaignId) {
          return res.status(400).json({ error: 'Campaign ID is required for campaign messages' });
        }

        const campaign = await MessageCampaign.findOne({
          where: { id: campaignId, userId: session.user.id }
        });

        if (!campaign) {
          return res.status(404).json({ error: 'Campaign not found' });
        }

        const recipients = await CampaignRecipient.findAll({
          where: { campaignId, status: 'pending' },
          include: [{
            model: Contact,
            attributes: ['id', 'name', 'phone']
          }]
        });

        if (recipients.length === 0) {
          return res.status(400).json({ error: 'No pending recipients found for this campaign' });
        }

        // Update campaign status to running
        await campaign.update({ status: 'running' });

        // Send messages using the bulk method
        results = await whatsappService.sendBulkMessages(
          deviceId, 
          campaignId, 
          recipients.map(r => ({ id: r.Contact.id, phone: r.Contact.phone })), 
          message, 
          mediaUrl
        );

        // Update campaign status to completed
        await campaign.update({ 
          status: 'completed',
          sentCount: recipients.length,
          completedAt: new Date()
        });
        break;

      default:
        return res.status(400).json({ error: 'Invalid message type. Use: individual, contacts, group, or campaign' });
    }

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.length - successCount;

    res.status(200).json({
      success: true,
      message: `Messages sent successfully. ${successCount} successful, ${failureCount} failed.`,
      results,
      summary: {
        total: results.length,
        successful: successCount,
        failed: failureCount
      }
    });

  } catch (error) {
    console.error('Error sending messages:', error);
    res.status(500).json({ error: 'Failed to send messages', details: error.message });
  }
}

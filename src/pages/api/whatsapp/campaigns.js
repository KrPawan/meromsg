import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { MessageCampaign, CampaignRecipient, Contact, Group, ContactGroup } from '@server/models';
import { whatsappService, whatsappMockService } from '@server/services';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = session.user.id;

  switch (req.method) {
    case 'GET':
      try {
        const campaigns = await MessageCampaign.findAll({
          where: { userId },
          include: [{
            model: CampaignRecipient,
            attributes: ['status'],
            include: [{
              model: Contact,
              attributes: ['name', 'phone']
            }]
          }],
          order: [['createdAt', 'DESC']]
        });

        res.status(200).json(campaigns);
      } catch (error) {
        console.error('Error fetching campaigns:', error);
        res.status(500).json({ error: 'Failed to fetch campaigns' });
      }
      break;

    case 'POST':
      try {
        const { name, message, type, mediaUrl, scheduledAt, deviceId, contactIds, groupIds } = req.body;
        
        console.log('📝 Campaign creation request:', { name, message, type, deviceId, contactIds, groupIds });
        
        if (!name || !message || !deviceId) {
          return res.status(400).json({ error: 'Name, message, and device ID are required' });
        }

        // Get contacts from specified groups and individual contacts
        let contacts = [];
        
        if (groupIds && groupIds.length > 0) {
          console.log('🔍 Getting contacts from groups:', groupIds);
          // Get contacts from groups using the proper association
          const groups = await Group.findAll({
            where: { id: groupIds },
            include: [{
              model: Contact,
              through: { attributes: [] },
              where: { isActive: true },
              attributes: ['id', 'name', 'phone']
            }]
          });
          
          console.log('📋 Groups found:', groups.map(g => ({ id: g.id, name: g.name, contactsCount: g.Contacts ? g.Contacts.length : 0 })));
          
          // Extract contacts from groups
          groups.forEach(group => {
            if (group.Contacts) {
              contacts.push(...group.Contacts);
            }
          });
        }

        if (contactIds && contactIds.length > 0) {
          console.log('👥 Getting individual contacts:', contactIds);
          const individualContacts = await Contact.findAll({
            where: { id: contactIds, isActive: true },
            attributes: ['id', 'name', 'phone']
          });
          contacts.push(...individualContacts);
        }

        console.log('📱 Total contacts found:', contacts.length);
        console.log('📱 Contacts:', contacts.map(c => ({ id: c.id, name: c.name, phone: c.phone })));

        // Remove duplicates
        const uniqueContacts = contacts.filter((contact, index, self) => 
          index === self.findIndex(c => c.id === contact.id)
        );

        if (uniqueContacts.length === 0) {
          return res.status(400).json({ error: 'No valid contacts found' });
        }

        console.log('✅ Creating campaign with', uniqueContacts.length, 'recipients');

        // Create campaign
        const campaign = await MessageCampaign.create({
          name,
          message,
          type: type || 'text',
          mediaUrl,
          scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
          status: scheduledAt ? 'scheduled' : 'draft',
          totalRecipients: uniqueContacts.length,
          deviceId,
          userId
        });

        // Create campaign recipients
        const recipients = uniqueContacts.map(contact => ({
          campaignId: campaign.id,
          contactId: contact.id,
          phoneNumber: contact.phone
        }));

        await CampaignRecipient.bulkCreate(recipients);

        res.status(201).json(campaign);
      } catch (error) {
        console.error('Error creating campaign:', error);
        res.status(500).json({ error: 'Failed to create campaign' });
      }
      break;

    case 'PUT':
      try {
        const { id, name, message, type, mediaUrl, scheduledAt, status } = req.body;
        
        if (!id) {
          return res.status(400).json({ error: 'Campaign ID is required' });
        }

        const campaign = await MessageCampaign.findOne({
          where: { id, userId }
        });

        if (!campaign) {
          return res.status(404).json({ error: 'Campaign not found' });
        }

        await campaign.update({
          name,
          message,
          type,
          mediaUrl,
          scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
          status
        });

        res.status(200).json(campaign);
      } catch (error) {
        console.error('Error updating campaign:', error);
        res.status(500).json({ error: 'Failed to update campaign' });
      }
      break;

    case 'DELETE':
      try {
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({ error: 'Campaign ID is required' });
        }

        const campaign = await MessageCampaign.findOne({
          where: { id, userId }
        });

        if (!campaign) {
          return res.status(404).json({ error: 'Campaign not found' });
        }

        await campaign.update({ status: 'cancelled' });
        res.status(200).json({ message: 'Campaign cancelled successfully' });
      } catch (error) {
        console.error('Error cancelling campaign:', error);
        res.status(500).json({ error: 'Failed to cancel campaign' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

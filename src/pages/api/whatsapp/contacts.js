import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { Contact, Group, ContactGroup } from '@server/models';
import { Op } from 'sequelize';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // For now, use a default user ID since we're using hardcoded auth
  const userId = session.user?.id || 1;

  switch (req.method) {
    case 'GET':
      try {
        const { groupId, search } = req.query;
        let whereClause = { isActive: true };

        // Only filter by userId if it's specified and not the default
        if (userId && userId !== 1) {
          whereClause.userId = userId;
        }

        if (groupId) {
          const contactIds = await ContactGroup.findAll({
            where: { groupId },
            attributes: ['contactId']
          });
          whereClause.id = contactIds.map(cg => cg.contactId);
        }

        if (search) {
          whereClause = {
            ...whereClause,
            [Op.or]: [
              { name: { [Op.like]: `%${search}%` } },
              { phone: { [Op.like]: `%${search}%` } },
              { email: { [Op.like]: `%${search}%` } },
              { organization: { [Op.like]: `%${search}%` } }
            ]
          };
        }

        // Get contacts with groups
        const contacts = await Contact.findAll({
          where: whereClause,
          include: [{
            model: Group,
            through: { attributes: [] },
            attributes: ['id', 'name', 'color']
          }],
          order: [['name', 'ASC']]
        });
        
        console.log('Contacts API - Found contacts:', contacts.length);

        res.status(200).json(contacts);
      } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({ error: 'Failed to fetch contacts' });
      }
      break;

    case 'POST':
      try {
        const { name, phone, email, organization, notes, groupIds } = req.body;
        
        if (!name || !phone) {
          return res.status(400).json({ error: 'Name and phone are required' });
        }

        // Check if phone already exists for this user
        const existingContact = await Contact.findOne({
          where: { phone, userId }
        });

        if (existingContact) {
          return res.status(400).json({ error: 'Contact with this phone number already exists' });
        }

        const contact = await Contact.create({
          name,
          phone,
          email,
          organization,
          notes,
          userId
        });

        // Add to groups if specified
        if (groupIds && groupIds.length > 0) {
          const contactGroups = groupIds.map(groupId => ({
            contactId: contact.id,
            groupId
          }));
          await ContactGroup.bulkCreate(contactGroups);
        }

        res.status(201).json(contact);
      } catch (error) {
        console.error('Error creating contact:', error);
        res.status(500).json({ error: 'Failed to create contact' });
      }
      break;

    case 'PUT':
      try {
        const { id, name, phone, email, organization, notes, groupIds } = req.body;
        
        if (!id) {
          return res.status(400).json({ error: 'Contact ID is required' });
        }

        const contact = await Contact.findOne({
          where: { id, userId }
        });

        if (!contact) {
          return res.status(404).json({ error: 'Contact not found' });
        }

        // Check if phone already exists for another contact
        if (phone && phone !== contact.phone) {
          const existingContact = await Contact.findOne({
            where: { phone, userId, id: { [Op.ne]: id } }
          });

          if (existingContact) {
            return res.status(400).json({ error: 'Contact with this phone number already exists' });
          }
        }

        await contact.update({
          name,
          phone,
          email,
          organization,
          notes
        });

        // Update groups if specified
        if (groupIds) {
          await ContactGroup.destroy({
            where: { contactId: id }
          });

          if (groupIds.length > 0) {
            const contactGroups = groupIds.map(groupId => ({
              contactId: id,
              groupId
            }));
            await ContactGroup.bulkCreate(contactGroups);
          }
        }

        res.status(200).json(contact);
      } catch (error) {
        console.error('Error updating contact:', error);
        res.status(500).json({ error: 'Failed to update contact' });
      }
      break;

    case 'DELETE':
      try {
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({ error: 'Contact ID is required' });
        }

        const contact = await Contact.findOne({
          where: { id, userId }
        });

        if (!contact) {
          return res.status(404).json({ error: 'Contact not found' });
        }

        await contact.update({ isActive: false });
        res.status(200).json({ message: 'Contact deleted successfully' });
      } catch (error) {
        console.error('Error deleting contact:', error);
        res.status(500).json({ error: 'Failed to delete contact' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

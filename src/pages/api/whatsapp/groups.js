import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { Group, Contact, ContactGroup } from '@server/models';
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
        const { withContacts } = req.query;
        let includeOptions = [];

        if (withContacts === 'true') {
          // Use a different approach to properly load contacts
          includeOptions.push({
            model: Contact,
            through: { attributes: [] },
            attributes: ['id', 'name', 'phone'],
            where: { isActive: true },
            required: false
          });
        }

        // First, let's check if there are any groups at all
        const allGroups = await Group.findAll({
          include: includeOptions,
          order: [['name', 'ASC']]
        });

        // If withContacts is true, we need to manually load the contact counts
        // because the include might not work as expected with the through table
        if (withContacts === 'true') {
          for (const group of allGroups) {
            try {
              const contactCount = await group.countContacts({ where: { isActive: true } });
              // Add the contact count directly to the group object so it gets serialized
              group.contactCount = contactCount;
            } catch (error) {
              console.error(`Error counting contacts for group ${group.name}:`, error);
              group.contactCount = 0;
            }
          }
        }

        // Filter by userId if specified, otherwise return all active groups
        let groups;
        if (userId) {
          groups = allGroups.filter(group => group.userId === userId || !group.userId);
        } else {
          groups = allGroups.filter(group => group.isActive !== false);
        }

        // Add cache-busting headers
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        
        res.status(200).json(groups);
      } catch (error) {
        console.error('Error fetching groups:', error);
        res.status(500).json({ error: 'Failed to fetch groups' });
      }
      break;

    case 'POST':
      try {
        const { name, description, color } = req.body;
        
        if (!name) {
          return res.status(400).json({ error: 'Group name is required' });
        }

        // Check if group name already exists for this user
        const existingGroup = await Group.findOne({
          where: { name, userId }
        });

        if (existingGroup) {
          return res.status(400).json({ error: 'Group with this name already exists' });
        }

        const group = await Group.create({
          name,
          description,
          color: color || '#3B82F6',
          userId
        });

        res.status(201).json(group);
      } catch (error) {
        console.error('Error creating group:', error);
        res.status(500).json({ error: 'Failed to create group' });
      }
      break;

    case 'PUT':
      try {
        const { id, name, description, color } = req.body;
        
        if (!id) {
          return res.status(400).json({ error: 'Group ID is required' });
        }

        const group = await Group.findOne({
          where: { id, userId }
        });

        if (!group) {
          return res.status(404).json({ error: 'Group not found' });
        }

        // Check if group name already exists for another group
        if (name && name !== group.name) {
          const existingGroup = await Group.findOne({
            where: { name, userId, id: { [Op.ne]: id } }
          });

          if (existingGroup) {
            return res.status(400).json({ error: 'Group with this name already exists' });
          }
        }

        await group.update({
          name,
          description,
          color
        });

        res.status(200).json(group);
      } catch (error) {
        console.error('Error updating group:', error);
        res.status(500).json({ error: 'Failed to update group' });
      }
      break;

    case 'DELETE':
      try {
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({ error: 'Group ID is required' });
        }

        const group = await Group.findOne({
          where: { id, userId }
        });

        if (!group) {
          return res.status(404).json({ error: 'Group not found' });
        }

        await group.update({ isActive: false });
        res.status(200).json({ message: 'Group deleted successfully' });
      } catch (error) {
        console.error('Error deleting group:', error);
        res.status(500).json({ error: 'Failed to delete group' });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

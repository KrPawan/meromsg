import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { Group, Contact, ContactGroup } from '../../../../server/models';
import { Op } from 'sequelize';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = session.user.id;

  switch (req.method) {
    case 'GET':
      try {
        const { withContacts } = req.query;
        let includeOptions = [];

        if (withContacts === 'true') {
          includeOptions.push({
            model: Contact,
            through: { attributes: [] },
            attributes: ['id', 'name', 'phone'],
            where: { isActive: true }
          });
        }

        const groups = await Group.findAll({
          where: { userId, isActive: true },
          include: includeOptions,
          order: [['name', 'ASC']]
        });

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

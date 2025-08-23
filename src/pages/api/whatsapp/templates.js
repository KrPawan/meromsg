import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { MessageTemplate } from '@server/models';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    switch (req.method) {
      case 'GET':
        // Get all templates or filter by category
        const { category, active } = req.query;
        let whereClause = {};
        
        if (category && category !== 'all') {
          whereClause.category = category;
        }
        
        if (active !== undefined) {
          whereClause.isActive = active === 'true';
        }

        const templates = await MessageTemplate.findAll({
          where: whereClause,
          order: [['createdAt', 'DESC']]
        });

        return res.status(200).json(templates);

      case 'POST':
        // Create new template
        const { name, content, category: templateCategory } = req.body;
        
        if (!name || !content) {
          return res.status(400).json({ error: 'Name and content are required' });
        }

        const newTemplate = await MessageTemplate.create({
          name: name.trim(),
          content: content.trim(),
          category: templateCategory || 'general',
          createdBy: session.user.id || 1, // Default to user ID 1 if not available
          isActive: true
        });

        return res.status(201).json(newTemplate);

      case 'PUT':
        // Update template
        const { id, ...updateData } = req.body;
        
        if (!id) {
          return res.status(400).json({ error: 'Template ID is required' });
        }

        const template = await MessageTemplate.findByPk(id);
        if (!template) {
          return res.status(404).json({ error: 'Template not found' });
        }

        await template.update(updateData);
        return res.status(200).json(template);

      case 'DELETE':
        // Delete template
        const { id: deleteId } = req.body;
        
        if (!deleteId) {
          return res.status(400).json({ error: 'Template ID is required' });
        }

        const templateToDelete = await MessageTemplate.findByPk(deleteId);
        if (!templateToDelete) {
          return res.status(404).json({ error: 'Template not found' });
        }

        await templateToDelete.destroy();
        return res.status(200).json({ message: 'Template deleted successfully' });

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('Error in templates API:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

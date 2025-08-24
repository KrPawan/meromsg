import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import { campaignSchedulerService } from '@server/services';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    if (req.method === 'GET') {
      const status = campaignSchedulerService.getStatus();
      res.status(200).json(status);
    } else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error in scheduler status API:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

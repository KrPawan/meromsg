import { withAuthMiddleware } from "@/lib/auth-middleware";
import { HRMSRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const hrmsRepository = new HRMSRepository(token);
    const { userId, year } = req.query;

    try {
        const balance = await hrmsRepository.getLeaveBalanceAsync(userId, parseInt(year));
        return res.status(200).json(balance);
    } catch (error) {
        console.error('Leave balance error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export default withAuthMiddleware(handler); 
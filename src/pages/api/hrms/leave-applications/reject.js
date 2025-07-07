import { withAuthMiddleware } from "@/lib/auth-middleware";
import { HRMSRepository } from "../../../../../server/repository";

const handler = async (req, res, token) => {
    if (req.method !== 'PUT') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const hrmsRepository = new HRMSRepository(token);
    const { id } = req.query;
    const { remarks } = req.body;

    try {
        const result = await hrmsRepository.rejectLeaveApplicationAsync(id, remarks);
        return res.status(200).json(result);
    } catch (error) {
        console.error('Leave rejection error:', error);
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
};

export default withAuthMiddleware(handler); 
import { withAuthMiddleware } from "@/lib/auth-middleware";
import { HRMSRepository } from "../../../../../server/repository";

const handler = async (req, res, token) => {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const hrmsRepository = new HRMSRepository(token);
    const { month, year } = req.query;

    try {
        const stats = await hrmsRepository.getAttendanceStatsAsync(parseInt(month), parseInt(year));
        return res.status(200).json(stats);
    } catch (error) {
        console.error('Attendance stats error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export default withAuthMiddleware(handler); 
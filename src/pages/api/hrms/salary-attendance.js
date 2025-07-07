import { withAuthMiddleware } from "@/lib/auth-middleware";
import { HRMSRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const hrmsRepository = new HRMSRepository(token);
    const { userId, month, year } = req.query;

    try {
        const attendanceData = await hrmsRepository.calculateSalaryWithAttendanceAsync(userId, parseInt(month), parseInt(year));
        return res.status(200).json(attendanceData);
    } catch (error) {
        console.error('Salary attendance calculation error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export default withAuthMiddleware(handler); 
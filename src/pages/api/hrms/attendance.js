import { withAuthMiddleware } from "@/lib/auth-middleware";
import { HRMSRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    const hrmsRepository = new HRMSRepository(token);
    const { userId, date, startDate, endDate, id } = req.query;

    switch (req.method) {
        case 'GET':
            if (date) {
                return await hrmsRepository.getAttendanceByDateAsync(date);
            } else if (userId) {
                return await hrmsRepository.getEmployeeAttendanceAsync(userId, startDate, endDate);
            } else {
                return await hrmsRepository.getAttendanceByDateAsync(new Date().toISOString().split('T')[0]);
            }
        case 'POST':
            return await hrmsRepository.saveEmployeeAttendanceAsync(req.body);
        case 'PUT':
            return await hrmsRepository.updateEmployeeAttendanceAsync(id, req.body);
        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 
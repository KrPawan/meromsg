import { withAuthMiddleware } from "@/lib/auth-middleware";
import { HRMSRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    const hrmsRepository = new HRMSRepository(token);
    const { id, userId, status } = req.query;

    switch (req.method) {
        case 'GET':
            if (id) {
                return await hrmsRepository.getLeaveApplicationAsync(id);
            } else if (userId) {
                return await hrmsRepository.getEmployeeLeaveApplicationsAsync(userId);
            } else {
                const filters = {};
                if (status) filters.status = status;
                return await hrmsRepository.getAllLeaveApplicationsAsync(filters);
            }
        case 'POST':
            return await hrmsRepository.saveLeaveApplicationAsync(req.body);
        case 'PUT':
            return await hrmsRepository.updateLeaveApplicationAsync(id, req.body);
        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 
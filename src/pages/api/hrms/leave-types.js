import { withAuthMiddleware } from "@/lib/auth-middleware";
import { HRMSRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    const hrmsRepository = new HRMSRepository(token);
    const { id } = req.query;

    switch (req.method) {
        case 'GET':
            if (id) {
                return await hrmsRepository.getLeaveTypeAsync(id);
            } else {
                return await hrmsRepository.getAllLeaveTypesAsync();
            }
        case 'POST':
            return await hrmsRepository.saveLeaveTypeAsync(req.body);
        case 'PUT':
            return await hrmsRepository.updateLeaveTypeAsync(id, req.body);
        case 'DELETE':
            return await hrmsRepository.deleteLeaveTypeAsync(id);
        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 
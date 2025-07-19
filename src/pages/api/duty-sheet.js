import { withAuthMiddleware } from "@/lib/auth-middleware";
import { DutySheetRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const dutySheetRepository = new DutySheetRepository(token);
    const { userId, id } = req.query;

    switch (req.method) {
        case 'GET':
            if (id) {
                return await dutySheetRepository.getDutySheetByIdAsync(id);
            } else if (userId) {
                return await dutySheetRepository.getDutySheetsByUserIdAsync(userId);
            } else {
                return await dutySheetRepository.getDutySheetsByUserIdAsync(token.userId);
            }
        case 'POST':
            return await dutySheetRepository.saveDutySheetAsync(req.body);
        case 'PUT':
            return await dutySheetRepository.updateDutySheetAsync(req.body);
        case 'DELETE':
            return await dutySheetRepository.deleteDutySheetAsync(id);
        default:
            res.status(405).json({ error: 'Method not allowed' });
    }
}

export default withAuthMiddleware(handler); 
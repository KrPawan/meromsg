import { withAuthMiddleware } from "@/lib/auth-middleware";
import { HRMSRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    const hrmsRepository = new HRMSRepository(token);
    const { userId, date, history } = req.query;

    switch (req.method) {
        case 'POST': {
            // Assign a new shift
            const { userId, shiftStart, shiftEnd, effectiveFrom } = req.body;
            if (!userId || !shiftStart || !shiftEnd || !effectiveFrom) {
                return res.status(400).json({ error: 'Missing required fields' });
            }
            const result = await hrmsRepository.assignEmployeeShiftAsync(userId, shiftStart, shiftEnd, effectiveFrom);
            return res.status(200).json(result);
        }
        case 'GET': {
            if (history && userId) {
                // Get shift history for user
                const result = await hrmsRepository.getEmployeeShiftHistoryAsync(userId);
                return res.status(200).json(result);
            } else if (userId && date) {
                // Get current shift for user on date
                const result = await hrmsRepository.getCurrentEmployeeShiftAsync(userId, date);
                return res.status(200).json(result);
            } else {
                return res.status(400).json({ error: 'Missing required query parameters' });
            }
        }
        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 
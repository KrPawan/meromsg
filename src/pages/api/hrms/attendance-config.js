import { withAuthMiddleware } from "@/lib/auth-middleware";
import { HRMSRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    const hrmsRepository = new HRMSRepository(token);

    switch (req.method) {
        case 'GET':
            return await hrmsRepository.getAttendanceConfigurationAsync();
        case 'POST':
            return await hrmsRepository.saveAttendanceConfigurationAsync(req.body);
        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 
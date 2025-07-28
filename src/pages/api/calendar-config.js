import { withAuthMiddleware } from "@/lib/auth-middleware";
import { CalendarConfigRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    try {
        const calendarConfigRepository = new CalendarConfigRepository(token);
        
        const { id } = req.query;

        switch (req.method) {
            case 'GET':
                const config = await calendarConfigRepository.getConfigAsync();
                return config || { calendarType: 'BOTH', isActive: true };
            case 'POST':
                const savedConfig = await calendarConfigRepository.saveOrUpdateConfigAsync(req.body, token);
                return savedConfig;
            case 'PUT':
                const updatedConfig = await calendarConfigRepository.saveOrUpdateConfigAsync(req.body, token);
                return updatedConfig;
            case 'DELETE':
                await calendarConfigRepository.deleteConfigAsync(id);
                return { success: true };
            default:
                throw new Error(`Method ${req.method} Not Allowed`);
        }
    } catch (error) {
        throw new Error(`Internal server error: ${error.message}`);
    }
}

export default withAuthMiddleware(handler); 
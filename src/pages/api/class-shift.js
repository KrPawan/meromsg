import { withAuthMiddleware } from "@/lib/auth-middleware";
import { ClassRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const classRepository = new ClassRepository(token);
    const { classId, date, id } = req.query;

    switch (req.method) {
        case 'GET': {
            if (classId && date) {
                // Get current shift for class on date
                const result = await classRepository.getCurrentClassShiftAsync(classId, date);
                return res.status(200).json(result);
            } else if (classId) {
                // List all overrides for class
                const result = await classRepository.getClassShiftOverridesAsync(classId);
                return res.status(200).json(result);
            } else {
                return res.status(400).json({ error: 'Missing classId' });
            }
        }
        case 'POST': {
            const { classId, shiftId, startTime, endTime, effectiveFrom } = req.body;
            if (!classId || !shiftId || !startTime || !endTime || !effectiveFrom) {
                return res.status(400).json({ error: 'Missing required fields' });
            }
            const result = await classRepository.assignClassShiftOverrideAsync(classId, shiftId, startTime, endTime, effectiveFrom);
            return res.status(200).json(result);
        }
        case 'PUT': {
            const { id, ...data } = req.body;
            if (!id) return res.status(400).json({ error: 'Missing id' });
            const result = await classRepository.updateClassShiftOverrideAsync(id, data);
            return res.status(200).json(result);
        }
        case 'DELETE': {
            if (!id) return res.status(400).json({ error: 'Missing id' });
            const result = await classRepository.deleteClassShiftOverrideAsync(id);
            return res.status(200).json(result);
        }
        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 
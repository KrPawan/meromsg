import { withAuthMiddleware } from "@/lib/auth-middleware";
import { ClassRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const classRepository = new ClassRepository(token);
    const { id } = req.query;

    switch (req.method) {
        case 'GET': {
            const result = await classRepository.getAllStudentShiftsAsync();
            return res.status(200).json(result);
        }
        case 'POST': {
            const { name, startTime, endTime } = req.body;
            if (!name || !startTime || !endTime) {
                return res.status(400).json({ error: 'Missing required fields' });
            }
            const result = await classRepository.createStudentShiftAsync({ name, startTime, endTime });
            return res.status(200).json(result);
        }
        case 'PUT': {
            const { id, ...data } = req.body;
            if (!id) return res.status(400).json({ error: 'Missing id' });
            const result = await classRepository.updateStudentShiftAsync(id, data);
            return res.status(200).json(result);
        }
        case 'DELETE': {
            if (!id) return res.status(400).json({ error: 'Missing id' });
            const result = await classRepository.deleteStudentShiftAsync(id);
            return res.status(200).json(result);
        }
        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 
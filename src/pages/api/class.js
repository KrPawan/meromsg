import { withAuthMiddleware } from "@/lib/auth-middleware";
import { ClassRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const classRepository = new ClassRepository(token)
    const { id, onlyClass, classId, action } = req.query;

    switch (req.method) {
        case 'GET':
            if (id)
                return await classRepository.getClassAsync(id);
            else if (onlyClass)
                return await classRepository.getOnlyClassesAsync();
            else if (classId && action == 'subject')
                return await classRepository.getSubjectsAsync(classId);
            else
                return await classRepository.getAllClassesAsync();
        case 'POST':
            return await classRepository.saveClassAsync(req.body);
        case 'PUT':
            if (classId && action == 'subject')
                return await classRepository.updateSubjectsAsync(classId, req.body);
            else
                return await classRepository.updateClassAsync(id, req.body);
        case 'DELETE':
            return await classRepository.deleteClassAsync(id);
    }
}

export default withAuthMiddleware(handler);

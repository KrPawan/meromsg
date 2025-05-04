import { withAuthMiddleware } from "@/lib/auth-middleware";
import { ClassRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const classRepository = new ClassRepository(token)
    const { id, onlyClass } = req.query;

    switch (req.method) {
        case 'GET':
            if (id)
                return await classRepository.getClassAsync(id);
            else if (onlyClass)
                return await classRepository.getOnlyClassesAsync();
            else
                return await classRepository.getAllClassesAsync();
        case 'POST':
            return await classRepository.saveClassAsync(req.body);
        case 'PUT':
            return await classRepository.updateClassAsync(id, req.body);
        case 'DELETE':
            return await classRepository.deleteClassAsync(id);
    }
}

export default withAuthMiddleware(handler);

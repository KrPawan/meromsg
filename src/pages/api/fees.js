import { withAuthMiddleware } from "@/lib/auth-middleware";
import { FeesRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const feeRepository = new FeesRepository(token)
    const { id, type, classId } = req.query;

    switch (req.method) {
        case 'GET':
            if (type == 'component')
                return await feeRepository.getAllFeeComponentsAsync();
            if (type == 'structure')
                if (classId)
                    return await feeRepository.getClassFeeStructuresAsync(classId);
                else
                    return await feeRepository.getAllFeeStructuresAsync();
        case 'POST':
            if (type == 'component')
                return await feeRepository.saveFeeComponentAsync(req.body);
            if (type == 'structure')
                return await feeRepository.saveFeeStructuresAsync(classId, req.body);
        case 'PUT':
            if (type == 'component')
                return await feeRepository.updateFeeComponentAsync(id, req.body);
        case 'DELETE':
            if (type == 'component')
                return await feeRepository.deleteFeeComponentAsync(id);
    }
}

export default withAuthMiddleware(handler);

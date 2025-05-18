import { withAuthMiddleware } from "@/lib/auth-middleware";
import { RollNumberConfigurationRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const rollNumberConfigurationRepository = new RollNumberConfigurationRepository(token);
    const { classId, id } = req.query;

    switch (req.method) {
        case 'GET':
            return rollNumberConfigurationRepository.getRollNumberConfigurationAsync(classId);
        case 'POST':
            return rollNumberConfigurationRepository.saveRollNumberConfigurationAsync(req.body);
        case 'PUT':
            return rollNumberConfigurationRepository.updateRollNumberConfigurationAsync(id, req.body);
    }
}

export default withAuthMiddleware(handler);

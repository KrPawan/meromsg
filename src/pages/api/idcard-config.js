import { withAuthMiddleware } from "@/lib/auth-middleware";
import IdCardConfigRepository from "../../../server/repository/idcard-config.repository";

const handler = async (req, res, token) => {
    const repo = new IdCardConfigRepository(token);
    switch (req.method) {
        case 'GET':
            return await repo.getConfigAsync();
        case 'POST':
            return await repo.saveOrUpdateConfigAsync(req.body, token);
    }
}

export default withAuthMiddleware(handler); 
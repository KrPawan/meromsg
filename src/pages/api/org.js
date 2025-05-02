import { withAuthMiddleware } from "@/lib/auth-middleware";
import { OrgRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const orgRepository = new OrgRepository(token)

    switch (req.method) {
        case 'GET':
            return await orgRepository.getOrgAsync(token.tenantId);
        case 'PUT':
            return await orgRepository.updateOrgAsync(token.orgId, req.body);
    }
}

export default withAuthMiddleware(handler);

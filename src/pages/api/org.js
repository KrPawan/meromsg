import { withAuthMiddleware } from "@/lib/auth-middleware";
import { OrgRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const orgRepository = new OrgRepository(token);
    const { id, type } = req.query;

    switch (req.method) {
        case 'GET':
            if (type == 'fiscalyear')
                return await orgRepository.getCurrentFiscalYearDetailAsync();
            return await orgRepository.getOrgAsync(token.tenantId);
        case 'POST':
            return await orgRepository.saveFiscalYearDetailAsync(req.body);
        case 'PUT':
            if (type == 'fiscalyear')
                return await orgRepository.updateFiscalYearDetailAsync(id, req.body);
            return await orgRepository.updateOrgAsync(token.orgId, req.body);
    }
}

export default withAuthMiddleware(handler);

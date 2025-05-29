import { withAuthMiddleware } from "@/lib/auth-middleware";
import { OrgRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const orgRepository = new OrgRepository(token);
    const { id, type } = req.query;

    switch (req.method) {
        case 'GET':
            if (type == 'fiscalyear')
                return await orgRepository.getCurrentFiscalYearDetailAsync();
            else if (type == 'designation')
                return await orgRepository.getAllDesignationsAsync();
            else if (type == 'location')
                return await orgRepository.getAllLocationsAsync();
            else if (type == 'department')
                return await orgRepository.getAllDepartmentsAsync();
            return await orgRepository.getOrgAsync(token.tenantId);
        case 'POST':
            if (type == 'designation')
                return await orgRepository.saveDesignationAsync(req.body);
            else if (type == 'location')
                return await orgRepository.saveLocationAsync(req.body);
            else if (type == 'department')
                return await orgRepository.saveDepartmentAsync(req.body);
            return await orgRepository.saveFiscalYearDetailAsync(req.body);
        case 'PUT':
            if (type == 'fiscalyear')
                return await orgRepository.updateFiscalYearDetailAsync(id, req.body);
            else if (type == 'designation')
                return await orgRepository.updateDesignationAsync(id, req.body);
            else if (type == 'location')
                return await orgRepository.updateLocationAsync(id, req.body);
            else if (type == 'department')
                return await orgRepository.updateDepartmentAsync(id, req.body);
            return await orgRepository.updateOrgAsync(token.orgId, req.body);
        case 'DELETE':
            if (type == 'designation')
                return await orgRepository.deleteDesignationAsync(id);
            else if (type == 'location')
                return await orgRepository.deleteLocationAsync(id);
            else if (type == 'department')
                return await orgRepository.deleteDepartmentAsync(id);
    }
}

export default withAuthMiddleware(handler);

import { withAuthMiddleware } from "@/lib/auth-middleware";
import { UserRoleRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const userRoleRepository = new UserRoleRepository(token)
    const { id } = req.query;

    switch (req.method) {
        case 'GET':
            return await userRoleRepository.getAllUserRolesAsync();
        case 'POST':
            return await userRoleRepository.saveUserRoleAsync(req.body);
        case 'PUT':
            return await userRoleRepository.updateUserRoleAsync(id, req.body);
        case 'DELETE':
            return await userRoleRepository.deleteUserRoleAsync(id);
    }
}

export default withAuthMiddleware(handler);

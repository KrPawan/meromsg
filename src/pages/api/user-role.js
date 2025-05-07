import { withAuthMiddleware } from "@/lib/auth-middleware";
import { UserRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const userRepository = new UserRepository(token)
    const { id } = req.query;

    switch (req.method) {
        case 'GET':
            return await userRepository.getAllUserRolesAsync();
        case 'POST':
            return await userRepository.saveUserRoleAsync(req.body);
        case 'PUT':
            return await userRepository.updateUserRoleAsync(id, req.body);
        case 'DELETE':
            return await userRepository.deleteUserRoleAsync(id);
    }
}

export default withAuthMiddleware(handler);

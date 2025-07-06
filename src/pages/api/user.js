import { withAuthMiddleware } from "@/lib/auth-middleware";
import { UserRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const userRepository = new UserRepository(token)
    const { id, type } = req.query;

    switch (req.method) {
        case 'GET':
            if (id)
                return await userRepository.getUserAsync(id);
            else if (type == 'my-profile')
                return await userRepository.getUserAsync(token.id);
            else
                return await userRepository.getAllUsersAsync();
        case 'POST':
            return await userRepository.saveUserAsync(req.body);
        case 'PUT':
            return await userRepository.updateUserAsync(id, req.body);
        case 'DELETE':
            return await userRepository.deleteUserAsync(id);
    }
}

export default withAuthMiddleware(handler);

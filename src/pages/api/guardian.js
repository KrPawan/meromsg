import { withAuthMiddleware } from "@/lib/auth-middleware";
import { StudentRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const studentRepository = new StudentRepository(token);
    const { type, id } = req.query;

    switch (req.method) {
        case 'GET':
            if (type == 'my-child')
                return await studentRepository.getStudentAsync(token.tenantId);
            if (type == 'my-children')
                return await studentRepository.getStudentByParentIdAsync(token.userId);
    }
}

export default withAuthMiddleware(handler);

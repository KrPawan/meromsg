import { withAuthMiddleware } from "@/lib/auth-middleware";
import { StudentRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    let { id } = req.query;

    const studentRepository = new StudentRepository(token);
    switch (req.method) {
        case 'GET':
            if (id) {
                return await studentRepository.getStudentAsync(id);
            } else {
                return await studentRepository.getAllStudentAsync(req.query);
            }
        case 'POST':
            return await studentRepository.saveStudentAsync(req.body);
        case 'PUT':
            if (id)
                return await studentRepository.updateStudentAsync(id, req.body);
            else { return { "error": "Bad Request" }; }
        case 'DELETE':
            if (id)
                return await studentRepository.deleteStudentAsync(id);
            else { return { "error": "Bad Request" }; }
    }
}

export default withAuthMiddleware(handler);

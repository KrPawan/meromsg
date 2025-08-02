import { withAuthMiddleware } from "@/lib/auth-middleware";
import { StudentRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    let { id, action, email } = req.query;

    const studentRepository = new StudentRepository(token);
    switch (req.method) {
        case 'GET':
            if (id) {
                return await studentRepository.getStudentAsync(id);
            } else if (email && action == 'guardiansearch') {
                return await studentRepository.getGuardianByEmailAsync(email);
            } else {
                return await studentRepository.getAllStudentAsync(req.query);   
            }
        case 'POST':
            if (req.query.action === 'promote') {
                const { classId, targetClassId, targetSectionId, studentIds } = req.body;
                return await studentRepository.promoteStudents(classId, targetClassId, targetSectionId, studentIds);
            }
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

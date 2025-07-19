import { withAuthMiddleware } from "@/lib/auth-middleware";
import { AssignmentRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const assignmentRepository = new AssignmentRepository(token);
    const { id, classId, sectionId, subjectId, facultyId, startDate, endDate } = req.query;

    switch (req.method) {
        case 'GET':
            if (id) {
                return await assignmentRepository.getAssignmentByIdAsync(id);
            } else if (classId && subjectId) {
                return await assignmentRepository.getAssignmentBySubjectAsync(classId, subjectId, sectionId);
            } else if (classId) {
                return await assignmentRepository.getAssignmentByClassAsync(classId, sectionId);
            } else if (facultyId) {
                return await assignmentRepository.getAssignmentByFacultyAsync(facultyId);
            } else if (classId && startDate && endDate) {
                return await assignmentRepository.getAssignmentByDateRangeAsync(classId, startDate, endDate, sectionId);
            } else {
                return await assignmentRepository.getAllAssignmentAsync();
            }
        case 'POST':
            return await assignmentRepository.saveAssignmentAsync(req.body);
        case 'PUT':
            return await assignmentRepository.updateAssignmentAsync(id, req.body);
        case 'DELETE':
            return await assignmentRepository.deleteAssignmentAsync(id);
        default:
            res.status(405).json({ error: 'Method not allowed' });
    }
}

export default withAuthMiddleware(handler); 
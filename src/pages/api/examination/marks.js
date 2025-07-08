import { ExaminationRepository } from "../../../../server/repository";
import { withAuthMiddleware } from "../../../lib/auth-middleware";

const handler = async (req, res, token) => {
    const examinationRepository = new ExaminationRepository(token);

    switch (req.method) {
        case 'GET':
            const { id, studentId, examId, examType, subjectId } = req.query;
            if (id) {
                const studentExamMark = await examinationRepository.getStudentExamMarkByIdAsync(id);
                return res.status(200).json(studentExamMark);
            } else if (studentId) {
                const studentExamMarks = await examinationRepository.getStudentExamMarksByStudentIdAsync(studentId);
                return res.status(200).json(studentExamMarks);
            } else if (examId && examType) {
                if (subjectId) {
                    const studentExamMarks = await examinationRepository.getStudentExamMarksByExamAndSubjectAsync(examId, examType, subjectId);
                    return res.status(200).json(studentExamMarks);
                } else {
                    const studentExamMarks = await examinationRepository.getStudentExamMarksByExamIdAsync(examId, examType);
                    return res.status(200).json(studentExamMarks);
                }
            } else {
                const studentExamMarks = await examinationRepository.getAllStudentExamMarksAsync();
                return res.status(200).json(studentExamMarks);
            }

        case 'POST':
            const savedStudentExamMark = await examinationRepository.saveStudentExamMarkAsync(req.body);
            return res.status(201).json(savedStudentExamMark);

        case 'PUT':
            const { id: updateId } = req.query;
            if (!updateId) {
                return res.status(400).json({ error: 'Student Exam Mark ID is required' });
            }
            const updatedStudentExamMark = await examinationRepository.updateStudentExamMarkAsync(updateId, req.body);
            return res.status(200).json(updatedStudentExamMark);

        case 'DELETE':
            const { id: deleteId } = req.query;
            if (!deleteId) {
                return res.status(400).json({ error: 'Student Exam Mark ID is required' });
            }
            await examinationRepository.deleteStudentExamMarkAsync(deleteId);
            return res.status(204).end();

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
}

export default withAuthMiddleware(handler);
import { ExaminationRepository } from "../../../../../server/repository";
import { withAuthMiddleware } from "../../../../lib/auth-middleware";

const handler = async (req, res, token) => {
    const examinationRepository = new ExaminationRepository(token);

    switch (req.method) {
        case 'GET':
            const { studentId, examId, examType } = req.query;
            if (studentId) {
                const studentExamMarks = await examinationRepository.getStudentExamMarkViewByStudentIdAsync(studentId);
                return res.status(200).json(studentExamMarks);
            } else if (examId && examType) {
                const studentExamMarks = await examinationRepository.getStudentExamMarkViewByExamIdAsync(examId, examType);
                return res.status(200).json(studentExamMarks);
            } else {
                const studentExamMarks = await examinationRepository.getStudentExamMarkViewAsync();
                return res.status(200).json(studentExamMarks);
            }

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
}

export default withAuthMiddleware(handler);
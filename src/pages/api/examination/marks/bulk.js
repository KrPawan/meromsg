import { ExaminationRepository } from "../../../../../server/repository";
import { withAuthMiddleware } from "../../../../lib/auth-middleware";

const handler = async (req, res, token) => {
    const examinationRepository = new ExaminationRepository(token);

    switch (req.method) {
        case 'POST':
            const savedStudentExamMarks = await examinationRepository.saveBulkStudentExamMarksAsync(req.body);
            return res.status(201).json(savedStudentExamMarks);

        case 'PUT':
            const updatedStudentExamMarks = await examinationRepository.updateBulkStudentExamMarksAsync(req.body);
            return res.status(200).json(updatedStudentExamMarks);

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
}

export default withAuthMiddleware(handler);
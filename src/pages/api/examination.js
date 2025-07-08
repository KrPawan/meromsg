import { ExaminationRepository } from "../../../server/repository";
import { withAuthMiddleware } from "../../lib/auth-middleware";

const handler = async (req, res, token) => {
    const examinationRepository = new ExaminationRepository(token);
    try {
        switch (req.method) {
            case 'GET': {
                const { id, academicYearId } = req.query;
                if (id) {
                    const examination = await examinationRepository.getExaminationByIdAsync(id);
                    return res.status(200).json(examination);
                } else if (academicYearId) {
                    const examinations = await examinationRepository.getExaminationsByAcademicYearIdAsync(academicYearId);
                    return res.status(200).json(examinations);
                } else {
                    const examinations = await examinationRepository.getAllExaminationsAsync();
                    return res.status(200).json(examinations);
                }
            }
            case 'POST': {
                const savedExamination = await examinationRepository.saveExaminationAsync(req.body);
                return res.status(201).json(savedExamination);
            }
            case 'PUT': {
                const { id } = req.query;
                if (!id) return res.status(400).json({ error: 'Examination ID is required' });
                const updatedExamination = await examinationRepository.updateExaminationAsync(id, req.body);
                return res.status(200).json(updatedExamination);
            }
            case 'DELETE': {
                const { id } = req.query;
                if (!id) return res.status(400).json({ error: 'Examination ID is required' });
                await examinationRepository.deleteExaminationAsync(id);
                return res.status(204).end();
            }
            default:
                return res.status(405).json({ error: 'Method not allowed' });
        }
    } catch (error) {
        console.error('Examination API error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

export default withAuthMiddleware(handler);
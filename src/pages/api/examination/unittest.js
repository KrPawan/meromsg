import { ExaminationRepository } from "../../../../server/repository";
import { withAuthMiddleware } from "../../../lib/auth-middleware";

const handler = async (req, res, token) => {
    const examinationRepository = new ExaminationRepository(token);

    switch (req.method) {
        case 'GET':
            const { id, classId } = req.query;
            if (id) {
                const unitTest = await examinationRepository.getUnitTestByIdAsync(id);
                return res.status(200).json(unitTest);
            } else if (classId) {
                const unitTests = await examinationRepository.getUnitTestsByClassIdAsync(classId);
                return res.status(200).json(unitTests);
            } else {
                const unitTests = await examinationRepository.getAllUnitTestsAsync();
                return res.status(200).json(unitTests);
            }

        case 'POST':
            const savedUnitTest = await examinationRepository.saveUnitTestAsync(req.body);
            return res.status(201).json(savedUnitTest);

        case 'PUT':
            const { id: updateId } = req.query;
            if (!updateId) {
                return res.status(400).json({ error: 'Unit Test ID is required' });
            }
            const updatedUnitTest = await examinationRepository.updateUnitTestAsync(updateId, req.body);
            return res.status(200).json(updatedUnitTest);

        case 'DELETE':
            const { id: deleteId } = req.query;
            if (!deleteId) {
                return res.status(400).json({ error: 'Unit Test ID is required' });
            }
            await examinationRepository.deleteUnitTestAsync(deleteId);
            return res.status(204).end();

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
}

export default withAuthMiddleware(handler);
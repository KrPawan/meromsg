import { withAuthMiddleware } from "@/lib/auth-middleware";
import { StudentFeeRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const { studentId, feeComponentId } = req.query;

    const studentFeeRepository = new StudentFeeRepository(token);

    switch (req.method) {
        case 'GET':
            return await studentFeeRepository.getStudentComponents(studentId);
        case 'POST':
            return await studentFeeRepository.assignComponent(req.body);
        case 'DELETE':
            return await studentFeeRepository.unassignComponent(studentId, feeComponentId);
    }
}

export default withAuthMiddleware(handler);

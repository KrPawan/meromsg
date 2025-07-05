import { withAuthMiddleware } from "@/lib/auth-middleware";
import { PayrollRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const payrollRepository = new PayrollRepository(token)
    const { id, type, classId, userId, bonusId } = req.query;

    switch (req.method) {
        case 'GET':
            if (type == 'component')
                return await payrollRepository.getAllSalaryComponentsAsync();
            if (type == 'structure')
                if (classId)
                    return await payrollRepository.getClassSalaryStructuresAsync(classId);
                else
                    return await payrollRepository.getAllSalaryStructuresAsync();
            if (type == 'employee-salary' && userId)
                return await payrollRepository.getEmployeeSalaryAsync(userId);
        case 'POST':
            if (type == 'component')
                return await payrollRepository.saveSalaryComponentAsync(req.body);
            if (type == 'structure')
                return await payrollRepository.saveSalaryStructuresAsync(classId, req.body);
            if (type == 'employee-salary' && userId)
                return await payrollRepository.saveEmployeeSalaryAsync(userId, req.body);
        case 'PUT':
            if (type == 'component')
                return await payrollRepository.updateSalaryComponentAsync(id, req.body);
            if (type == 'employee-salary' && userId)
                return await payrollRepository.updateEmployeeSalaryAsync(userId, req.body);
        case 'DELETE':
            if (type == 'component')
                return await payrollRepository.deleteSalaryComponentAsync(id);
    }
}

export default withAuthMiddleware(handler);

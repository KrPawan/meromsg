import { withAuthMiddleware } from "@/lib/auth-middleware";
import { PayrollRepository, HRMSRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const payrollRepository = new PayrollRepository(token);
    const hrmsRepository = new HRMSRepository(token);
    const { id, type, classId, userId, bonusId, month, year } = req.query;

    switch (req.method) {
        case 'GET':
            if (type == 'component')
                return await payrollRepository.getAllSalaryComponentsAsync();
            if (type == 'structure')
                if (classId)
                    return await payrollRepository.getClassSalaryStructuresAsync(classId);
                else
                    return await payrollRepository.getAllSalaryStructuresAsync();
            if (type == 'my-salary')
                return await payrollRepository.getEmployeeSalaryAsync(token.id);
            if (type == 'employee-salary' && userId)
                return await payrollRepository.getEmployeeSalaryAsync(userId);
            if (type == 'salary-sheets')
                return await payrollRepository.getAllSalarySheetsAsync();
            if (type == 'salary-sheet' && id)
                return await payrollRepository.getSalarySheetAsync(id);
            if (type == 'salary-sheet-by-month' && month && year)
                return await payrollRepository.getSalarySheetByMonthAsync(month, year);
            if (type == 'salary-with-attendance' && userId && month && year)
                return await hrmsRepository.calculateSalaryWithAttendanceAsync(userId, parseInt(month), parseInt(year));
        case 'POST':
            if (type == 'component')
                return await payrollRepository.saveSalaryComponentAsync(req.body);
            if (type == 'structure')
                return await payrollRepository.saveSalaryStructuresAsync(classId, req.body);
            if (type == 'employee-salary' && userId)
                return await payrollRepository.saveEmployeeSalaryAsync(userId, req.body);
            if (type == 'create-salary-sheet')
                return await payrollRepository.createSalarySheetAsync(req.body.month, req.body.year, req.body.employees);
            if (type == 'attendance-salary-sheet')
                return await payrollRepository.createAttendanceBasedSalarySheetAsync(req.body.month, req.body.year);
        case 'PUT':
            if (type == 'component')
                return await payrollRepository.updateSalaryComponentAsync(id, req.body);
            if (type == 'employee-salary' && userId)
                return await payrollRepository.updateEmployeeSalaryAsync(userId, req.body);
            if (type == 'approve-salary-sheet' && id)
                return await payrollRepository.approveSalarySheetAsync(id, token.userId);
            if (type == 'process-salary-payment' && id)
                return await payrollRepository.processSalaryPaymentAsync(id);
        case 'DELETE':
            if (type == 'component')
                return await payrollRepository.deleteSalaryComponentAsync(id);
            if (type == 'salary-sheet' && id)
                return await payrollRepository.deleteSalarySheetAsync(id);
    }
}

export default withAuthMiddleware(handler);

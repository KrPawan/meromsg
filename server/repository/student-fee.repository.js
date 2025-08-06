import Database from "../db-config/database";
import { FeeEstimate, StudentFeeComponent } from "../models";
import FeesRepository from "./fees.repository";
import StudentRepository from "./student.repository";

export default class StudentFeeRepository {

    constructor(user) {
        this.feeEstimateTable = new Database(FeeEstimate, user);
        this.feeRepository = new FeesRepository(user);
        this.studentRepository = new StudentRepository(user);
        this.studentFeeComponentTable = new Database(StudentFeeComponent, user);
    }

    async getStudentCurrentMonthFeeEstimatesAsync(studentId) {
        const currentDate = this.feeEstimateTable.currentDate();
        let currentMonthFeeEstimate = await this.feeEstimateTable.singleOrDefault({ [Database.Operators.AND]: [{ "year": { [Database.Operators.EQUALS]: currentDate.year } }, { "month": { [Database.Operators.EQUALS]: currentDate.month } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] });
        if (currentMonthFeeEstimate)
            currentMonthFeeEstimate.feeComponents = JSON.parse(currentMonthFeeEstimate.feeComponents);

        return currentMonthFeeEstimate;
    }

    async getStudentPendingFeeEstimatesAsync(studentId) {
        return await this.feeEstimateTable.fetchAsync({ [Database.Operators.AND]: [{ "billId": { [Database.Operators.IS]: null } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] });
    }

    async generateStudentFeeEstimateAsync(studentId) {
        const currentDate = this.feeEstimateTable.currentDate();
        let student = await this.studentRepository.getOnlyStudentAsync(studentId);
        if (student.billingStartDate) {
            const billingStartDate = this.feeEstimateTable.getDateTime(student.billingStartDate);
            if (currentDate.year <= billingStartDate.year && currentDate.month < billingStartDate.month) {
                return false;
            }
        }

        let currentMonthFeeEstimate = await this.getStudentCurrentMonthFeeEstimatesAsync(studentId);
        if (currentMonthFeeEstimate == null) {
            // 1. Get student-level fee components
            const studentFeeComponents = await this.studentFeeComponentTable.fetchAsync({ studentId: { [Database.Operators.EQUALS]: studentId } });

            // 2. Get class-level fee components
            const classFees = await this.feeRepository.getClassFeeStructuresAsync(student.classId);

            let classFeeStructures = classFees.feeStructures.length > 0 ? classFees.feeStructures.filter(fs => !studentFeeComponents.some(fc => fc.feeComponentId == fs.feeComponentId)) : classFees.feeComponents.filter(fs => fs.isApplicableForAll && !studentFeeComponents.some(fc => fc.feeComponentId == fs.feeComponentId))
            classFeeStructures = classFeeStructures.filter(fs =>
                (fs.payFrequency != "quaterly" && fs.payFrequency != "halfyearly") ||
                ((fs.payFrequency == "quaterly" || fs.payFrequency == "halfyearly") && fs.occurances.includes(String((new Date()).getMonth() + 1)))
            );

            studentFeeComponents.forEach(sfc => {
                const feeComponent = classFees.feeComponents.find(fc => fc.id == sfc.feeComponentId);
                if (feeComponent) {
                    sfc.name = feeComponent.name;
                    sfc.occurances = feeComponent.occurances;
                    sfc.payFrequency = feeComponent.payFrequency;
                }
            })

            // 3. Combine both lists
            const allFeeComponents = [
                ...classFeeStructures,
                ...studentFeeComponents
            ];

            // 4. Calculate total amount
            let totalAmount = 0;
            allFeeComponents.forEach(fc => {
                totalAmount += +(fc.amount ?? 0);
            });

            // 5. Store the combined list in the fee estimate
            const feeEstimate = {
                studentId: studentId,
                year: currentDate.year,
                month: currentDate.month,
                totalAmount: totalAmount,
                feeComponents: JSON.stringify(allFeeComponents),
            };

            await this.feeEstimateTable.insertAsync(feeEstimate);
            return true;
        }

        return false;
    }

    async reGenerateStudentFeeEstimateAsync(studentId) {
        const currentDate = this.feeEstimateTable.currentDate();
        let currentMonthFeeEstimate = await this.feeEstimateTable.singleOrDefault({ [Database.Operators.AND]: [{ "year": { [Database.Operators.EQUALS]: currentDate.year } }, { "month": { [Database.Operators.EQUALS]: currentDate.month } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] });
        if (currentMonthFeeEstimate != null) {
            let student = await this.studentRepository.getOnlyStudentAsync(studentId);
            const classFees = await this.feeRepository.getClassFeeStructuresAsync(student.classId);
            let classFeeStructures = classFees.feeStructures.length > 0 ? classFees.feeStructures : classFees.feeComponents;
            classFeeStructures = classFeeStructures.filter(fs =>
                (fs.payFrequency != "quaterly" && fs.payFrequency != "halfyearly") ||
                ((fs.payFrequency == "quaterly" || fs.payFrequency == "halfyearly") && fs.occurances.includes(String((new Date()).getMonth() + 1)))
            );

            // Get student-level fee components
            const studentFeeComponents = await this.studentFeeComponentTable.fetchAsync({
                studentId: { [Database.Operators.EQUALS]: studentId }
            });

            // Combine all lists
            const allFeeComponents = [
                ...classFeeStructures,
                ...studentFeeComponents
            ];

            // Calculate total amount
            let totalAmount = 0;
            allFeeComponents.forEach(fc => {
                totalAmount += +(fc.amount ?? 0);
            });

            currentMonthFeeEstimate.feeComponents = JSON.stringify(allFeeComponents);
            currentMonthFeeEstimate.totalAmount = totalAmount;
            await this.feeEstimateTable.updateAsync(currentMonthFeeEstimate);
            return true;
        }

        return false;
    }

    async updateStudentFeeEstimatesAsync(feeEstimates) {
        return await this.feeEstimateTable.updateBulkAsync(feeEstimates);
    }

    async assignComponent(studentFeeComponent) {
        // Check if already exists
        const existing = await this.studentFeeComponentTable.fetchAsync({
            studentId: { [Database.Operators.EQUALS]: studentFeeComponent.studentId },
            feeComponentId: { [Database.Operators.EQUALS]: studentFeeComponent.feeComponentId }
        });
        if (existing && existing.length > 0) {
            // Update amount if changed
            if (studentFeeComponent.amount !== undefined && existing[0].amount !== studentFeeComponent.amount) {
                await this.studentFeeComponentTable.updateAsync(existing[0].id, { amount: studentFeeComponent.amount });
            }
            return existing[0];
        }

        return await this.studentFeeComponentTable.insertAsync(studentFeeComponent);
    }

    async unassignComponent(studentId, feeComponentId) {
        return await this.studentFeeComponentTable.deleteBulkByFilterAsync({
            studentId: { [Database.Operators.EQUALS]: studentId },
            feeComponentId: { [Database.Operators.EQUALS]: feeComponentId }
        });
    }

    async getStudentComponents(studentId) {
        return await this.studentFeeComponentTable.fetchAsync({
            studentId: { [Database.Operators.EQUALS]: studentId }
        });
    }

    async getComponentStudents(feeComponentId) {
        return await this.studentFeeComponentTable.fetchAsync({
            feeComponentId: { [Database.Operators.EQUALS]: feeComponentId }
        });
    }
}

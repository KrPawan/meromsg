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

    async getStudentGivenDateFeeEstimatesAsync(studentId, year, month) {
        let currentMonthFeeEstimate = await this.feeEstimateTable.singleOrDefault({ [Database.Operators.AND]: [{ "year": { [Database.Operators.EQUALS]: year } }, { "month": { [Database.Operators.EQUALS]: month } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] });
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

        let fromDate = student.lastEstimateGeneratedOn ? new Date(student.lastEstimateGeneratedOn) : new Date(student.billingStartDate);
        const toDate = new Date();
        while (this.feeEstimateTable.compareYearMonth(fromDate, toDate) != 1) {
            let currentMonthFeeEstimate = await this.getStudentGivenDateFeeEstimatesAsync(studentId, fromDate.getFullYear(), fromDate.getMonth() + 1);
            if (currentMonthFeeEstimate == null) {
                // 1. Get student-level fee components
                const studentFeeComponents = await this.studentFeeComponentTable.fetchAsync({ studentId: { [Database.Operators.EQUALS]: studentId } });

                // 2. Get class-level fee components
                const classFees = await this.feeRepository.getClassFeeStructuresAsync(student.classId);

                // 3. Process class-level fee structures - only include those that don't have student-specific overrides
                let classFeeStructures = [];
                if (classFees.feeStructures && classFees.feeStructures.length > 0) {
                    classFeeStructures = classFees.feeStructures.filter(fs =>
                        !studentFeeComponents.some(sfc => sfc.feeComponentId == fs.feeComponentId)
                    );
                } else if (classFees.feeComponents && classFees.feeComponents.length > 0) {
                    // Fallback to fee components marked as applicable for all
                    classFeeStructures = classFees.feeComponents.filter(fc =>
                        fc.isApplicableForAll && !studentFeeComponents.some(sfc => sfc.feeComponentId == fc.id)
                    );
                }

                // 4. Filter class fee structures based on payment frequency and current month
                classFeeStructures = classFeeStructures.filter(fs => {
                    if (fs.payFrequency === "quaterly" || fs.payFrequency === "halfyearly") {
                        return fs.occurances && fs.occurances.includes(String((new Date()).getMonth() + 1));
                    }
                    return true; // Monthly, yearly, or one-time fees
                });

                // 5. Enhance student fee components with additional information
                studentFeeComponents.forEach(sfc => {
                    const feeComponent = classFees.feeComponents.find(fc => fc.id == sfc.feeComponentId);
                    if (feeComponent) {
                        sfc.name = feeComponent.name;
                        sfc.occurances = feeComponent.occurances;
                        sfc.payFrequency = feeComponent.payFrequency;
                    }
                });

                // 6. Filter student fee components based on payment frequency and current month
                const applicableStudentComponents = studentFeeComponents.filter(sfc => {
                    if (sfc.payFrequency === "quaterly" || sfc.payFrequency === "halfyearly") {
                        return sfc.occurances && sfc.occurances.includes(String((new Date()).getMonth() + 1));
                    }
                    return true; // Monthly, yearly, or one-time fees
                });

                // 7. Combine both lists - student-specific components take precedence
                const allFeeComponents = [
                    ...classFeeStructures,
                    ...applicableStudentComponents
                ];

                // 8. Calculate total amount
                let totalAmount = 0;
                allFeeComponents.forEach(fc => {
                    totalAmount += +(fc.amount ?? 0);
                });

                // 9. Store the combined list in the fee estimate
                const feeEstimate = {
                    studentId: studentId,
                    year: fromDate.getFullYear(),
                    month: fromDate.getMonth() + 1,
                    totalAmount: totalAmount,
                    feeComponents: JSON.stringify(allFeeComponents),
                };

                await this.feeEstimateTable.insertAsync(feeEstimate);
            }

            fromDate.setMonth(fromDate.getMonth() + 1);
        }

        await this.studentRepository.updateStudentPropertiesAsync(studentId, { lastEstimateGeneratedOn: this.feeEstimateTable.getCurrentDateOnlyString() });

        return true;
    }

    async reGenerateStudentFeeEstimateAsync(studentId) {
        const currentDate = this.feeEstimateTable.currentDate();
        let student = await this.studentRepository.getOnlyStudentAsync(studentId);
        if (student.billingStartDate) {
            const billingStartDate = this.feeEstimateTable.getDateTime(student.billingStartDate);
            if (currentDate.year <= billingStartDate.year && currentDate.month < billingStartDate.month) {
                return false;
            }
        }

        // 1. Get student-level fee components
        const studentFeeComponents = await this.studentFeeComponentTable.fetchAsync({ studentId: { [Database.Operators.EQUALS]: studentId } });

        // 2. Get class-level fee components
        const classFees = await this.feeRepository.getClassFeeStructuresAsync(student.classId);

        // 3. Process class-level fee structures - only include those that don't have student-specific overrides
        let classFeeStructures = [];
        if (classFees.feeStructures && classFees.feeStructures.length > 0) {
            classFeeStructures = classFees.feeStructures.filter(fs =>
                !studentFeeComponents.some(sfc => sfc.feeComponentId == fs.feeComponentId)
            );
        } else if (classFees.feeComponents && classFees.feeComponents.length > 0) {
            // Fallback to fee components marked as applicable for all
            classFeeStructures = classFees.feeComponents.filter(fc =>
                fc.isApplicableForAll && !studentFeeComponents.some(sfc => sfc.feeComponentId == fc.id)
            );
        }

        // 4. Filter class fee structures based on payment frequency and current month
        classFeeStructures = classFeeStructures.filter(fs => {
            if (fs.payFrequency === "quaterly" || fs.payFrequency === "halfyearly") {
                return fs.occurances && fs.occurances.includes(String((new Date()).getMonth() + 1));
            }
            return true; // Monthly, yearly, or one-time fees
        });

        // 5. Enhance student fee components with additional information
        studentFeeComponents.forEach(sfc => {
            const feeComponent = classFees.feeComponents.find(fc => fc.id == sfc.feeComponentId);
            if (feeComponent) {
                sfc.name = feeComponent.name;
                sfc.occurances = feeComponent.occurances;
                sfc.payFrequency = feeComponent.payFrequency;
            }
        });

        // 6. Filter student fee components based on payment frequency and current month
        const applicableStudentComponents = studentFeeComponents.filter(sfc => {
            if (sfc.payFrequency === "quaterly" || sfc.payFrequency === "halfyearly") {
                return sfc.occurances && sfc.occurances.includes(String((new Date()).getMonth() + 1));
            }
            return true; // Monthly, yearly, or one-time fees
        });

        // 7. Combine both lists - student-specific components take precedence
        const allFeeComponents = [
            ...classFeeStructures,
            ...applicableStudentComponents
        ];

        // 8. Calculate total amount
        let totalAmount = 0;
        allFeeComponents.forEach(fc => {
            totalAmount += +(fc.amount ?? 0);
        });

        let fromDate = student.lastEstimateGeneratedOn ? new Date(student.lastEstimateGeneratedOn) : new Date(student.billingStartDate);
        const toDate = new Date();

        while (this.feeEstimateTable.compareYearMonth(fromDate, toDate) != 1) {
            let givenMonthFeeEstimate = await this.getStudentGivenDateFeeEstimatesAsync(studentId, fromDate.getFullYear(), fromDate.getMonth() + 1);
            if (givenMonthFeeEstimate != null) {
                givenMonthFeeEstimate.feeComponents = JSON.stringify(allFeeComponents);
                givenMonthFeeEstimate.totalAmount = totalAmount;
                await this.feeEstimateTable.updateAsync(givenMonthFeeEstimate.id, givenMonthFeeEstimate);
            }

            fromDate.setMonth(fromDate.getMonth() + 1);
        }

        await this.studentRepository.updateStudentPropertiesAsync(studentId, { lastEstimateGeneratedOn: this.feeEstimateTable.getCurrentDateOnlyString() });

        return true;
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
            await this.reGenerateStudentFeeEstimateAsync(studentFeeComponent.studentId);
            return existing[0];
        }

        let result = await this.studentFeeComponentTable.insertAsync(studentFeeComponent);
        await this.reGenerateStudentFeeEstimateAsync(studentFeeComponent.studentId);
        return result;
    }

    async unassignComponent(studentId, feeComponentId) {
        await this.studentFeeComponentTable.deleteBulkByFilterAsync({
            studentId: { [Database.Operators.EQUALS]: studentId },
            feeComponentId: { [Database.Operators.EQUALS]: feeComponentId }
        });
        await this.reGenerateStudentFeeEstimateAsync(studentId);
        return true;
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

    async regenerateClassFeeEstimatesAsync(classId) {
        const currentDate = this.feeEstimateTable.currentDate();

        // Get all students in the class
        const studentRepository = new StudentRepository(this.user);
        // const students = await studentRepository.getStudentsByClassAsync(classId);
        const students = await studentRepository.getAllStudentAsync({ classId: classId });

        let successCount = 0;
        let errorCount = 0;

        for (const student of students) {
            try {
                const result = await this.reGenerateStudentFeeEstimateAsync(student.id);
                if (result) {
                    successCount++;
                }
            } catch (error) {
                console.error(`Error regenerating fee estimate for student ${student.id}:`, error);
                errorCount++;
            }
        }

        return {
            totalStudents: students.length,
            successCount,
            errorCount
        };
    }
}

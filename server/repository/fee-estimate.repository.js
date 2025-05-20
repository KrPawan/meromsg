import Database from "../db-config/database";
import { FeeEstimate } from "../models";
import FeesRepository from "./fees.repository";
import StudentRepository from "./student.repository";

export default class FeeEstimateRepository {

    constructor(user) {
        this.feeEstimateTable = new Database(FeeEstimate, user);
        this.feeRepository = new FeesRepository(user);
        this.studentRepository = new StudentRepository(user);
    }

    async getStudentCurrentMonthFeeEstimatesAsync(studentId) {
        const currentDate = this.getCurrentDate();
        let currentMonthFeeEstimate = await this.feeEstimateTable.singleOrDefault({ [Database.Operators.AND]: [{ "year": { [Database.Operators.EQUALS]: currentDate.year } }, { "month": { [Database.Operators.EQUALS]: currentDate.month } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] });
        if (currentMonthFeeEstimate)
            currentMonthFeeEstimate.feeComponents = JSON.parse(currentMonthFeeEstimate.feeComponents);

        return currentMonthFeeEstimate;
    }

    async getStudentPendingFeeEstimatesAsync(studentId) {
        return await this.feeEstimateTable.fetchAsync({ [Database.Operators.AND]: [{ "billId": { [Database.Operators.IS]: null } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] });
    }

    async generateStudentFeeEstimateAsync(studentId) {
        const currentDate = this.getCurrentDate();
        let student = await this.studentRepository.getOnlyStudentAsync(studentId);
        let currentMonthFeeEstimate = await this.getStudentCurrentMonthFeeEstimatesAsync(studentId);
        if (currentMonthFeeEstimate == null) {
            const classFees = await this.feeRepository.getClassFeeStructuresAsync(student.classId);
            classFees.feeStructures = classFees.feeStructures.length > 0 ? classFees.feeStructures : classFees.feeComponents;
            classFees.feeStructures = classFees.feeStructures.filter(fs => (fs.payFrequency != "quaterly" && fs.payFrequency != "halfyearly") || ((fs.payFrequency == "quaterly" || fs.payFrequency == "halfyearly") && fs.occurances.includes(String((new Date()).getMonth() + 1))));

            let totalAmount = 0;
            classFees.feeStructures.forEach(fs => {
                totalAmount += (+(fs.amount ?? 0));
            })

            const feeEstimate = {
                studentId: studentId,
                year: currentDate.year,
                month: currentDate.month,
                totalAmount: totalAmount,
                feeComponents: JSON.stringify(classFees.feeStructures),
            }

            await this.feeEstimateTable.insertAsync(feeEstimate);
            return true;
        }

        return false;
    }

    async reGenerateStudentFeeEstimateAsync(studentId) {
        const currentDate = this.getCurrentDate();
        let currentMonthFeeEstimate = await this.feeEstimateTable.singleOrDefault({ [Database.Operators.AND]: [{ "year": { [Database.Operators.EQUALS]: currentDate.year } }, { "month": { [Database.Operators.EQUALS]: currentDate.month } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] });
        if (currentMonthFeeEstimate != null) {
            const classFees = await this.feeRepository.getClassFeeStructuresAsync(student.classId);
            classFees.feeStructures = classFees.feeStructures.length > 0 ? classFees.feeStructures : classFees.feeComponents;
            classFees.feeStructures = classFees.feeStructures.filter(fs => (fs.payFrequency != "quaterly" && fs.payFrequency != "halfyearly") || ((fs.payFrequency == "quaterly" || fs.payFrequency == "halfyearly") && fs.occurances.includes(String((new Date()).getMonth() + 1))));

            let totalAmount = 0;
            classFees.feeStructures.forEach(fs => {
                totalAmount += (+(fs.amount ?? 0));
            })

            currentMonthFeeEstimate.feeComponents = JSON.stringify(classFees.feeStructures);
            await this.feeEstimateTable.updateAsync(currentMonthFeeEstimate);
            return true;
        }

        return false;
    }

    async updateStudentFeeEstimatesAsync(feeEstimates) {
        return await this.feeEstimateTable.updateBulkAsync(feeEstimates);
    }

    getCurrentDate() {
        const now = new Date();

        //// Format as "YYYY-MM-DD HH:mm:ss"
        //const year = now.getFullYear();
        //const month = String(now.getMonth() + 1).padStart(2, "0");
        //const day = String(now.getDate()).padStart(2, "0");

        return { year: now.getFullYear(), month: now.getMonth() + 1 };
    }
}

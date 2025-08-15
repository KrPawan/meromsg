import Database from "../db-config/database";
import { Billing } from "../models";
import StudentFeeRepository from "./student-fee.repository";
import NumberConfigurationRepository from "./number-configuration.repository";
import OrgRepository from "./org.repository";

export default class BillingRepository {

    constructor(user) {
        this.billingTable = new Database(Billing, user);
        this.studentFeeRepository = new StudentFeeRepository(user);
        this.numberConfigurationRepository = new NumberConfigurationRepository(user);
        this.orgRepository = new OrgRepository(user);
    }

    async getPendingBillsAsync(studentId) {
        return await this.billingTable.fetchAsync({ [Database.Operators.AND]: [{ "status": { [Database.Operators.IN]: ["unpaid", "partial"] } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] })
    }

    async getPaidBillsAsync(studentId) {
        return await this.billingTable.fetchAsync({ [Database.Operators.AND]: [{ "status": { [Database.Operators.EQUALS]: "paid" } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] })
    }

    async getEstimatedBillAsync(studentId) {
        const currentMonthFeeEstimate = await this.studentFeeRepository.getStudentCurrentMonthFeeEstimatesAsync(studentId);
        if (!currentMonthFeeEstimate || !currentMonthFeeEstimate.billId) {
            await this.studentFeeRepository.generateStudentFeeEstimateAsync(studentId);
            let pendingFeeEstimates = await this.studentFeeRepository.getStudentPendingFeeEstimatesAsync(studentId);
            if (pendingFeeEstimates.length) {
                let currentMonthEstimate = pendingFeeEstimates.find(e => e.year == (new Date()).getFullYear() && e.month == ((new Date()).getMonth() + 1));
                let previousMonthEstimates = [];
                if (currentMonthEstimate) {
                    previousMonthEstimates = pendingFeeEstimates.filter(e => e.id != currentMonthEstimate.id);
                    let previousDues = 0;
                    previousMonthEstimates.forEach(e => {
                        previousDues += (+e.totalAmount);
                    });

                    currentMonthEstimate.feeComponents = JSON.parse(currentMonthEstimate.feeComponents);
                    if (previousDues > 0) {
                        currentMonthEstimate.feeComponents.push({
                            name: 'Previous Dues',
                            amount: previousDues
                        })
                    }
                }

                const pendingBills = await this.getPendingBillsAsync(studentId);
                let previousBillDues = 0;
                pendingBills.forEach(b => {
                    previousBillDues += ((+b.totalAmount) - (+b.amountReceived));
                })

                currentMonthEstimate.previousBillDues = previousBillDues;

                return currentMonthEstimate;
            }
        } else if (currentMonthFeeEstimate.billId) {
            return await this.getBillAsync(currentMonthFeeEstimate.billId);
        }

        return { feeComponents: [] };
    }

    async getBillAsync(billId) {
        let billing = await this.billingTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: billId } });
        billing.feeComponents = JSON.parse(billing.feeComponents);
        billing.billId = billing.id;
        return billing;
    }

    async generateBillAsync(studentId, billDetails) {
        const fiscalYear = await this.orgRepository.getCurrentFiscalYearDetailAsync();
        if (!fiscalYear) {
            throw new Error('Fiscal year is not configured')
        }

        const billNumberConfiguration = await this.numberConfigurationRepository.getBillNumberConfigurationAsync();

        billDetails.studentId = studentId;
        billDetails.amountReceived = 0;
        billDetails.status = "unpaid";
        billDetails.fiscalYearId = fiscalYear.id;
        billDetails.billNumber = this.numberConfigurationRepository.getNextBillNumberFromConfiguration(billNumberConfiguration);
        billNumberConfiguration.lastUsedNumber += 1;
        this.numberConfigurationRepository.updateLastUsedBillNumberAsync(billNumberConfiguration.id, billNumberConfiguration);
        billDetails.feeComponents = JSON.stringify(billDetails.feeComponents);
        const billId = await this.billingTable.insertAsync(billDetails);
        let pendingFeeEstimates = await this.studentFeeRepository.getStudentPendingFeeEstimatesAsync(studentId);
        pendingFeeEstimates.forEach(feeEstimate => {
            feeEstimate.billId = billId;
        })

        await this.studentFeeRepository.updateStudentFeeEstimatesAsync(pendingFeeEstimates);
        return billId;
    }

    async generateCustomBillAsync(studentId, billDetails) {
        const fiscalYear = await this.orgRepository.getCurrentFiscalYearDetailAsync();
        if (!fiscalYear) {
            throw new Error('Fiscal year is not configured')
        }

        const billNumberConfiguration = await this.numberConfigurationRepository.getBillNumberConfigurationAsync();

        billDetails.studentId = studentId;
        billDetails.amountReceived = 0;
        billDetails.status = "unpaid";
        billDetails.fiscalYearId = fiscalYear.id;
        billDetails.billNumber = this.numberConfigurationRepository.getNextBillNumberFromConfiguration(billNumberConfiguration);
        billNumberConfiguration.lastUsedNumber += 1;
        this.numberConfigurationRepository.updateLastUsedBillNumberAsync(billNumberConfiguration.id, billNumberConfiguration);
        billDetails.feeComponents = JSON.stringify(billDetails.feeComponents);
        const billId = await this.billingTable.insertAsync(billDetails);
        
        return billId;
    }

    async updateAmountReceived(billId, amountReceived) {
        let billing = await this.billingTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: billId } });
        billing.amountReceived += amountReceived;
        if (billing.amountReceived == billing.totalAmount) {
            billing.status = 'paid';
        }

        this.billingTable.updateAsync(billId, billing);
    }

    async regenerateClassFeeEstimatesAsync(classId) {
        return await this.studentFeeRepository.regenerateClassFeeEstimatesAsync(classId);
    }

    async regenerateStudentEstimateAsync(studentId) {
        return await this.studentFeeRepository.reGenerateStudentFeeEstimateAsync(studentId);
    }
}

import Database from "../db-config/database";
import { Payment, PaymentView } from "../models";
import BillingRepository from "./billing.repository";
import NumberConfigurationRepository from "./number-configuration.repository";
import OrgRepository from "./org.repository";

export default class PaymentRepository {

    constructor(user) {
        this.paymentTable = new Database(Payment, user);
        this.paymentView = new Database(PaymentView, user);
        this.billingRepository = new BillingRepository(user);
        this.numberConfigurationRepository = new NumberConfigurationRepository(user);
        this.orgRepository = new OrgRepository(user);
        this.user = user;
    }

    async getPaymentReceiptsAsync(billId) {
        return await this.paymentView.fetchAsync({ "billId": { [Database.Operators.EQUALS]: billId } });
    }

    async getStudentPaymentsAsync(studentId) {
        // First get all bills for the student
        const bills = await this.billingRepository.getPendingBillsAsync(studentId);
        const paidBills = await this.billingRepository.getPaidBillsAsync(studentId);
        const allBills = [...bills, ...paidBills];
        
        // Get all payments for these bills
        const payments = [];
        for (const bill of allBills) {
            const billPayments = await this.paymentView.fetchAsync({ 
                "billId": { [Database.Operators.EQUALS]: bill.id } 
            });
            payments.push(...billPayments);
        }
        
        return payments;
    }

    async savePaymentAsync(billId, paymentDetails) {
        const fiscalYear = await this.orgRepository.getCurrentFiscalYearDetailAsync();
        if (!fiscalYear) {
            throw new Error('Fiscal year is not configured')
        }

        const receiptNumberConfiguration = await this.numberConfigurationRepository.getReceiptNumberConfigurationAsync();

        let amountReceived = 0;
        let payments = paymentDetails.payments.map(payment => {
            payment.billId = billId;
            payment.paidOn = this.paymentTable.currentDateTimeString();
            payment.recievedBy = this.user.name;
            payment.paidBy = paymentDetails.paidBy;
            payment.receiptNumber = this.numberConfigurationRepository.getNextReceiptNumberFromConfiguration(receiptNumberConfiguration);
            payment.fiscalYearId = fiscalYear.id;
            receiptNumberConfiguration.lastUsedNumber += 1;
            amountReceived += (+payment.amount);
            return payment;
        });

        if (amountReceived != paymentDetails.totalPaymentAmount)
            throw new Error('Error while making payment');

        await this.numberConfigurationRepository.updateLastUsedReceiptNumberAsync(receiptNumberConfiguration.id, receiptNumberConfiguration);
        await this.billingRepository.updateAmountReceived(billId, amountReceived);

        return await this.paymentTable.insertBulkAsync(payments);
    }
}

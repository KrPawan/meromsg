import Database from "../db-config/database";
import { Payment } from "../models";
import BillingRepository from "./billing.repository";

export default class PaymentRepository {

    constructor(user) {
        this.paymentTable = new Database(Payment, user);
        this.user = user;
        this.billingRepository = new BillingRepository(user);
    }

    async getPaymentReceiptsAsync(billId) {
        return await this.paymentTable.fetchAsync({ "billId": { [Database.Operators.EQUALS]: billId } });
    }

    async savePaymentAsync(billId, paymentDetails) {
        let amountReceived = 0;
        let payments = paymentDetails.payments.map(payment => {
            payment.billId = billId;
            payment.paidOn = this.paymentTable.currentDateTimeString();
            payment.recievedBy = this.user.name;
            payment.paidBy = paymentDetails.paidBy;
            amountReceived += (+payment.amount);
            return payment;
        });

        if (amountReceived != paymentDetails.totalPaymentAmount)
            throw new Error('Error while making payment');

        await this.billingRepository.updateAmountReceived(billId, amountReceived)

        return await this.paymentTable.insertBulkAsync(payments);
    }
}

import Database from "../db-config/database";
import { Payment, PaymentDetails } from "../models";

export default class PaymentRepository {

    constructor(user) {
        this.paymentTable = new Database(Payment, user);
        this.paymentDetailsTable = new Database(PaymentDetails, user);
        this.user = user;
    }

    async savePaymentAsync(payment) {
        payment.paidOn = this.paymentTable.currentDateTime();
        payment.recievedBy = this.user.name;
        return await this.paymentTable.insertAsync(payment);
    }

    async savePaymentDetailsAsync(paymentId, paymentDetails) {
        paymentDetails.forEach(p => {
            p.paymentId = paymentId;
        })

        return await this.paymentDetailsTable.insertBulkAsync(paymentDetails);
    }

    async getPaymentDetails(billIds) {
        const paymentDetails = await this.paymentDetailsTable.fetchAsync({ "billId": { [Database.Operators.IN]: billIds } });
        if (paymentDetails.length)
            return this.paymentTable.fetchAsync({ "id": { [Database.Operators.IN]: paymentDetails.map(fp => fp.paymentId) } });
        return [];
    }
}

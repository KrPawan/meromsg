import Database from "../db-config/database";
import { FeePayment } from "../models/payment.model";

export default class FeesRepository {

    constructor(user) {
        this.feePaymentTable = new Database("FeePayment", FeePayment, user);
        this.user = user;
    }

    async saveFeePaymentAsync(feePayment) {
        feePayment.paidOn = this.feePaymentTable.currentDateTime();
        feePayment.recievedBy = this.user.name;
        feePayment.feeComponents = JSON.stringify(feePayment.feeComponents);
        return await this.feePaymentTable.insertAsync(feePayment);
    }
}

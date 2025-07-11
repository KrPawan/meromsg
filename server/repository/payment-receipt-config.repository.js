import Database from "../db-config/database";
import { PaymentReceiptConfig } from "../models/payment-receipt-config.model";

export default class PaymentReceiptConfigRepository {
    constructor(user) {
        this.paymentReceiptConfigTable = new Database(PaymentReceiptConfig, user);
    }

    async getConfigAsync() {
        return await this.paymentReceiptConfigTable.singleOrDefault();
    }

    async saveOrUpdateConfigAsync(config, user) {
        let existing = await this.paymentReceiptConfigTable.singleOrDefault();
        if (existing) {
            return await this.paymentReceiptConfigTable.updateAsync(existing.id, { config: JSON.stringify(config) });
        } else {
            return await this.paymentReceiptConfigTable.insertAsync({ config: JSON.stringify(config) });
        }
    }
} 
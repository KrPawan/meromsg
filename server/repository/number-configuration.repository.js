import Database from "../db-config/database";
import { BillNumberConfiguration, ReceiptNumberConfiguration, RollNumberConfiguration } from "../models";

export default class NumberConfigurationRepository {

    constructor(user) {
        this.rollNumberConfigurationTable = new Database(RollNumberConfiguration, user);
        this.billNumberConfigurationTable = new Database(BillNumberConfiguration, user);
        this.receiptNumberConfigurationTable = new Database(ReceiptNumberConfiguration, user);
    }

    // Roll Number Configuration
    async getRollNumberConfigurationAsync(classId) {
        const config = await this.rollNumberConfigurationTable.singleOrDefault({ "classId": { [Database.Operators.EQUALS]: classId } });
        if (!config)
            return { classId: classId, prefix: '', suffix: '', startingNumber: 1, lastUsedNumber: '' };

        return config
    }

    async saveRollNumberConfigurationAsync(rollNumberConfiguration) {
        delete (rollNumberConfiguration.lastUsedNumber)
        return await this.rollNumberConfigurationTable.insertAsync(rollNumberConfiguration);
    }

    async updateRollNumberConfigurationAsync(id, rollNumberConfiguration) {
        delete (rollNumberConfiguration.lastUsedNumber)
        return await this.rollNumberConfigurationTable.updateAsync(id, rollNumberConfiguration);
    }

    async updateLastUsedRollNumberAsync(id, rollNumberConfiguration) {
        if (!id) {
            await this.rollNumberConfigurationTable.insertAsync(rollNumberConfiguration);
        } else {
            const updatedRollNumberConfiguration = {
                lastUsedNumber: rollNumberConfiguration.lastUsedNumber
            }

            return await this.rollNumberConfigurationTable.updateAsync(id, updatedRollNumberConfiguration);
        }
    }

    getNextRollNumberFromConfiguration(rollNumberConfiguration) {
        if (!rollNumberConfiguration.lastUsedNumber)
            rollNumberConfiguration.lastUsedNumber = rollNumberConfiguration.startingNumber - 1;

        return `${rollNumberConfiguration.prefix || ''}${rollNumberConfiguration.lastUsedNumber + 1}${rollNumberConfiguration.suffix || ''}`;
    }

    // Bill Number Configuration
    async getBillNumberConfigurationAsync() {
        const config = await this.billNumberConfigurationTable.singleOrDefault();
        if (!config)
            return { prefix: '', suffix: '', startingNumber: 1, lastUsedNumber: '' };

        return config
    }

    async saveBillNumberConfigurationAsync(billNumberConfiguration) {
        delete (billNumberConfiguration.lastUsedNumber)
        return await this.billNumberConfigurationTable.insertAsync(billNumberConfiguration);
    }

    async updateBillNumberConfigurationAsync(id, billNumberConfiguration) {
        delete (billNumberConfiguration.lastUsedNumber)
        return await this.billNumberConfigurationTable.updateAsync(id, billNumberConfiguration);
    }

    async updateLastUsedBillNumberAsync(id, billNumberConfiguration) {
        if (!id) {
            await this.billNumberConfigurationTable.insertAsync(billNumberConfiguration);
        } else {
            const updatedBillNumberConfiguration = {
                lastUsedNumber: billNumberConfiguration.lastUsedNumber
            }

            return await this.billNumberConfigurationTable.updateAsync(id, updatedBillNumberConfiguration);
        }
    }

    getNextBillNumberFromConfiguration(billNumberConfiguration) {
        if (!billNumberConfiguration.lastUsedNumber)
            billNumberConfiguration.lastUsedNumber = billNumberConfiguration.startingNumber - 1;

        return `${billNumberConfiguration.prefix || ''}${billNumberConfiguration.lastUsedNumber + 1}${billNumberConfiguration.suffix || ''}`;
    }

    // Receipt Number Configuration
    async getReceiptNumberConfigurationAsync() {
        const config = await this.receiptNumberConfigurationTable.singleOrDefault();
        if (!config)
            return { prefix: '', suffix: '', startingNumber: 1, lastUsedNumber: '' };

        return config
    }

    async saveReceiptNumberConfigurationAsync(receiptNumberConfiguration) {
        delete (receiptNumberConfiguration.lastUsedNumber)
        return await this.receiptNumberConfigurationTable.insertAsync(receiptNumberConfiguration);
    }

    async updateReceiptNumberConfigurationAsync(id, receiptNumberConfiguration) {
        delete (receiptNumberConfiguration.lastUsedNumber)
        return await this.receiptNumberConfigurationTable.updateAsync(id, receiptNumberConfiguration);
    }

    async updateLastUsedReceiptNumberAsync(id, receiptNumberConfiguration) {
        if (!id) {
            await this.receiptNumberConfigurationTable.insertAsync(receiptNumberConfiguration);
        } else {
            const updatedreceiptNumberConfiguration = {
                lastUsedNumber: receiptNumberConfiguration.lastUsedNumber
            }

            return await this.receiptNumberConfigurationTable.updateAsync(id, updatedreceiptNumberConfiguration);
        }
    }

    getNextReceiptNumberFromConfiguration(receiptNumberConfiguration) {
        if (!receiptNumberConfiguration.lastUsedNumber)
            receiptNumberConfiguration.lastUsedNumber = receiptNumberConfiguration.startingNumber - 1;

        return `${receiptNumberConfiguration.prefix || ''}${receiptNumberConfiguration.lastUsedNumber + 1}${receiptNumberConfiguration.suffix || ''}`;
    }
}

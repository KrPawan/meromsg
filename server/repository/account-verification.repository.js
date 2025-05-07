import Database from "../db-config/database";
import { AccountVerificationRequest } from "../models";

export default class AccountVerificationRepository {

    constructor(user) {
        this.accountVerificationTable = new Database(AccountVerificationRequest, user);
    }

    async doesAccountVerificationRequestExist(identifier, actionType) {
        const accountVerificationRequest = await this.getAccountVerificationRequestById(identifier);
        return accountVerificationRequest && accountVerificationRequest.actionType == actionType;
    }

    async getAccountVerificationRequestById(identifier) {
        return await this.accountVerificationTable.singleOrDefault({ "identifier": { [Database.Operators.EQUALS]: identifier } }, ["id", "tenantId", "userId", "identifier", "userType", "actionType", "expiresIn", "createdOn"]);
    }

    async saveAccountVerificationRequestAsync(userId, userType, expiresIn, actionType, tenantId) {
        let accountVerificationRequest = {
            tenantId: tenantId,
            userId: userId,
            userType: userType,
            expiresIn: expiresIn,
            actionType: actionType,
        };

        const requestId = await this.accountVerificationTable.insertAsync(accountVerificationRequest);
        accountVerificationRequest = await this.accountVerificationTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: requestId } });
        return accountVerificationRequest.identifier;
    }

    async updateAccountVerificationRequestAsync(userId, userType, expiresIn, actionType, tenantId) {
        let accountVerificationRequest = await this.accountVerificationTable.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });

        if (!accountVerificationRequest) {
            accountVerificationRequest = {
                tenantId: tenantId,
                userId: userId,
                userType: userType,
                expiresIn: expiresIn,
                actionType: actionType,
            };

            const registrationId = await this.accountVerificationTable.insertAsync(accountVerificationRequest);
            accountVerificationRequest = await this.accountVerificationTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: registrationId } });
        }

        return accountVerificationRequest.identifier;
    }

    async deleteAccountVerificationRequestAsync(identifier) {
        const accountVerificationRequest = await this.accountVerificationTable.singleOrDefault({ "identifier": { [Database.Operators.EQUALS]: identifier } })
        return await this.accountVerificationTable.deleteAsync(accountVerificationRequest.id);
    }
}

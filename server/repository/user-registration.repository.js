import Database from "../db-config/database";
import { UserRegistration } from "../models/user.model";

export default class UserRegistrationRepository {

    constructor(user) {
        this.userRegistrationDb = new Database("UserRegistration", UserRegistration, user);
    }

    async doesUserRegistrationExist(registrationKey) {
        const userRegistration = await this.getUserRegistrationByKey(registrationKey);
        return userRegistration != null;
    }

    async getUserRegistrationByKey(registrationKey) {
        return await this.userRegistrationDb.singleOrDefault({ "registrationKey": { [Database.Operators.EQUALS]: registrationKey } }, ["id", "tenantId", "userId", "registrationKey", "userType", "expiresIn", "createdOn"]);
    }

    async saveUserRegistrationAsync(userId, userType, expiresIn) {
        let userRegistration = {
            userId: userId,
            userType: userType,
            expiresIn: expiresIn,
        };

        const registrationId = await this.userRegistrationDb.insertAsync(userRegistration);
        userRegistration = await this.userRegistrationDb.singleOrDefault({ "id": { [Database.Operators.EQUALS]: registrationId } });
        return userRegistration.registrationKey;
    }

    async updateUserRegistrationAsync(userId, userType, expiresIn) {
        let userRegistration = await this.userRegistrationDb.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });

        if (!userRegistration) {
            userRegistration = {
                userId: userId,
                userType: userType,
                expiresIn: expiresIn,
            };

            const registrationId = await this.userRegistrationDb.insertAsync(userRegistration);
            userRegistration = await this.userRegistrationDb.singleOrDefault({ "id": { [Database.Operators.EQUALS]: registrationId } });
        }

        return userRegistration.registrationKey;
    }

    async deleteUserRegistrationAsync(registrationKey) {
        const userRegistration = await this.userRegistrationDb.singleOrDefault({ "registrationKey": { [Database.Operators.EQUALS]: registrationKey } })
        return await this.userRegistrationDb.deleteAsync(userRegistration.id);
    }
}

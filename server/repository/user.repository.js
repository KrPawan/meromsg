import Database from "../db-config/database";
import { AccountStatus, AccountVerificationActionType, InvitationStatus, UserType } from "../models/constants.model";
import { UserBasicView } from "../models/user-basic-view.model";
import { User } from "../models/user.model";
import { EmailSenderService, Templates } from "../services";
import AccountVerificationRepository from "./account-verification.repository";
import UserRoleMappingRepository from "./user-role-mapping.repository";

export default class UserRepository {

    constructor(user) {
        this.userDb = new Database("User", User, user);
        this.userBasicViewDb = new Database("UserBasicView", UserBasicView, user);
        this.emailSenderService = new EmailSenderService(user);
        this.accountVerificationRepository = new AccountVerificationRepository(user);
        this.userRoleMappingRepository = new UserRoleMappingRepository(user);
    }

    async getUserBasicViewAsync(userId) {
        return await this.userBasicViewDb.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });
    }

    async getUserAsync(id) {
        return await this.userDb.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } })
    }

    async getAllUsersAsync() {
        return await this.userDb.fetchAsync();
    }

    async saveUserAsync(user) {
        const userId = await this.userDb.insertAsync(user);
        await this.userRoleMappingRepository.saveUserRoleMappingsAsync(userId, user.userRoleId);

        if ((!user.accountStatus || user.accountStatus != AccountStatus.ACTIVE) && user.invitationStatus == InvitationStatus.INVITED) {
            const identifier = await this.accountVerificationRepository.saveAccountVerificationRequestAsync(userId, UserType.FACULTY, 24, AccountVerificationActionType.INVITATION);
            const replacableTokens = {
                RecipientName: user.firstName,
                RegistrationLink: `${process.env.PORTAL_URL}/user-registration?registrationKey=${identifier}`,
            }
            await this.emailSenderService.sendEmailAsync(user.email, "Invitation", Templates.INVITATION, replacableTokens)
        }

        return userId;
    }

    async updateUserAsync(id, user) {
        this.userRoleMappingRepository.updateUserRoleMappingAsync(id, user.userRoleId);

        if ((!user.accountStatus || user.accountStatus != AccountStatus.ACTIVE) && user.invitationStatus == InvitationStatus.INVITED) {
            const identifier = await this.accountVerificationRepository.updateAccountVerificationRequestAsync(id, UserType.FACULTY, 24, AccountVerificationActionType.INVITATION);
            const replacableTokens = {
                RecipientName: user.firstName,
                RegistrationLink: `${process.env.PORTAL_URL}/user-registration?registrationKey=${identifier}`,
            }
            await this.emailSenderService.sendEmailAsync(user.email, "Invitation", Templates.INVITATION, replacableTokens)
        }

        return await this.userDb.updateAsync(id, user);
    }

    async deleteUserAsync(id) {
        return await this.userDb.deleteAsync(id);
    }
}

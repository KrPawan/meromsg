import Database from "../db-config/database";
import { AccountStatus, AccountVerificationActionType, InvitationStatus, UserType } from "../models/constants.model";
import { UserRoleMapping } from "../models/user-roles.model";
import { User } from "../models/user.model";
import { EmailSenderService, Templates } from "../services";
import AccountVerificationRepository from "./account-verification.repository";

export default class UserRepository {

    constructor(user) {
        this.userDb = new Database("User", User, user);
        this.userRoleMappingDb = new Database("UserRoleMapping", UserRoleMapping, user);
        this.emailSenderService = new EmailSenderService();
        this.userRegistrationRepository = new AccountVerificationRepository(user);
    }

    async getUserAsync(id) {
        return this.userDb.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } })
    }

    async getAllUsersAsync() {
        return await this.userDb.fetchAsync();
    }

    async saveUserAsync(user) {
        const userId = await this.userDb.insertAsync(user);
        const userRoleMapping = this.getUserRoleMapping(userId, user.userRoleId);

        await this.userRoleMappingDb.insertAsync(userRoleMapping);

        if ((!user.accountStatus || user.accountStatus != AccountStatus.ACTIVE) && user.invitationStatus == InvitationStatus.INVITED) {
            const identifier = await this.userRegistrationRepository.saveAccountVerificationRequestAsync(userId, UserType.FACULTY, 24, AccountVerificationActionType.INVITATION);
            const replacableTokens = {
                RecipientName: user.firstName,
                RegistrationLink: `${process.env.PORTAL_URL}/user-registration?registrationKey=${identifier}`,
                OrgShortName: "G.F.S.",
                CurrentYear: 2025,
            }
            await this.emailSenderService.sendEmailAsync(user.email, "Invitation", Templates.INVITATION, replacableTokens)
        }

        return userId;
    }

    async updateUserAsync(id, user) {
        let userRoleMappings = await this.userRoleMappingDb.fetchAsync({ "userId": { [Database.Operators.EQUALS]: id } });
        if (!userRoleMappings || !userRoleMappings.length) {
            const userRoleMapping = this.getUserRoleMapping(id, user.userRoleId);
            await this.userRoleMappingDb.insertAsync(userRoleMapping);
        } else {
            userRoleMappings.forEach(roleMapping => {
                roleMapping.userRoleId = user.userRoleId;
            });

            await this.userRoleMappingDb.updateBulkAsync(userRoleMappings);
        }

        if ((!user.accountStatus || user.accountStatus != AccountStatus.ACTIVE) && user.invitationStatus == InvitationStatus.INVITED) {
            const identifier = await this.userRegistrationRepository.updateAccountVerificationRequestAsync(id, UserType.FACULTY, 24, AccountVerificationActionType.INVITATION);
            const replacableTokens = {
                RecipientName: user.firstName,
                RegistrationLink: `${process.env.PORTAL_URL}/user-registration?registrationKey=${identifier}`,
                OrgShortName: "G.F.S.",
                CurrentYear: 2025,
            }
            await this.emailSenderService.sendEmailAsync(user.email, "Invitation", Templates.INVITATION, replacableTokens)
        }

        return await this.userDb.updateAsync(id, user);
    }

    async deleteUserAsync(id) {
        return await this.userDb.deleteAsync(id);
    }

    getUserRoleMapping(userId, userRoleId) {
        return {
            userId: userId,
            userRoleId: userRoleId
        };
    }
}

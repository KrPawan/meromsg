import Database from "../db-config/database";
import { AccountStatus, AccountVerificationActionType, InvitationStatus, User, UserBasicDetailsView, UserRole, UserRoleMapping, UserType } from "../models";
import { EmailSenderService, Templates } from "../services";
import AccountVerificationRepository from "./account-verification.repository";

export default class UserRepository {

    constructor(user) {
        this.userTable = new Database(User, user);
        this.userBasicDetailsView = new Database(UserBasicDetailsView, user);
        this.emailSenderService = new EmailSenderService(user);
        this.accountVerificationRepository = new AccountVerificationRepository(user);
        this.userRoleTable = new Database(UserRole, user);
        this.userRoleMappingTable = new Database(UserRoleMapping, user);
    }

    async getUserBasicDetailsAsync(userId) {
        return await this.userBasicDetailsView.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });
    }

    async getUserAsync(id) {
        let user = await this.userTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } });
        user.educationDetails = JSON.parse(user.educationDetails);
        user.experienceDetails = JSON.parse(user.experienceDetails);
        if (user) {
            const userRoleMapping = await this.userRoleMappingTable.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: id } });
            if (userRoleMapping)
                user.userRoleId = userRoleMapping.userRoleId;
        }

        return user;
    }

    async getAllUsersAsync() {
        return await this.userTable.fetchAsync();
    }

    async saveUserAsync(user) {
        user.educationDetails = JSON.stringify(user.educationDetails);
        user.experienceDetails = JSON.stringify(user.experienceDetails);
        const userId = await this.userTable.insertAsync(user);
        await this.saveUserRoleMappingsAsync(userId, user.userRoleId);

        if ((!user.accountStatus || user.accountStatus != AccountStatus.ACTIVE) && user.invitationStatus == InvitationStatus.INVITED) {
            const identifier = await this.accountVerificationRepository.saveAccountVerificationRequestAsync(userId, UserType.FACULTY, 24, AccountVerificationActionType.INVITATION);
            const replacableTokens = {
                RecipientName: user.firstName,
                RegistrationLink: `${process.env.PORTAL_URL}/user-registration?registrationKey=${identifier}`,
            }
            await this.emailSenderService.sendEmailAsync(user.email, "Invitation", Templates.INVITATION, replacableTokens);
        }

        return userId;
    }

    async updateUserAsync(id, user) {
        this.updateUserRoleMappingAsync(id, user.userRoleId);

        if ((!user.accountStatus || user.accountStatus != AccountStatus.ACTIVE) && user.invitationStatus == InvitationStatus.INVITED) {
            const identifier = await this.accountVerificationRepository.updateAccountVerificationRequestAsync(id, UserType.FACULTY, 24, AccountVerificationActionType.INVITATION);
            const replacableTokens = {
                RecipientName: user.firstName,
                RegistrationLink: `${process.env.PORTAL_URL}/user-registration?registrationKey=${identifier}`,
            }
            await this.emailSenderService.sendEmailAsync(user.email, "Invitation", Templates.INVITATION, replacableTokens)
        }

        user.educationDetails = JSON.stringify(user.educationDetails);
        user.experienceDetails = JSON.stringify(user.experienceDetails);
        return await this.userTable.updateAsync(id, user);
    }

    async deleteUserAsync(id) {
        return await this.userTable.deleteAsync(id);
    }

    async updateProfilePictureAsync(userId, imageUrl) {
        const updatedUser = {
            imageUrl: imageUrl
        }

        this.userTable.updateAsync(userId, updatedUser);
    }

    async getAllUserRolesAsync() {
        const userRoles = await this.userRoleTable.fetchAsync();
        userRoles.forEach(userRole => {
            userRole.permissions = JSON.parse(userRole.permissions);
        })

        return userRoles;
    }

    async saveUserRoleAsync(model) {
        model.permissions = JSON.stringify(model.permissions);
        return await this.userRoleTable.insertAsync(model);
    }

    async updateUserRoleAsync(id, model) {
        model.permissions = JSON.stringify(model.permissions);
        return await this.userRoleTable.updateAsync(id, model);
    }

    async deleteUserRoleAsync(id) {
        return await this.userRoleTable.deleteAsync(id);
    }

    async saveUserRoleMappingsAsync(userId, userRoleId) {
        const userRoleMapping = this.getUserRoleMapping(userId, userRoleId);
        return await this.userRoleMappingTable.insertAsync(userRoleMapping);
    }

    async updateUserRoleMappingAsync(userId, userRoleId) {
        let userRoleMapping = await this.userRoleMappingTable.singleOrDefault({ "userId": { [Database.Operators.EQUALS]: userId } });
        if (userRoleMapping) {
            if (userRoleMapping.userRoleId != userRoleId) {
                userRoleMapping.userRoleId = userRoleId;
                return await this.userRoleMappingTable.updateAsync(userRoleMapping.id, userRoleMapping);
            }
        } else {
            userRoleMapping = this.getUserRoleMapping(userId, userRoleId);
            return await this.userRoleMappingTable.insertAsync(userRoleMapping);
        }
    }

    getUserRoleMapping(userId, userRoleId) {
        return {
            userId: userId,
            userRoleId: userRoleId
        };
    }
}

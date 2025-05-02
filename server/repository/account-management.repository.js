import { AccountStatus, AccountVerificationActionType, OAuthUserStatus, UserType } from "../models/constants.model";
import { EmailSenderService, Templates } from "../services";
import AccountVerificationRepository from "./account-verification.repository";
import OAuthUserRepository from "./oauth-user.repository";
import OrgRepository from "./org.repository";
import UserRepository from "./user.repository";

export default class AccountManagementRepository {

    constructor(user) {
        this.accountVerificationRepository = new AccountVerificationRepository();
        this.userRepository = new UserRepository(user);
        this.oauthUserRepository = new OAuthUserRepository(user);
        this.emailSenderService = new EmailSenderService();
        this.orgRepository = new OrgRepository();
    }

    async createUserAccountAsync(accountVerificationRequest) {
        const accountVerificationRequestModel = await this.accountVerificationRepository.getAccountVerificationRequestById(accountVerificationRequest.identifier);
        // TODO check for link expiration 
        if (accountVerificationRequestModel) {
            let user = null;
            if (accountVerificationRequestModel.userType == UserType.FACULTY) {
                user = await this.userRepository.getUserAsync(accountVerificationRequestModel.userId);
            }

            if (user) {
                let oauthUser = await this.oauthUserRepository.getOAuthUserByUserIdAsync(accountVerificationRequestModel.userId);
                if (oauthUser) {
                    throw new Error("Account already activated");
                } else {
                    oauthUser = {
                        tenantId: accountVerificationRequestModel.tenantId,
                        userId: user.id,
                        email: user.email,
                        phoneNumber: user.phoneNumber,
                        hashedPassword: accountVerificationRequest.password,
                        userType: accountVerificationRequestModel.userType,
                        status: OAuthUserStatus.ACTIVE,
                    }

                    user.accountStatus = AccountStatus.ACTIVE;

                    await this.oauthUserRepository.saveOAuthUserAsync(oauthUser);
                    await this.userRepository.updateUserAsync(user.id, user);
                    await this.accountVerificationRepository.deleteAccountVerificationRequestAsync(accountVerificationRequest.identifier);
                    return true;
                }
            } else {
                throw new Error("User doesn't exist");
            }
        } else {
            throw new Error("Link has been expired");
        }
    }

    async sendResetPasswordLinkAsync(email) {
        let oauthUser = await this.oauthUserRepository.getOAuthUserByEmailAsync(email);
        if (oauthUser) {
            const org = await this.orgRepository.getOrgAsync(oauthUser.tenantId);
            if (!org) {
                throw new Error("You are not registered in any organization");
            }

            let user = null;
            if (oauthUser.userType == UserType.FACULTY) {
                user = await this.userRepository.getUserAsync(oauthUser.userId);
            }

            if (user) {
                const identifier = await this.accountVerificationRepository.updateAccountVerificationRequestAsync(user.id, UserType.FACULTY, 24, AccountVerificationActionType.RESETPASSWORD, oauthUser.tenantId);
                const replacableTokens = {
                    RecipientName: user.firstName,
                    ResetPassordLink: `${process.env.PORTAL_URL}/reset-password?registrationKey=${identifier}`,
                    OrgShortName: org.shortName,
                }
                await this.emailSenderService.sendEmailAsync(user.email, "Reset Password", Templates.FORGOTPASSWORD, replacableTokens)
                return true;
            } else {
                throw new Error("User does not exist");
            }
        } else {
            throw new Error("Email does not exist");
        }
    }

    async resetPasswordAsync(accountVerificationRequest) {
        const accountVerificationRequestModel = await this.accountVerificationRepository.getAccountVerificationRequestById(accountVerificationRequest.identifier);
        // TODO check for link expiration 
        if (accountVerificationRequestModel) {
            let user = null;
            if (accountVerificationRequestModel.userType == UserType.FACULTY) {
                user = await this.userRepository.getUserAsync(accountVerificationRequestModel.userId);
            }

            if (user) {
                let oauthUser = await this.oauthUserRepository.getOAuthUserByUserIdAsync(accountVerificationRequestModel.userId);
                if (oauthUser) {
                    oauthUser.hashedPassword = accountVerificationRequest.password;
                    await this.oauthUserRepository.updateOAuthUserAsync(oauthUser.id, oauthUser);
                    await this.accountVerificationRepository.deleteAccountVerificationRequestAsync(accountVerificationRequest.identifier);
                    return true;
                } else {
                    throw new Error("User doesn't exist");
                }
            } else {
                throw new Error("User doesn't exist");
            }
        } else {
            throw new Error("Link has been expired");
        }
    }
}

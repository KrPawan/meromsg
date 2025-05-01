import { AccountStatus, OAuthUserStatus, UserType } from "../models/constants.model";
import OAuthUserRepository from "./oauth-user.repository";
import UserRegistrationRepository from "./user-registration.repository";
import UserRepository from "./user.repository";

export default class AccountRepository {

    constructor() {
        this.userRegistrationRepository = new UserRegistrationRepository();
        this.userRepository = new UserRepository();
        this.oauthUserRepository = new OAuthUserRepository();
    }

    async createUserAccountAsync(userRegistration) {
        const userRegistrationModel = await this.userRegistrationRepository.getUserRegistrationByKey(userRegistration.registrationKey);
        // TODO check for link expiration 
        if (userRegistrationModel) {
            let user = null;
            if (userRegistrationModel.userType == UserType.FACULTY) {
                user = await this.userRepository.getUserAsync(userRegistrationModel.userId);
            }

            if (user) {
                let oauthUser = await this.oauthUserRepository.getOAuthUserByUserIdAsync(userRegistrationModel.userId);
                if (oauthUser) {
                    throw new Error("Account already activated");
                } else {
                    oauthUser = {
                        tenantId: userRegistrationModel.tenantId,
                        userId: user.id,
                        email: user.email,
                        phoneNumber: user.phoneNumber,
                        hashedPassword: userRegistration.password,
                        userType: userRegistrationModel.userType,
                        status: OAuthUserStatus.ACTIVE,
                    }

                    user.accountStatus = AccountStatus.ACTIVE;

                    await this.oauthUserRepository.saveOAuthUserAsync(oauthUser);
                    await this.userRepository.updateUserAsync(user.id, user);
                    await this.userRegistrationRepository.deleteUserRegistrationAsync(userRegistration.registrationKey);
                    return true;
                }
            } else {
                throw new Error("User doesn't exist");
            }
        } else {
            throw new Error("Link has been expired");
        }
    }
}

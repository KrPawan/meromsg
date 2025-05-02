import BaseService from "./base.service";

class AccountVerificationService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/account-verification';
    }

    async doesUserRegistrationRequestExistAsync(registrationKey) {
        return await this.getAsync(this.baseUrl + `?registrationKey=${registrationKey}&action=invitation`);
    }

    async saveUserAccountAsync(accountVerification) {
        return await this.postAsync(this.baseUrl + `?action=invitation`, accountVerification);
    }

    async sendResetPasswordLinkAsync(email) {
        return await this.putAsync(this.baseUrl + `?action=reset_password`, email);
    }

    async doesResetPasswordRequestExistAsync(registrationKey) {
        return await this.getAsync(this.baseUrl + `?registrationKey=${registrationKey}&action=reset_password`);
    }

    async resetPasswordAsync(resetPassord) {
        return await this.postAsync(this.baseUrl + `?action=reset_password`, resetPassord);
    }
}

export default AccountVerificationService = new AccountVerificationService();
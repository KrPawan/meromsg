import BaseService from "./base.service";

class UserRegistrationService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/user-registration';
    }

    async getUserRegistrationAsync(registrationKey) {
        return await this.getAsync(this.baseUrl + `?registrationKey=${registrationKey}`);
    }

    async saveUserAccountAsync(userRegistration) {
        return await this.postAsync(this.baseUrl, userRegistration);
    }
}

export default UserRegistrationService = new UserRegistrationService();
import BaseService from "./base.service";

class BillingService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/billing';
    }

    async getBillingDetails(studentId) {
        return await this.getAsync(this.baseUrl + `?studentId=${studentId}`);
    }

    async payBill(studentId, paymentDetails) {
        return await this.postAsync(this.baseUrl + `?studentId=${studentId}`, paymentDetails)
    }
}

export default BillingService = new BillingService();
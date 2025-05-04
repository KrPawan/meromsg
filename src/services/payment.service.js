import BaseService from "./base.service";

class PaymentService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/payment';
    }

    async saveFeePaymentAsync(model) {
        return await this.postAsync(this.baseUrl, model);
    }
}

export default PaymentService = new PaymentService();
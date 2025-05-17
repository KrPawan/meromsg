import BaseService from "./base.service";

class PaymentService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/payment';
    }

    async savePaymentAsync(billId, paymentDetails) {
        return await this.postAsync(this.baseUrl + `?billId=${billId}`, paymentDetails);
    }
}

export default PaymentService = new PaymentService();
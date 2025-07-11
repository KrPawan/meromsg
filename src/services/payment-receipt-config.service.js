import BaseService from "./base.service";

class PaymentReceiptConfigService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/payment-receipt-config';
    }

    async getConfigAsync() {
        return await this.getAsync(this.baseUrl);
    }

    async saveConfigAsync(config) {
        return await this.postAsync(this.baseUrl, config);
    }
}

export default PaymentReceiptConfigService = new PaymentReceiptConfigService(); 
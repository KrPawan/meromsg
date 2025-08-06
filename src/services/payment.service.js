import BaseService from "./base.service";

class PaymentService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/payment';
    }

    async savePaymentAsync(billId, paymentDetails) {
        return await this.postAsync(this.baseUrl + `?billId=${billId}`, paymentDetails);
    }

    async getPaymentReceipts(billId) {
        return await this.getAsync(this.baseUrl + `?billId=${billId}`);
    }

    async getStudentPaymentsAsync(studentId) {
        return await this.getAsync(this.baseUrl + `?studentId=${studentId}`);
    }
}

export default PaymentService = new PaymentService();
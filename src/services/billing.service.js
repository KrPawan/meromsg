import BaseService from "./base.service";

class BillingService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/billing';
    }

    async getEstimatedBillingAsync(studentId) {
        return await this.getAsync(this.baseUrl + `?studentId=${studentId}`);
    }

    async generateBillAsync(studentId, billDetails) {
        return await this.postAsync(this.baseUrl + `?studentId=${studentId}&action=generatebill`, billDetails)
    }

    async generateCustomBillAsync(studentId, billDetails) {
        return await this.postAsync(this.baseUrl + `?studentId=${studentId}&action=generatecustombill`, billDetails)
    }

    async regenerateClassFeeEstimatesAsync(classId) {
        return await this.getAsync(this.baseUrl + `?action=regenerate-class-estimates&classId=${classId}`);
    }

    async regenerateStudentEstimateAsync(studentId) {
        return await this.getAsync(this.baseUrl + `?studentId=${studentId}&action=regenerate-estimate`);
    }

    //async reGenerateBillAsync(studentId, billDetails) {
    //    return await this.putAsync(this.baseUrl + `?studentId=${studentId}&action=generatebill`, paymentDetails)
    //}
}

export default BillingService = new BillingService();
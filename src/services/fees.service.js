import BaseService from "./base.service";

class FeesService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/fees';
    }

    async getAllFeeComponentsAsync() {
        return await this.getAsync(this.baseUrl + `?type=component`);
    }

    async saveFeeComponentAsync(model) {
        return await this.postAsync(this.baseUrl + `?type=component`, model);
    }

    async updateFeeComponentAsync(id, model) {
        return await this.putAsync(this.baseUrl + `?type=component&id=${id}`, model);
    }

    async deleteFeeComponentAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?type=component&id=${id}`);
    }

    async getAllFeeStructuresAsync() {
        return await this.getAsync(this.baseUrl + `?type=structure`);
    }

    async getClassFeeStructuresAsync(classId) {
        return await this.getAsync(this.baseUrl + `?type=structure&classId=${classId}`);
    }

    async saveFeeStructuresAsync(classId, model) {
        return await this.postAsync(this.baseUrl + `?type=structure&classId=${classId}`, model);
    }

    async deleteFeeStructureAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?type=structure&id=${id}`);
    }
}

export default FeesService = new FeesService();
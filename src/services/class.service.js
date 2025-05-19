import BaseService from "./base.service";

class ClassService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/class';
    }

    async getClass(id) {
        return await this.getAsync(this.baseUrl + `?id=${id}`);
    }

    async getAllClasses() {
        return await this.getAsync(this.baseUrl);
    }

    async getOnlyClasses() {
        return await this.getAsync(this.baseUrl + `?onlyClass=true`);
    }

    async saveClassAsync(model) {
        return await this.postAsync(this.baseUrl, model);
    }

    async updateClassAsync(id, model) {
        return await this.putAsync(this.baseUrl + `?id=${id}`, model);
    }

    async deleteClassAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}`);
    }

    async getSubjectsAsync(classId) {
        return await this.getAsync(this.baseUrl + `?classId=${classId}&action=subject`);
    }

    async updateSubjectsAsync(classId, subjects) {
        return await this.putAsync(this.baseUrl + `?classId=${classId}&action=subject`, subjects);
    }
}

export default ClassService = new ClassService();
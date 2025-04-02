import BaseService from "./base.service";

class StudentService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/student';
    }

    async getStudentsAsync(id) {
        return await this.getAsync(this.baseUrl + `?id=${id}`);
    }

    async getAllStudentsAsync(classid) {
        return await this.getAsync(this.baseUrl + `?classid=${classid}`);
    }

    async saveStudentAsync(model) {
        return await this.postAsync(this.baseUrl, model);
    }

    async updateStudentAsync(id, model) {
        return await this.putAsync(this.baseUrl + `?id=${id}`, model);
    }

    async deleteStudentAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}`);
    }
}

export default StudentService = new StudentService();
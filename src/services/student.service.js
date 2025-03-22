import BaseService from "./base.service";

class StudentService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/student';
    }
    async getAllStudents() {
        return await this.getAsync(this.baseUrl);
    }

    async saveStudentAsync(model) {
        return await this.postAsync(this.baseUrl, model);
    }

    async updateStudentAsync(model) {
        return await this.putAsync(this.baseUrl);
    }

    async deleteStudentAsync(id) {
        return await this.deleteAsync(this.baseUrl, body);
    }
}

export default StudentService = new StudentService();
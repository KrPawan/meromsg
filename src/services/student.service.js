import BaseService from "./base.service";

class StudentService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/student';
    }

    async getStudentsByClassAsync(classId) {
        return await this.getAsync(this.baseUrl + `?classid=${classId}`);
    }

    async getStudentAsync(id) {
        return await this.getAsync(this.baseUrl + `?id=${id}`);
    }

    async getAllStudentsAsync(classid, sectionId) {
        let url = this.baseUrl;
        const params = [];
        
        if (classid) params.push(`classid=${classid}`);
        if (sectionId) params.push(`sectionId=${sectionId}`);
        
        if (params.length > 0) {
            url += '?' + params.join('&');
        }
        
        return await this.getAsync(url);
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

    async importCandidates(classId, sectionId, formData) {
        return await this.sendFileAsync(`/api/file-upload?classId=${classId}&sectionId=${sectionId}&action=studentimport`, formData);
    }

    async getParentDetailsByEmail(email) {
        return await this.getAsync(this.baseUrl + `?email=${email}&action=guardiansearch`)
    }

    async promoteStudentsAsync(classId, targetClassId, targetSectionId, studentIds) {
        const body = { classId, targetClassId, targetSectionId };
        if (studentIds) body.studentIds = studentIds;
        return await this.postAsync(this.baseUrl + '?action=promote', body);
    }

    async assignFeeComponent(studentId, feeComponentId, amount) {
        return await this.postAsync('/api/student-fee', { studentId: studentId, feeComponentId: feeComponentId, amount: amount });
    }

    async unassignFeeComponent(studentId, feeComponentId) {
        return await this.deleteAsync(`/api/student-fee?studentId=${studentId}&feeComponentId=${feeComponentId}`);
    }

    async getStudentFeeComponents(studentId) {
        return await this.getAsync(`/api/student-fee?studentId=${studentId}`);
    }
}

export default new StudentService();
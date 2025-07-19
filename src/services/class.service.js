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

    // Student Shift Config (Global)
    async getAllStudentShiftsAsync() {
        return await this.getAsync('/api/student-shift');
    }
    async createStudentShiftAsync(shift) {
        return await this.postAsync('/api/student-shift', shift);
    }
    async updateStudentShiftAsync(id, shift) {
        return await this.putAsync('/api/student-shift', { id, ...shift });
    }
    async deleteStudentShiftAsync(id) {
        return await this.deleteAsync(`/api/student-shift?id=${id}`);
    }

    // Class Shift Override
    async getClassShiftOverridesAsync(classId) {
        return await this.getAsync(`/api/class-shift?classId=${classId}`);
    }
    async assignClassShiftOverrideAsync(data) {
        return await this.postAsync('/api/class-shift', data);
    }
    async updateClassShiftOverrideAsync(id, data) {
        return await this.putAsync('/api/class-shift', { id, ...data });
    }
    async deleteClassShiftOverrideAsync(id) {
        return await this.deleteAsync(`/api/class-shift?id=${id}`);
    }
    async getCurrentClassShiftAsync(classId, date) {
        return await this.getAsync(`/api/class-shift?classId=${classId}&date=${date}`);
    }
}

export default ClassService = new ClassService();
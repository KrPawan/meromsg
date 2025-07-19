import BaseService from "./base.service";

class AssignmentService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/assignment';
    }

    async getAssignmentById(id) {
        return await this.getAsync(this.baseUrl + `?id=${id}`);
    }

    async getAssignmentByClass(classId, sectionId = null) {
        const params = sectionId ? `?classId=${classId}&sectionId=${sectionId}` : `?classId=${classId}`;
        return await this.getAsync(this.baseUrl + params);
    }

    async getAssignmentBySubject(classId, subjectId, sectionId = null) {
        const params = sectionId ? `?classId=${classId}&subjectId=${subjectId}&sectionId=${sectionId}` : `?classId=${classId}&subjectId=${subjectId}`;
        return await this.getAsync(this.baseUrl + params);
    }

    async getAssignmentByFaculty(facultyId) {
        return await this.getAsync(this.baseUrl + `?facultyId=${facultyId}`);
    }

    async getActiveAssignment(classId, sectionId = null) {
        const params = sectionId ? `?classId=${classId}&sectionId=${sectionId}` : `?classId=${classId}`;
        return await this.getAsync(this.baseUrl + params);
    }

    async getAssignmentByDateRange(classId, startDate, endDate, sectionId = null) {
        const params = sectionId ? `?classId=${classId}&startDate=${startDate}&endDate=${endDate}&sectionId=${sectionId}` : `?classId=${classId}&startDate=${startDate}&endDate=${endDate}`;
        return await this.getAsync(this.baseUrl + params);
    }

    async getAllAssignment() {
        return await this.getAsync(this.baseUrl);
    }

    async saveAssignment(assignment) {
        return await this.postAsync(this.baseUrl, assignment);
    }

    async updateAssignment(id, assignment) {
        return await this.putAsync(this.baseUrl + `?id=${id}`, assignment);
    }

    async deleteAssignment(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}`);
    }
}

export default new AssignmentService(); 
import BaseService from "./base.service";

class ExaminationService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/examination';
    }

    // Examination API calls
    async getAllExaminationsAsync() {
        return await this.getAsync(this.baseUrl);
    }

    async getExaminationByIdAsync(id) {
        return await this.getAsync(this.baseUrl + `?id=${id}`);
    }

    async getExaminationsByAcademicYearIdAsync(academicYearId) {
        return await this.getAsync(this.baseUrl + `?academicYearId=${academicYearId}`);
    }

    async saveExaminationAsync(examination) {
        return await this.postAsync(this.baseUrl, examination);
    }

    async updateExaminationAsync(id, examination) {
        return await this.putAsync(this.baseUrl + `?id=${id}`, examination);
    }

    async deleteExaminationAsync(id) {
        return await this.deleteAsync(this.baseUrl + `?id=${id}`);
    }

    // Student Exam Marks API calls
    async getAllStudentExamMarksAsync() {
        return await this.getAsync(this.baseUrl + '/marks');
    }

    async getStudentExamMarkByIdAsync(id) {
        return await this.getAsync(this.baseUrl + `/marks?id=${id}`);
    }

    async getStudentExamMarksByStudentIdAsync(studentId) {
        return await this.getAsync(this.baseUrl + `/marks?studentId=${studentId}`);
    }

    async getStudentExamMarksByExamIdAsync(examId, examType) {
        return await this.getAsync(this.baseUrl + `/marks?examId=${examId}&examType=${examType}`);
    }

    async getStudentExamMarksByExamAndSubjectAsync(examId, examType, subjectId) {
        return await this.getAsync(this.baseUrl + `/marks?examId=${examId}&examType=${examType}&subjectId=${subjectId}`);
    }

    async saveStudentExamMarkAsync(studentExamMark) {
        return await this.postAsync(this.baseUrl + '/marks', studentExamMark);
    }

    async updateStudentExamMarkAsync(id, studentExamMark) {
        return await this.putAsync(this.baseUrl + `/marks?id=${id}`, studentExamMark);
    }

    async deleteStudentExamMarkAsync(id) {
        return await this.deleteAsync(this.baseUrl + `/marks?id=${id}`);
    }

    // Bulk operations
    async saveBulkStudentExamMarksAsync(studentExamMarks) {
        return await this.postAsync(this.baseUrl + '/marks/bulk', studentExamMarks);
    }

    async updateBulkStudentExamMarksAsync(studentExamMarks) {
        return await this.putAsync(this.baseUrl + '/marks/bulk', studentExamMarks);
    }

    // View operations
    async getStudentExamMarkViewAsync() {
        return await this.getAsync(this.baseUrl + '/marks/view');
    }

    async getStudentExamMarkViewByStudentIdAsync(studentId) {
        return await this.getAsync(this.baseUrl + `/marks/view?studentId=${studentId}`);
    }

    async getStudentExamMarkViewByExamIdAsync(examId, examType) {
        return await this.getAsync(this.baseUrl + `/marks/view?examId=${examId}&examType=${examType}`);
    }
}

export default ExaminationService = new ExaminationService(); 
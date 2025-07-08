import Database from "../db-config/database";
import { Examination, StudentExamMark, StudentExamMarkView } from "../models";

export default class ExaminationRepository {
    constructor(user) {
        this.examinationTable = new Database(Examination, user);
        this.studentExamMarkTable = new Database(StudentExamMark, user);
        this.studentExamMarkViewTable = new Database(StudentExamMarkView, user);
    }

    // Examination CRUD Operations
    async getAllExaminationsAsync() {
        return await this.examinationTable.fetchAsync();
    }

    async getExaminationByIdAsync(id) {
        return await this.examinationTable.fetchAsync({ "id": { [Database.Operators.EQUALS]: id } });
    }

    async getExaminationsByAcademicYearIdAsync(academicYearId) {
        return await this.examinationTable.fetchAsync({ "academicYearId": { [Database.Operators.EQUALS]: academicYearId } });
    }

    async saveExaminationAsync(examination) {
        return await this.examinationTable.insertAsync(examination);
    }

    async updateExaminationAsync(id, examination) {
        return await this.examinationTable.updateAsync(id, examination);
    }

    async deleteExaminationAsync(id) {
        return await this.examinationTable.deleteAsync(id);
    }

    // Student Exam Marks CRUD Operations
    async getAllStudentExamMarksAsync() {
        return await this.studentExamMarkTable.fetchAsync();
    }

    async getStudentExamMarkByIdAsync(id) {
        return await this.studentExamMarkTable.fetchAsync({ "id": { [Database.Operators.EQUALS]: id } });
    }

    async getStudentExamMarksByStudentIdAsync(studentId) {
        return await this.studentExamMarkTable.fetchAsync({ "studentId": { [Database.Operators.EQUALS]: studentId } });
    }

    async getStudentExamMarksByExamIdAsync(examId, examType) {
        return await this.studentExamMarkTable.fetchAsync({ [Database.Operators.AND]: [{ "examId": { [Database.Operators.EQUALS]: examId } }, { "examType": { [Database.Operators.EQUALS]: examType } }] });
    }

    async getStudentExamMarksByExamAndSubjectAsync(examId, examType, subjectId) {
        return await this.studentExamMarkTable.fetchAsync({ [Database.Operators.AND]: [{ "examId": { [Database.Operators.EQUALS]: examId } }, { "examType": { [Database.Operators.EQUALS]: examType } }, { "subjectId": { [Database.Operators.EQUALS]: subjectId } }] });
    }

    async saveStudentExamMarkAsync(studentExamMark) {
        return await this.studentExamMarkTable.insertAsync(studentExamMark);
    }

    async updateStudentExamMarkAsync(id, studentExamMark) {
        return await this.studentExamMarkTable.updateAsync(id, studentExamMark);
    }

    async deleteStudentExamMarkAsync(id) {
        return await this.studentExamMarkTable.deleteAsync(id);
    }

    // View Operations
    async getStudentExamMarkViewAsync() {
        return await this.studentExamMarkViewTable.fetchAsync();
    }

    async getStudentExamMarkViewByStudentIdAsync(studentId) {
        return await this.studentExamMarkViewTable.fetchAsync({ "studentId": { [Database.Operators.EQUALS]: studentId } });
    }

    async getStudentExamMarkViewByExamIdAsync(examId, examType) {
        return await this.studentExamMarkViewTable.fetchAsync({ [Database.Operators.AND]: [{ "examId": { [Database.Operators.EQUALS]: examId } }, { "examType": { [Database.Operators.EQUALS]: examType } }] });
    }

    // Bulk Operations
    async saveBulkStudentExamMarksAsync(studentExamMarks) {
        return await this.studentExamMarkTable.insertBulkAsync(studentExamMarks);
    }

    async updateBulkStudentExamMarksAsync(studentExamMarks) {
        return await this.studentExamMarkTable.updateBulkAsync(studentExamMarks);
    }
} 
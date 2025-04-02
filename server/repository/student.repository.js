import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Student } from "../models/student.model";

export default class StudentRepository {

    constructor(user) {
        this.studentDb = new Database("Student", Student, user);
    }

    async getStudentAsync(id) {
        return await this.studentDb.singleOrDefault({ "id": { [Constants.EQUALS]: id } });
    }

    async getAllStudentAsync(queryParams) {
        let filters = {};
        const keys = Object.keys(queryParams);
        if (keys && keys.length) {
            Object.keys(queryParams).forEach(q => {
                filters[q] = { [Constants.EQUALS]: queryParams[q] };
            })
        }

        return await this.studentDb.fetchAsync(filters, ["id", "firstName", "lastName", "classId", "sectionId", "dateOfBirth", "parentName", "localGuardian", "emergencyContact", "currentAddress", "permanentAddress"]);
    }

    async getAllStudentExportableDataAsync() {
        return await this.studentDb.fetchAsync({}, ["firstName", "lastName", "classId", "sectionId", "dateOfBirth", "parentName", "localGuardian", "emergencyContact", "currentAddress", "permanentAddress"]);
    }

    async saveStudentAsync(model) {
        return await this.studentDb.insertAsync(model);
    }

    async updateStudentAsync(id, model) {
        return await this.studentDb.updateAsync(id, model);
    }

    async deleteStudentAsync(id) {
        return await this.studentDb.deleteAsync(id);
    }

    async importStudentsAsync(headers, records) {
        const students = this.getStudentsData(headers, records);
        return await this.studentDb.insertBulkAsync(students);
    }

    getStudentsData(headers, records) {
        let students = [];
        records.forEach(record => {
            let student = {};
            headers.forEach(headerName => {
                const mapping = Student.ImportMapping.find(mapping => mapping.headerName == headerName);
                student[mapping.columnName] = record[mapping.index];
            });

            students.push(student);
        });

        return students;
    }
}
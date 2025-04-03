import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Student } from "../models/student.model";
import ClassRepository from "./class.repository";

export default class StudentRepository {

    constructor(user) {
        this.studentDb = new Database("Student", Student, user);
        this.classRepository = new ClassRepository(user);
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

        return await this.studentDb.fetchAsync(filters);
    }

    async getAllStudentExportableDataAsync() {
        return await this.studentDb.fetchAsync({}, ["firstName", "lastName", "classId", "sectionId", "dateOfBirth", "parentName", "localGuardian", "emergencyContact", "currentAddress", "permanentAddress"]);
    }

    async saveStudentAsync(model) {
        const classModel = await this.classRepository.getClassAsync(model.classId);
        classModel.regNoConfig = JSON.parse(classModel.regNoConfig ?? "{}");

        model.regNo = classModel.regNoConfig && classModel.regNoConfig.LastUsedNumber ? classModel.regNoConfig.LastUsedNumber + 1 : 1;
        model.admissionNumber = (new Date()).getFullYear() + '' + model.regNo;

        classModel.regNoConfig.LastUsedNumber = model.regNo;
        await this.classRepository.updateClassAsync(model.classId, classModel);

        return await this.studentDb.insertAsync(model);
    }

    async updateStudentAsync(id, model) {
        return await this.studentDb.updateAsync(id, model);
    }

    async deleteStudentAsync(id) {
        return await this.studentDb.deleteAsync(id);
    }

    async importStudentsAsync(classId, sectionId, headers, records) {
        const classModel = await this.classRepository.getClassAsync(classId);
        classModel.regNoConfig = JSON.parse(classModel.regNoConfig ?? "{}");

        let lastUsedRegNo = classModel.regNoConfig && classModel.regNoConfig.LastUsedNumber ? classModel.regNoConfig.LastUsedNumber : 0;

        const students = this.getStudentsData(classId, sectionId, headers, records, lastUsedRegNo);
        classModel.regNoConfig.LastUsedNumber = lastUsedRegNo + records.length;
        await this.classRepository.updateClassAsync(classId, classModel);
        return await this.studentDb.insertBulkAsync(students);
    }

    getStudentsData(classId, sectionId, headers, records, lastUsedRegNo) {
        let students = [];
        const date = new Date();
        const year = date.getFullYear();
        records.forEach(record => {
            lastUsedRegNo = lastUsedRegNo + 1;
            let student = {
                classId: classId,
                sectionId: sectionId != 'undefined' ? sectionId : 0,
                regNo: lastUsedRegNo,
                admissionNumber: year + '' + lastUsedRegNo,
            };

            headers.forEach(headerName => {
                const mapping = Student.ImportMapping.find(mapping => mapping.headerName == headerName);
                student[mapping.columnName] = record[mapping.index];
            });

            students.push(student);
        });

        return students;
    }
}
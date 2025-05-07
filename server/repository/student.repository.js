import Database from "../db-config/database";
import { ClassStudentView, ExcelImportRequest, Student, StudentClassMapping } from "../models";
import ClassRepository from "./class.repository";

export default class StudentRepository {

    constructor(user) {
        this.studentTable = new Database(Student, user);
        this.studentClassMappingTable = new Database(StudentClassMapping, user);
        this.classStudentView = new Database(ClassStudentView, user);
        this.excelImportRequestTable = new Database(ExcelImportRequest, user);
        this.classRepository = new ClassRepository(user);
    }

    async getStudentAsync(id) {
        return await this.classStudentView.singleOrDefault({ "id": { [Database.Operators.EQUALS]: id } });
    }

    async getAllStudentAsync(queryParams) {
        let filters = {};
        const keys = Object.keys(queryParams);
        if (keys && keys.length) {
            Object.keys(queryParams).forEach(q => {
                filters[q] = { [Database.Operators.EQUALS]: queryParams[q] };
            })
        }

        return await this.classStudentView.fetchAsync(filters);
    }

    async getAllStudentExportableDataAsync() {
        return await this.classStudentView.fetchAsync({}, ["firstName", "lastName", "classId", "sectionId", "dateOfBirth", "parentName", "localGuardian", "emergencyContact", "currentAddress", "permanentAddress"]);
    }

    async saveStudentAsync(student) {
        const classModel = await this.classRepository.getOnlyClassAsync(student.classId);
        classModel.regNoConfig = JSON.parse(classModel.regNoConfig ?? "{}");

        student.regNo = classModel.regNoConfig && classModel.regNoConfig.LastUsedNumber ? classModel.regNoConfig.LastUsedNumber + 1 : 1;
        student.admissionNumber = (new Date()).getFullYear() + '' + student.regNo;

        classModel.regNoConfig.LastUsedNumber = student.regNo;
        await this.classRepository.updateOnlyClassAsync(student.classId, classModel);

        student.id = await this.studentTable.insertAsync(student);
        await this.saveStudentClassMapping([student], student.classId, student.sectionId);
        return student.id;
    }

    async updateStudentAsync(id, student) {
        return await this.studentTable.updateAsync(id, student);
    }

    async deleteStudentAsync(id) {
        return await this.studentTable.deleteAsync(id);
    }

    async saveStudentClassMapping(students, classId, sectionId) {
        let studentClassMappings = [];
        students.forEach(student => {
            studentClassMappings.push({
                studentId: student.id,
                classId: classId,
                sectionId: sectionId
            })
        })

        await this.studentClassMappingTable.insertBulkAsync(studentClassMappings);
    }

    async importStudentsAsync(fileName, classId, sectionId, headers, records) {
        const excelImportRequest = {
            fileName: fileName,
            importType: "student",
            headers: JSON.stringify(headers),
            records: JSON.stringify(records)
        }

        const batchId = await this.excelImportRequestTable.insertAsync(excelImportRequest);
        const classModel = await this.classRepository.getOnlyClassAsync(classId);
        classModel.regNoConfig = JSON.parse(classModel.regNoConfig ?? "{}");

        let lastUsedRegNo = classModel.regNoConfig && classModel.regNoConfig.LastUsedNumber ? classModel.regNoConfig.LastUsedNumber : 0;

        const students = this.getStudentsData(batchId, headers, records, lastUsedRegNo);
        classModel.regNoConfig.LastUsedNumber = lastUsedRegNo + records.length;
        await this.classRepository.updateOnlyClassAsync(classId, classModel);
        await this.studentTable.insertBulkAsync(students);
        const studentData = await this.studentTable.fetchAsync({ "importBatchId": { [Database.Operators.EQUALS]: batchId } }, ["id"]);
        await this.saveStudentClassMapping(studentData, classId, sectionId);
        return true;
    }

    getStudentsData(batchId, headers, records, lastUsedRegNo) {
        let students = [];
        const date = new Date();
        const year = date.getFullYear();
        records.forEach(record => {
            lastUsedRegNo = lastUsedRegNo + 1;
            let student = {
                importBatchId: batchId,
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
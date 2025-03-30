import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Student } from "../models/student.model";

export default class StudentRepository {

  constructor(user) {
    this.DB = new Database("students", Student, user);
  }

  async getStudentAsync(id) {
    return await this.DB.singleOrDefault({ 'id': { [Constants.EQUALS]: id } });
  }

  async getAllStudentAsync(queryParams) {
    let filters = {};
    const keys = Object.keys(queryParams);
    if (keys && keys.length) {
      Object.keys(queryParams).forEach(q => {
        filters[q] = { [Constants.EQUALS]: queryParams[q] };
      })
    }

    return await this.DB.fetchAsync(filters, ['id', 'firstname', 'lastname', 'classid', 'sectionid', 'dateofbirth', 'parentname', 'localguardian', 'emergencycontact', 'currentaddress', 'permanentaddress']);
  }

  async getAllStudentExportableDataAsync() {
    return await this.DB.fetchAsync({}, ['firstname', 'lastname', 'classid', 'sectionid', 'dateofbirth', 'parentname', 'localguardian', 'emergencycontact', 'currentaddress', 'permanentaddress']);
  }

  async saveStudentAsync(model) {
    return await this.DB.insertAsync(model);
  }

  async updateStudentAsync(id, model) {
    return await this.DB.updateAsync(id, model);
  }

  async deleteStudentAsync(id) {
    return await this.DB.deleteAsync(id);
  }

  async importStudentsAsync(headers, records) {
    const students = this.getStudentsData(headers, records);
    return await this.DB.insertBulkAsync(students);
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
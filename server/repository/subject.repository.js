import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Subject } from "../models/class.model";

export default class SubjectRepository {

    constructor(user) {
        this.subjectDb = new Database("Subject", Subject, user);
    }

    async getSubjectsAsync(classId) {
        return await this.subjectDb.fetchAsync({ "classId": { [Constants.EQUALS]: classId } });
    }

    async getAllSubjectsAsync() {
        return await this.subjectDb.fetchAsync();
    }

    async saveSubjectsAsync(classId, subjects) {
        subjects.forEach(sub => {
            sub.classId = classId;
        })

        await this.subjectDb.insertBulkAsync(subjects);
    }

    async updateSubjectsAsync(classId, subjects) {
        console.log(classId)
        const existingSubjects = await this.subjectDb.fetchAsync({ "classId": { [Constants.EQUALS]: classId } });

        const newSubjects = subjects.filter(sub => !sub.id || sub.id == 0);
        const updatedSubjects = subjects.filter(sub => existingSubjects.some(es => es.id == sub.id));
        const deletedSubjects = existingSubjects.filter(sub => !subjects.some(es => es.id == sub.id));

        newSubjects.forEach(sub => {
            sub.classid = classId;
        })

        await this.subjectDb.insertBulkAsync(newSubjects);
        await this.subjectDb.updateBulkAsync(updatedSubjects);
        await this.subjectDb.deleteBulkByIdsAsync(deletedSubjects.map(sub => sub.id));
    }

    async deleteSubjectAsync(classId) {
        const subjects = await this.subjectDb.fetchAsync({ "classId": { [Constants.EQUALS]: classId } });
        return await this.subjectDb.deleteBulkByIdsAsync(subjects.map(sub => sub.id));
    }
}

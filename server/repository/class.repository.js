import Database from "../db-config/database";
import { Class, Section, Subject, StudentShiftConfig, ClassShiftOverride } from "../models";

export default class ClassRepository {

    constructor(user) {
        this.classTable = new Database(Class, user);
        this.sectionTable = new Database(Section, user);
        this.subjectTable = new Database(Subject, user);
        this.studentShiftConfigTable = new Database(StudentShiftConfig, user);
        this.classShiftOverrideTable = new Database(ClassShiftOverride, user);
    }

    async getClassAsync(classId) {
        let classModel = await this.classTable.singleOrDefault({ "id": { [Database.Operators.EQUALS]: classId } });
        classModel.sections = await this.getSectionsAsync(classId);
        classModel.subjects = await this.getSubjectsAsync(classId);
        return classModel;
    }

    async getAllClassesAsync() {
        const classes = await this.classTable.fetchAsync();
        const sections = await this.getAllSectionsAsync();
        const subjects = await this.getAllSubjectsAsync()

        classes.forEach(cls => {
            cls.sections = sections.filter(sec => sec.classId == cls.id);
            cls.subjects = subjects.filter(sub => sub.classId == cls.id);
        });

        return classes;
    }

    async getOnlyClassesAsync() {
        return await this.classTable.fetchAsync();
    }

    async saveClassAsync(model) {
        const classModel = {
            identifier: model.identifier,
            name: model.name,
            noOfPeriods: model.noOfPeriods,
        }

        const classId = await this.classTable.insertAsync(classModel);

        await this.saveSectionsAsync(classId, model.sections);
        //await this.saveSubjectsAsync(classId, model.subjects);
        return classId;
    }

    async updateClassAsync(classId, classObj) {
        await this.updateSectionsAsync(classId, classObj.sections);
        //await this.updateSubjectsAsync(classId, classObj.subjects);
        return await this.classTable.updateAsync(classObj.id, classObj);
    }

    async deleteClassAsync(classId) {
        await this.deleteSectionAsync(classId);
        //await this.deleteSubjectAsync(classId);
        // TODO
        // Delete time table
        // Delete fee structure
        // Delete subjects
        return await this.classTable.deleteAsync(classId);
    }

    async getSectionsAsync(classId) {
        return await this.sectionTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
    }

    async getAllSectionsAsync() {
        return await this.sectionTable.fetchAsync();
    }

    async saveSectionsAsync(classId, sections) {
        sections.forEach(sub => {
            sub.classId = classId;
        })

        await this.sectionTable.insertBulkAsync(sections);
    }

    async updateSectionsAsync(classId, sections) {
        const existingSections = await this.sectionTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });

        const newSections = sections.filter(sec => !sec.id || sec.id == 0);
        const updatedSections = sections.filter(sec => existingSections.some(es => es.id == sec.id));
        const deletedSections = existingSections.filter(sec => !sections.some(es => es.id == sec.id));

        newSections.forEach(sec => {
            sec.classid = classId;
        })

        await this.sectionTable.insertBulkAsync(newSections);
        await this.sectionTable.updateBulkAsync(updatedSections);
        await this.sectionTable.deleteBulkByIdsAsync(deletedSections.map(sec => sec.id));
    }

    async deleteSectionAsync(classId) {
        const sections = await this.sectionTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
        return await this.sectionTable.deleteBulkByIdsAsync(sections.map(sec => sec.id));
    }

    async getSubjectsAsync(classId) {
        return await this.subjectTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
    }

    async getAllSubjectsAsync() {
        return await this.subjectTable.fetchAsync();
    }

    async saveSubjectsAsync(classId, subjects) {
        subjects.forEach(sub => {
            sub.classId = classId;
        })

        await this.subjectTable.insertBulkAsync(subjects);
    }

    async updateSubjectsAsync(classId, subjects) {
        const existingSubjects = await this.subjectTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });

        const newSubjects = subjects.filter(sub => !sub.id || sub.id == 0);
        const updatedSubjects = subjects.filter(sub => existingSubjects.some(es => es.id == sub.id));
        const deletedSubjects = existingSubjects.filter(sub => !subjects.some(es => es.id == sub.id));

        newSubjects.forEach(sub => {
            sub.classid = classId;
        })

        await this.subjectTable.insertBulkAsync(newSubjects);
        await this.subjectTable.updateBulkAsync(updatedSubjects);
        await this.subjectTable.deleteBulkByIdsAsync(deletedSubjects.map(sub => sub.id));
    }

    async deleteSubjectAsync(classId) {
        const subjects = await this.subjectTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
        return await this.subjectTable.deleteBulkByIdsAsync(subjects.map(sub => sub.id));
    }

    // Student Shift Config (Global)
    async getAllStudentShiftsAsync() {
        return await this.studentShiftConfigTable.fetchAsync();
    }

    async createStudentShiftAsync(shift) {
        return await this.studentShiftConfigTable.insertAsync(shift);
    }

    async updateStudentShiftAsync(id, shift) {
        return await this.studentShiftConfigTable.updateAsync(id, shift);
    }

    async deleteStudentShiftAsync(id) {
        return await this.studentShiftConfigTable.deleteAsync(id);
    }

    // Class Shift Override
    async getClassShiftOverridesAsync(classId) {
        return await this.classShiftOverrideTable.fetchAsync({ classId: { [Database.Operators.EQUALS]: classId } });
    }
    async assignClassShiftOverrideAsync(classId, shiftId, startTime, endTime, effectiveFrom) {
        return await this.classShiftOverrideTable.insertAsync({ classId, shiftId, startTime, endTime, effectiveFrom });
    }
    async updateClassShiftOverrideAsync(id, data) {
        return await this.classShiftOverrideTable.updateAsync(id, data);
    }
    async deleteClassShiftOverrideAsync(id) {
        return await this.classShiftOverrideTable.deleteAsync(id);
    }
    async getCurrentClassShiftAsync(classId, date) {
        // Get the most recent shift override effective on or before the given date
        const filters = {
            classId: { [Database.Operators.EQUALS]: classId },
            effectiveFrom: { [Database.Operators.LESS_THAN_EQUAL_TO]: date }
        };
        const shifts = await this.classShiftOverrideTable.fetchAsync(filters, { orderBy: 'effectiveFrom', order: 'DESC', limit: 1 });
        return shifts && shifts.length > 0 ? shifts[0] : null;
    }
}

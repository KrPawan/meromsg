import Database from "../db-config/database";
import { Class } from "../models/class.model";
import SectionRepository from "./section.repository";
import SubjectRepository from "./subject.repository";

export default class ClassRepository {

    constructor(user) {
        this.classDb = new Database("Class", Class, user);
        this.sectionRepository = new SectionRepository(user);
        this.subjectRepository = new SubjectRepository(user)
    }

    async getClassAsync(classId) {
        let classModel = await this.classDb.singleOrDefault({ "id": { [Database.Operators.EQUALS]: classId } });
        classModel.sections = await this.sectionRepository.getSectionsAsync(classId);
        classModel.subjects = await this.subjectRepository.getSubjectsAsync(classId);
        return classModel;
    }

    async getOnlyClassAsync(classId) {
        return await this.classDb.singleOrDefault({ "id": { [Database.Operators.EQUALS]: classId } });
    }

    async getAllClassesAsync() {
        const classes = await this.classDb.fetchAsync();
        const sections = await this.sectionRepository.getAllSectionsAsync();
        const subjects = await this.subjectRepository.getAllSubjectsAsync()

        classes.forEach(cls => {
            cls.sections = sections.filter(sec => sec.classId == cls.id);
            cls.subjects = subjects.filter(sub => sub.classId == cls.id);
        });

        return classes;
    }

    async getOnlyClassesAsync() {
        return await this.classDb.fetchAsync();
    }

    async saveClassAsync(model) {
        const classModel = {
            identifier: model.identifier,
            name: model.name,
            regNoConfig: JSON.stringify({ default: true, lastUsedRegNo: 0 }),
            noOfPeriods: model.noOfPeriods,
        }

        const classId = await this.classDb.insertAsync(classModel);

        await this.sectionRepository.saveSectionsAsync(classId, sections);
        await this.subjectRepository.saveSubjectsAsync(classId, model.subjects);
        return classId;
    }

    async updateClassAsync(classId, classObj) {
        classObj.regNoConfig = JSON.stringify(classObj.regNoConfig ?? { default: true, lastUsedRegNo: 0 });
        await this.sectionRepository.updateSectionsAsync(classId, classObj.sections);
        await this.subjectRepository.updateSubjectsAsync(classId, classObj.subjects);
        return await this.classDb.updateAsync(classObj.id, classObj);
    }

    async updateOnlyClassAsync(classId, classObj) {
        classObj.regNoConfig = JSON.stringify(classObj.regNoConfig ?? { default: true, lastUsedRegNo: 0 });
        return await this.classDb.updateAsync(classObj.id, classObj);
    }

    async deleteClassAsync(classId) {
        await this.sectionRepository.deleteSectionAsync(classId);
        await this.subjectRepository.deleteSubjectAsync(classId);
        return await this.classDb.deleteAsync(classId);
    }
}

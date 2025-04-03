import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Class, Section } from "../models/class.model";

export default class ClassRepository {

    constructor(user) {
        this.classDb = new Database("Class", Class, user);
        this.sectionDb = new Database("Section", Section, user);
    }

    async getClassAsync(classId) {
        let classModel = await this.classDb.singleOrDefault({ "id": { [Constants.EQUALS]: classId } });
        classModel.sections = await this.sectionDb.fetchAsync({ "classId": { [Constants.EQUALS]: classId } });
        return classModel;
    }

    async getAllClassesAsync() {
        const classes = await this.classDb.fetchAsync();
        const sections = await this.sectionDb.fetchAsync();

        classes.forEach(cls => {
            cls.sections = sections.filter(sec => sec.classId == cls.id);
        });

        return classes;
    }

    async saveClassAsync(model) {
        const classModel = {
            identifier: model.identifier,
            name: model.name,
            regNoConfig: JSON.stringify({ default: true, lastUsedRegNo: 0 }),
        }

        const classId = await this.classDb.insertAsync(classModel);
        const sections = model.sections.map(sec => {
            return {
                classid: classId,
                name: sec.name,
            }
        });

        await this.sectionDb.insertBulkAsync(sections);
        return classId;
    }

    async updateClassAsync(id, model) {
        model.regNoConfig = JSON.stringify(model.regNoConfig ?? { default: true, lastUsedRegNo: 0 });
        const existingSections = await this.sectionDb.fetchAsync({ "classId": { [Constants.EQUALS]: id } });

        const newSections = model.sections.filter(sec => !sec.id || sec.id == 0);
        const updatedSections = model.sections.filter(sec => existingSections.some(es => es.id == sec.id));
        const deletedSections = existingSections.filter(sec => !model.sections.some(es => es.id == sec.id));

        newSections.forEach(sec => {
            sec.classid = model.id;
        })

        updatedSections.forEach(sec => {
            delete (sec.createdon);
            delete (sec.updatedon);
        });

        await this.sectionDb.insertBulkAsync(newSections);
        await this.sectionDb.updateBulkAsync(updatedSections);
        await this.sectionDb.deleteBulkByIdsAsync(deletedSections.map(sec => sec.id));
        return await this.classDb.updateAsync(model.id, model);
    }

    async deleteClassAsync(id) {
        await this.sectionDb.deleteBulkByFilterAsync({ "classId": { [Constants.EQUALS]: id } });
        return await this.classDb.deleteAsync(id);
    }
}

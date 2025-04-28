import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Section } from "../models/class.model";

export default class SectionRepository {

    constructor(user) {
        this.sectionDb = new Database("Section", Section, user);
    }

    async getSectionsAsync(classId) {
        return await this.sectionDb.fetchAsync({ "classId": { [Constants.EQUALS]: classId } });
    }

    async getAllSectionsAsync() {
        return await this.sectionDb.fetchAsync();
    }

    async saveSectionsAsync(classId, sections) {
        sections.forEach(sub => {
            sub.classId = classId;
        })

        await this.sectionDb.insertBulkAsync(sections);
    }

    async updateSectionsAsync(classId, sections) {
        const existingSections = await this.sectionDb.fetchAsync({ "classId": { [Constants.EQUALS]: classId } });

        const newSections = sections.filter(sec => !sec.id || sec.id == 0);
        const updatedSections = sections.filter(sec => existingSections.some(es => es.id == sec.id));
        const deletedSections = existingSections.filter(sec => !sections.some(es => es.id == sec.id));

        newSections.forEach(sec => {
            sec.classid = classId;
        })

        await this.sectionDb.insertBulkAsync(newSections);
        await this.sectionDb.updateBulkAsync(updatedSections);
        await this.sectionDb.deleteBulkByIdsAsync(deletedSections.map(sec => sec.id));
    }

    async deleteSectionAsync(classId) {
        const sections = await this.sectionDb.fetchAsync({ "classId": { [Constants.EQUALS]: classId } });
        return await this.sectionDb.deleteBulkByIdsAsync(sections.map(sec => sec.id));
    }
}

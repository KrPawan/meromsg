import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Class, Section } from "../models/class.model";

export default class ClassRepository {

  constructor(user) {
    this.classDB = new Database("classes", Class, user);
    this.sectionDB = new Database("sections", Section, user);
  }

  async getAllClassesAsync() {
    const classes = await this.classDB.fetchAsync();
    const sections = await this.sectionDB.fetchAsync();

    classes.forEach(cls => {
      cls.sections = sections.filter(sec => sec.classid == cls.id);
    });

    return classes;
  }

  async saveClassAsync(model) {
    const classModel = {
      identifier: model.identifier,
      name: model.name,
    }

    const classId = await this.classDB.insertAsync(classModel);
    const sections = model.sections.map(sec => {
      return {
        classid: classId,
        name: sec.name,
      }
    });

    await this.sectionDB.insertBulkAsync(sections);
    return classId;
  }

  async updateClassAsync(id, model) {
    const existingSections = await this.sectionDB.fetchAsync({ 'classid': { [Constants.EQUALS]: id } });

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

    await this.sectionDB.insertBulkAsync(newSections);
    await this.sectionDB.updateBulkAsync(updatedSections);
    await this.sectionDB.deleteBulkByIdsAsync(deletedSections.map(sec => sec.id));
    return await this.classDB.updateAsync(model.id, model);
  }

  async deleteClassAsync(id) {
    await this.sectionDB.deleteBulkByFilterAsync({ "classid": { [Constants.EQUALS]: id } });
    return await this.classDB.deleteAsync(id);
  }
}

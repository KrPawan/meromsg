import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Class, Section } from "../models/class.model";

export default class ClassRepository {

  constructor(user) {
    this.classDB = new Database("classes", Class);
    this.sectionDB = new Database("sections", Section);
    this.user = user;
  }

  async getAllClassesAsync() {
    const classes = await this.classDB.fetchAsync({ 'tenantid': { [Constants.EQUALS]: this.user.tenantid } });
    const sections = await this.sectionDB.fetchAsync({ 'tenantid': { [Constants.EQUALS]: this.user.tenantid } });

    classes.forEach(cls => {
      cls.sections = sections.filter(sec => sec.classid == cls.id);
    });

    return classes;
  }

  async saveClassAsync(model) {
    const classModel = {
      identifier: model.identifier,
      name: model.name,
      tenantid: this.user.tenantid,
      createdby: this.user.id,
      updatedby: this.user.id,
    }

    const classId = await this.classDB.insertAsync(classModel);
    const sections = model.sections.map(sec => {
      return {
        tenantid: this.user.tenantid,
        classid: classId,
        name: sec.name,
        createdby: this.user.id,
        updatedby: this.user.id,
      }
    });

    await this.sectionDB.insertBulkAsync(sections);
  }

  async updateClassAsync(model) {
    const existingSections = await this.sectionDB.fetchAsync({
      [Constants.AND]:
        [
          { 'tenantid': { [Constants.EQUALS]: this.user.tenantid } },
          { 'classid': { [Constants.EQUALS]: model.id } }
        ]
    });

    const newSections = model.sections.filter(sec => !sec.id || sec.id == 0);
    const updatedSections = model.sections.filter(sec => existingSections.some(es => es.id == sec.id));
    const deletedSections = existingSections.filter(sec => !model.sections.some(es => es.id == sec.id));

    newSections.forEach(sec => {
      sec.tenantid = this.user.tenantid;
      sec.classid = model.id;
      sec.updatedby = this.user.id;
    })

    model.updatedby = this.user.id;

    updatedSections.forEach(sec => {
      delete (sec.createdon);
      delete (sec.updatedon);
    });

    await this.sectionDB.insertBulkAsync(newSections);
    await this.sectionDB.updateBulkAsync(updatedSections);
    await this.sectionDB.deleteBulkAsync(deletedSections.map(sec => sec.id));
    return await this.classDB.updateAsync(model.id, model);
  }

  async deleteClassAsync(id) {
    return await this.classDB.deleteAsync(id);
  }
}

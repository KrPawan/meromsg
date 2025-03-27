import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Class, Section } from "../models/class.model";

class ClassRepository {

  constructor() {
    this.classDB = new Database("classes", Class);
    this.sectionDB = new Database("sections", Section);
  }

  async getAllClassesAsync() {
    const classes = await this.classDB.fetchAsync({ 'tenantid': { [Constants.EQUALS]: 'ac74e03f-09e2-11f0-a234-0242ac130002' } });
    const sections = await this.sectionDB.fetchAsync({ 'tenantid': { [Constants.EQUALS]: 'ac74e03f-09e2-11f0-a234-0242ac130002' } });

    classes.forEach(cls => {
      cls.sections = sections.filter(sec => sec.classid == cls.id);
    });

    return classes;
  }

  async saveClassAsync(model) {
    const classModel = {
      identifier: model.id,
      name: model.name,
      tenantid: 'ac74e03f-09e2-11f0-a234-0242ac130002',
    }

    const classId = await this.classDB.insertAsync(classModel);
    const sections = model.sections.map(sec => {
      return {
        tenantid: 'ac74e03f-09e2-11f0-a234-0242ac130002',
        classid: classId,
        name: sec.name
      }
    });

    await this.sectionDB.insertBulkAsync(sections);
  }

  async updateClassAsync(model) {
    const existingSections = await this.sectionDB.fetchAsync({
      [Constants.AND]:
      [
        { 'tenantid': { [Constants.EQUALS]: 'ac74e03f-09e2-11f0-a234-0242ac130002' } },
        { 'classid': { [Constants.EQUALS]: model.id } }
      ]
    });

    const newSections = model.sections.filter(sec => !sec.id || sec.id == 0);
    const updatedSections = model.sections.filter(sec => existingSections.some(es => es.id == sec.id));
    const deletedSections = existingSections.filter(sec => !model.sections.some(es => es.id == sec.id));

    newSections.forEach(sec =>{
      sec.tenantid = 'ac74e03f-09e2-11f0-a234-0242ac130002';
      sec.classid = model.id;
    })

    updatedSections.forEach(sec =>{
      delete(sec.createdon);
      delete(sec.updatedon);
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

const classRepositoryInstance = new ClassRepository();
export default classRepositoryInstance;
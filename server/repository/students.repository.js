import Database from "../db-config/database";

class StudentRepository {

  constructor() {
    this.DB = new Database("students");
  }

  async getStudentAsync(id) {
  }

  async getAllStudentAsync() {
    return await this.DB.fetchAsync();
  }

  async addStudentAsync(model) {
    return await this.DB.insertAsync(model);
  }

  async updateStudentAsync(id, model) {
    return await this.DB.updateAsync(id, model);
  }

  async deleteStudentAsync(id) {
    return await this.DB.deleteAsync(id);
  }
}

const studentRepositoryInstance = new StudentRepository();
export default studentRepositoryInstance;
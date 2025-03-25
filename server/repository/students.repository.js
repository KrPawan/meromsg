import Database from "../db-config/database";

class StudentRepository {

  constructor() {
    this.DB = new Database("students");
  }

  async getStudentAsync(id) {
  }

  async getAllStudentAsync() {
    return await this.DB.FetchAsync();
  }

  async addStudentAsync(model) {
    return await this.DB.InsertAsync(model);
  }

  async updateStudentAsync(id, model) {
    return await this.DB.UpdateAsync(id, model);
  }

  async deleteStudentAsync(id) {
    return await this.DB.DeleteAsync(id);
  }
}

const studentRepositoryInstance = new StudentRepository();
export default studentRepositoryInstance;
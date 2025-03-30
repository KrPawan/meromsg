import Constants from "../db-config/constants";
import Database from "../db-config/database";
import { Staff } from "../models/staff.model";

export default class StaffRepository {

  constructor(user) {
    this.staffDB = new Database("staffs", Staff, user);
  }

  async getStaffAsync(id) {
    return this.staffDB.singleOrDefault({ "id": { [Constants.EQUALS]: id } })
  }

  async getAllStaffsAsync() {
    return await this.staffDB.fetchAsync();
  }

  async saveStaffAsync(model) {
    return await this.staffDB.insertAsync(model);
  }

  async updateStaffAsync(id, model) {
    return await this.staffDB.updateAsync(id, model);
  }

  async deleteStaffAsync(id) {
    return await this.staffDB.deleteAsync(id);
  }
}

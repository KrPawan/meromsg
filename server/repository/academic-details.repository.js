import Database from "../db-config/database";
import { AcademicDetails } from "../models";

export default class AcademicDetailsRepository {

    constructor(user) {
        this.academicDetailsTable = new Database(AcademicDetails, user);
    }

    async getAcademicDetailsAsync() {
        let academicDetails = await this.academicDetailsTable.singleOrDefault();
        if (academicDetails) {
            academicDetails.weekends = JSON.parse(academicDetails.weekends || "[]");
        }

        return academicDetails;
    }

    async saveAcademicDetailsAsync(academicDetails) {
        const academicDetailsModel = await this.academicDetailsTable.singleOrDefault();
        if (!academicDetailsModel) {
            academicDetails.weekends = JSON.stringify(academicDetails.weekends);
            return await this.academicDetailsTable.insertAsync(academicDetails);
        }
    }

    async updateAcademicDetailsAsync(id, academicDetails) {
        academicDetails.weekends = JSON.stringify(academicDetails.weekends);
        return await this.academicDetailsTable.updateAsync(id, academicDetails);
    }
}

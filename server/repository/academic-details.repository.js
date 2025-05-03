import Database from "../db-config/database";
import { AcademicDetails } from "../models/academic-details.model";

export default class AcademicDetailsRepository {

    constructor(user) {
        this.academicDetailsDb = new Database("AcademicDetails", AcademicDetails, user);
    }

    async getAcademicDetailsAsync() {
        let academicDetails = await this.academicDetailsDb.singleOrDefault();
        if (academicDetails) {
            academicDetails.weekends = JSON.parse(academicDetails.weekends || "[]");
        }

        return academicDetails;
    }

    async saveAcademicDetailsAsync(academicDetails) {
        const academicDetailsModel = await this.academicDetailsDb.singleOrDefault();
        if (!academicDetailsModel) {
            academicDetails.weekends = JSON.stringify(academicDetails.weekends);
            return await this.academicDetailsDb.insertAsync(academicDetails);
        }
    }

    async updateAcademicDetailsAsync(id, academicDetails) {
        academicDetails.weekends = JSON.stringify(academicDetails.weekends);
        return await this.academicDetailsDb.updateAsync(id, academicDetails);
    }
}

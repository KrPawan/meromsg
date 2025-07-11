import Database from "../db-config/database";
import { AcademicDetails, AcademicYear } from "../models";

export default class AcademicDetailsRepository {

    constructor(user) {
        this.academicDetailsTable = new Database(AcademicDetails, user);
        this.academicYearTable = new Database(AcademicYear, user);
    }

    async getAcademicDetailsAsync() {
        let academicDetails = await this.academicDetailsTable.singleOrDefault();
        if (academicDetails) {
            academicDetails.weekends = JSON.parse(academicDetails.weekends || "[]");
            if (academicDetails.academicYearId) {
                let academicYear = await this.academicYearTable.singleOrDefault(academicDetails.academicYearId);
                if (this.academicDetailsTable.compareFromNow(academicYear.endDate) != 1) {
                    await this.academicYearTable.updateAsync(academicYear.id, { status: 'completed' });
                } else {
                    academicDetails = { ...academicDetails, academicYearName: academicYear.name, startDate: academicYear.startDate, endDate: academicYear.endDate };
                }
            }
        }

        return academicDetails;
    }

    async saveAcademicDetailsAsync(academicDetails) {
        const academicDetailsModel = await this.academicDetailsTable.singleOrDefault();
        if (!academicDetailsModel) {
            let academicYear = {
                name: academicDetails.academicYearName,
                startDate: academicDetails.startDate,
                endDate: academicDetails.endDate
            }

            if (this.academicYearTable.compareFromNow(academicYear.endDate) != 1) {
                academicYear.status = 'completed';
            } else {
                academicYear.status = 'current';
            }

            const academicYearId = await this.academicYearTable.insertAsync(academicYear);

            academicDetails.academicYearId = academicYearId;
            academicDetails.weekends = JSON.stringify(academicDetails.weekends);
            return await this.academicDetailsTable.insertAsync(academicDetails);
        }
    }

    async updateAcademicDetailsAsync(id, academicDetails) {
        const academicDetailsModel = await this.academicDetailsTable.singleOrDefault();
        if (academicDetailsModel.academicYearId) {
            let academicYear = await this.academicYearTable.singleOrDefault(academicDetailsModel.academicYearId);
            academicYear.startDate = academicDetails.startDate;
            academicYear.endDate = academicDetails.endDate;
            let academicYearStatus = '';
            if (this.academicYearTable.compareFromNow(academicYear.endDate) != 1) {
                academicYearStatus = 'completed';
            } else {
                academicYearStatus = 'current';
            }

            await this.academicYearTable.updateAsync(academicYear.id, academicYear);

            if (academicYearStatus == 'completed') {
                academicDetails.academicYearId = null;
            }
        }

        academicDetails.weekends = JSON.stringify(academicDetails.weekends);
        const result = await this.academicDetailsTable.updateAsync(id, academicDetails);
        return result;
    }

    async getAllAcademicYearsAsync() {
        return await this.academicYearTable.fetchAsync();
    }
}

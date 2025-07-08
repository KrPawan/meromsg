import BaseService from "./base.service";

class AcademicDetailsService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/academic-details';
    }

    async getAcademicDetailsAsync() {
        return await this.getAsync(this.baseUrl);
    }

    async getAllAcademicYearsAsync() {
        return await this.getAsync(this.baseUrl +`?type=academic-year`);
    }

    async saveAcademicDetailsAsync(academicDetails) {
        return await this.postAsync(this.baseUrl, academicDetails);
    }

    async updateAcademicDetailsAsync(id, academicDetails) {
        return await this.putAsync(this.baseUrl + `?id=${id}`, academicDetails);
    }
}

export default AcademicDetailsService = new AcademicDetailsService();
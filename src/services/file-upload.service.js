import BaseService from "./base.service";

class FileUploadService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/file-upload';
    }

    async uploadFile(queryParams = '', model) {
        return await this.sendFileAsync(this.baseUrl + queryParams, model);
    }
}

export default FileUploadService = new FileUploadService();
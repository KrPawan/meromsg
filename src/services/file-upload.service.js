import BaseService from "./base.service";

class FileUploadService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/fileupload';
    }

    async uploadFile(model) {
        return await this.sendFileAsync(this.baseUrl, model);
    }
}

export default FileUploadService = new FileUploadService();
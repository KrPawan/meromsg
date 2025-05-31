import BaseService from "./base.service";

class FileUploadService extends BaseService {
    constructor() {
        super();
        this.baseUrl = '/api/file-upload';
    }

    async uploadFile(queryParams = '', files) {
        return await this.sendFileAsync(this.baseUrl + `?${queryParams}`, files);
    }
}

export default FileUploadService = new FileUploadService();
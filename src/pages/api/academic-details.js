import { withAuthMiddleware } from "@/lib/auth-middleware";
import { AcademicDetailsRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const academicDetailsRepository = new AcademicDetailsRepository(token)
    const { id } = req.query;

    switch (req.method) {
        case 'GET':
            return await academicDetailsRepository.getAcademicDetailsAsync();
        case 'POST':
            return await academicDetailsRepository.saveAcademicDetailsAsync(req.body);
        case 'PUT':
            return await academicDetailsRepository.updateAcademicDetailsAsync(id, req.body);
    }
}

export default withAuthMiddleware(handler);

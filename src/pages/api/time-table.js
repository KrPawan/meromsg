import { withAuthMiddleware } from "@/lib/auth-middleware";
import { TimeTableRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const timeTableRepository = new TimeTableRepository(token)
    const { classId, sectionId, date } = req.query;

    switch (req.method) {
        case 'GET':
            if (date == 'today')
                return await timeTableRepository.getTodayTimeTablesAsync(classId, sectionId);
            else
                return await timeTableRepository.getAllTimeTablesAsync();
        case 'POST':
            return await timeTableRepository.saveTimeTablesAsync(classId, sectionId, req.body);
        case 'PUT':
            return await timeTableRepository.updateTimeTablesAsync(req.body);
        case 'DELETE':
            return await timeTableRepository.deleteTimeTableAsync(id);
    }
}

export default withAuthMiddleware(handler);

import { withAuthMiddleware } from "@/lib/auth-middleware";
import { AttendanceRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const attendanceRepository = new AttendanceRepository(token)

    switch (req.method) {
        case 'POST':
            return attendanceRepository.saveAttendanceLogs(req.body);

    }
}

export default withAuthMiddleware(handler);

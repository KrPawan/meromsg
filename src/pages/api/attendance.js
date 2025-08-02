import { withAuthMiddleware } from "@/lib/auth-middleware";
import { AttendanceRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const attendanceRepository = new AttendanceRepository(token)

    switch (req.method) {
        case 'GET':
            try {
                const { classId, sectionId, periodId, date } = req.query;
                if (!classId || !periodId || !date) {
                    return res.status(400).json({ error: 'Missing required parameters: classId, periodId, date' });
                }
                
                const attendanceDate = new Date(date);
                const attendanceLogs = await attendanceRepository.getAttendanceLogsAsync(
                    parseInt(classId), 
                    sectionId ? parseInt(sectionId) : null, 
                    parseInt(periodId), 
                    attendanceDate
                );
                
                // Add cache control headers to prevent 304 responses
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                
                return res.status(200).json({ success: true, data: attendanceLogs });
            } catch (error) {
                console.error('❌ Error fetching attendance:', error);
                return res.status(500).json({ success: false, error: error.message });
            }
        case 'POST':
            try {
        
                
                // Get the first record to determine date, period, class
                if (req.body.length === 0) {
                    return res.status(400).json({ success: false, error: 'No attendance data provided' });
                }
                
                const firstRecord = req.body[0];
                const attendanceDate = new Date();
                
                // Clean up any existing duplicates first
                await attendanceRepository.deleteDuplicateAttendanceRecords(
                    firstRecord.classId,
                    firstRecord.sectionId,
                    firstRecord.periodId,
                    attendanceDate
                );
                
                // Save/update attendance records
                const result = await attendanceRepository.saveAttendanceLogs(req.body);

                
                const response = { 
                    success: true, 
                    message: 'Attendance saved/updated successfully', 
                    data: result 
                };
                

                return res.status(200).json(response);
            } catch (error) {
                console.error('❌ Error saving attendance:', error);
                return res.status(500).json({ success: false, error: error.message });
            }
        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
}

export default withAuthMiddleware(handler);

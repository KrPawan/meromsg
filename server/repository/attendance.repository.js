import Database from "../db-config/database";
import { AttendanceLogs } from "../models";

export default class AttendanceRepository {

    constructor(user) {
        this.attendanceLogsTable = new Database(AttendanceLogs, user);
    }

    async saveAttendanceLogs(attendanceLogs) {
        const date = new Date();
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth() + 1;
        const day = date.getUTCDate();
        
        // Process each attendance log with upsert logic
        const results = [];
        for (const log of attendanceLogs) {
            log.year = year;
            log.month = month;
            log.day = day;
            
            // Check if record already exists - now including subjectId in the filter
            const existingRecord = await this.getAttendanceLogsAsync(
                log.classId, 
                log.sectionId, 
                log.periodId, 
                log.subjectId, // Add subjectId parameter
                date
            );
            
            const studentRecord = existingRecord && existingRecord.length > 0 ? 
                existingRecord.find(record => record.studentId === log.studentId) : null;
            
            if (studentRecord) {
                // Update existing record
                const updateResult = await this.attendanceLogsTable.updateAsync(
                    studentRecord.id,
                    { status: log.status }
                );
                results.push({ action: 'updated', id: studentRecord.id, result: updateResult });
            } else {
                // Insert new record
                const insertResult = await this.attendanceLogsTable.insertAsync(log);
                results.push({ action: 'inserted', id: insertResult, result: insertResult });
            }
        }
        
        return results;
    }

    async getAttendanceLogsAsync(classId, sectionId, periodId, subjectId, date) {
        const filters = {
            classId: { "$eq": classId },
            periodId: { "$eq": periodId },
            year: { "$eq": date.getUTCFullYear() },
            month: { "$eq": date.getUTCMonth() + 1 },
            day: { "$eq": date.getUTCDate() }
        };
        
        if (sectionId) {
            filters.sectionId = { "$eq": sectionId };
        }
        
        // Add subjectId filter if provided
        if (subjectId) {
            filters.subjectId = { "$eq": subjectId };
        }
        
        return await this.attendanceLogsTable.fetchAsync(filters);
    }

    async deleteDuplicateAttendanceRecords(classId, sectionId, periodId, subjectId, date) {
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth() + 1;
        const day = date.getUTCDate();
        
        // Get all records for this date, period, class, and subject
        const filters = {
            classId: { "$eq": classId },
            periodId: { "$eq": periodId },
            year: { "$eq": year },
            month: { "$eq": month },
            day: { "$eq": day }
        };
        
        if (sectionId) {
            filters.sectionId = { "$eq": sectionId };
        }
        
        // Add subjectId filter if provided
        if (subjectId) {
            filters.subjectId = { "$eq": subjectId };
        }
        
        const records = await this.attendanceLogsTable.fetchAsync(filters);
        
        // Group by studentId and keep only the latest record for each student
        const studentGroups = {};
        records.forEach(record => {
            if (!studentGroups[record.studentId]) {
                studentGroups[record.studentId] = [];
            }
            studentGroups[record.studentId].push(record);
        });
        
        // Delete duplicate records (keep the latest one)
        let deletedCount = 0;
        for (const [studentId, studentRecords] of Object.entries(studentGroups)) {
            if (studentRecords.length > 1) {
                // Sort by createdOn descending and keep the latest
                studentRecords.sort((a, b) => new Date(b.createdOn) - new Date(a.createdOn));
                
                // Delete all except the latest
                for (let i = 1; i < studentRecords.length; i++) {
                    await this.attendanceLogsTable.deleteAsync(studentRecords[i].id);
                    deletedCount++;
                }
            }
        }
        
        return deletedCount;
    }
}

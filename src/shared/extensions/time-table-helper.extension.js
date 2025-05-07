import { Constants } from "../models";

export default class TimeTableHelper {
    static buildClassTimeTable(classData, sectionData, timeTableData = [], faculties = [], weekends = []) {
        let classTimeTable = {
            classId: classData.id,
            className: classData.name,
            noOfPeriods: classData.noOfPeriods,
            sectionId: sectionData?.id || 0,
            sectionName: sectionData?.name || "",
            subjects: classData.subjects || [],
            faculties: faculties,
            timeTables: Constants.DaysOfWeek.map(day => {
                return {
                    ...day,
                    isWeekend: weekends.some(id => id == day.id),
                    periods: timeTableData && timeTableData.some(tt => tt.classId == classData.id && tt.day == day.id && (!sectionData || tt.sectionId == sectionData.id)) ?
                        timeTableData.filter(tt => tt.classId == classData.id && tt.day == day.id && (!sectionData || tt.sectionId == sectionData.id)).map(tt => {
                            return {
                                ...tt,
                                subjectName: classData.subjects.find(s => s.id == tt.subjectId)?.name || "",
                                facultyName: faculties.find(f => f.id == tt.facultyId)?.name || "",
                            }
                        }) :
                        Constants.Periods.filter(period => period.id <= classData.noOfPeriods).map(p => {
                            return {
                                ...p,
                                subjectId: "",
                                facultyId: "",
                            }
                        })
                }
            })
        };

        classTimeTable.isTimeTableConfigured = timeTableData.some(tt => tt.classId == classData.id && (!sectionData || tt.sectionId == sectionData.id));

        return classTimeTable;
    }
}
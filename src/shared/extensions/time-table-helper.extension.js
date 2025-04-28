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
                    periods: timeTableData && timeTableData.length > 0 ?
                        timeTableData.filter(tt => tt.classId == classData.id && tt.day == day.id && (!sectionData || tt.sectionId == sectionData.id)).map(tt => {
                            return {
                                ...tt,
                                subjectName: classData.subjects.find(s => s.id == tt.subjectId)?.name || "",
                                facultyName: faculties.find(f => f.id == tt.facultyId)?.name || "",
                            }
                        }) :
                        Constants.Periods.filter(period => period.id <= classData.noOfPeriods)
                }
            })
        };

        classTimeTable.isTimeTableConfigured = classTimeTable.timeTables.map(t => t.periods).flat().length > 0;
        classTimeTable.timeTables.forEach(day => {
            day.periods = day.periods.length > 0 ? day.periods : Constants.Periods.filter(period => period.id <= classData.noOfPeriods).map(period => {
                return {
                    ...period,
                    subjectId: "",
                    facultyId: "",
                }
            });
        });

        return classTimeTable;
    }
}
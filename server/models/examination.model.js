export class Examination {
    static TableName = "Examination";
    static Columns = ["id", "tenantId", "academicYearId", "name", "startDate", "endDate", "isFinal", "isUsedInFinalGrade", "weightage", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class StudentExamMark {
    static TableName = "StudentExamMark";
    static Columns = ["id", "tenantId", "studentId", "examId", "examType", "subjectId", "marksObtained", "maxMarks", "percentage", "remarks", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class StudentExamMarkView {
    static TableName = "StudentExamMarkView";
    static Columns = ["id", "tenantId", "studentId", "firstName", "lastName", "regNo", "admissionNumber", "examId", "examType", "examName", "subjectId", "subjectName", "marksObtained", "maxMarks", "percentage", "remarks", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
} 
export class Assignment {
    static TableName = "Assignment";
    static Columns = ["id", "tenantId", "classId", "sectionId", "subjectId", "facultyId", "title", "description", "dueDate", "dueTime", "attachmentUrl", "status", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
} 
export class Student {
    static TableName = "Student";
    static Columns = ["id", "tenantId", "regNo", "admissionNumber", "firstName", "lastName", "dateOfBirth", "parentName", "localGuardian", "emergencyContact", "currentAddress", "permanentAddress", "importBatchId", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
    static ImportMapping = [
        {
            index: 0,
            headerName: "First Name",
            columnName: "firstName"
        },
        {
            index: 1,
            headerName: "Last Name",
            columnName: "lastName"
        },
        {
            index: 2,
            headerName: "DOB",
            columnName: "dateOfBirth"
        },
        {
            index: 3,
            headerName: "Parent Name",
            columnName: "parentName"
        },
        {
            index: 4,
            headerName: "Local Guardian",
            columnName: "localGuardian"
        },
        {
            index: 5,
            headerName: "Emergency Contact",
            columnName: "emergencyContact"
        },
        {
            index: 6,
            headerName: "Current Address",
            columnName: "currentAddress"
        },
        {
            index: 7,
            headerName: "Permanent Address",
            columnName: "permanentAddress"
        }
    ]
}

export class StudentClassMapping {
    static TableName = "StudentClassMapping";
    static Columns = ["id", "tenantId", "studentId", "classId", "sectionId", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}

export class ClassStudentView {
    static TableName = "ClassStudentView";
    static Columns = ["id", "tenantId", "regNo", "admissionNumber", "firstName", "lastName", "classId", "className", "sectionId", "sectionName", "dateOfBirth", "parentName", "localGuardian", "emergencyContact", "currentAddress", "permanentAddress", "createdBy", "createdOn", "updatedBy", "updatedOn"];
    static PrimaryKey = "id";
}
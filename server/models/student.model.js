export class Student {
    static Columns = ["id", "tenantId", "firstName", "lastName", "classId", "sectionId", "dateOfBirth", "parentName", "localGuardian", "emergencyContact", "currentAddress", "permanentAddress", "createdBy", "createdOn", "updatedBy", "updatedOn"];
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
            headerName: "Class",
            columnName: "classId"
        },
        {
            index: 3,
            headerName: "Section",
            columnName: "sectionId"
        },
        {
            index: 4,
            headerName: "DOB",
            columnName: "dateOfBirth"
        },
        {
            index: 5,
            headerName: "Parent Name",
            columnName: "parentName"
        },
        {
            index: 6,
            headerName: "Local Guardian",
            columnName: "localGuardian"
        },
        {
            index: 7,
            headerName: "Emergency Contact",
            columnName: "emergencyContact"
        },
        {
            index: 8,
            headerName: "Current Address",
            columnName: "currentAddress"
        },
        {
            index: 9,
            headerName: "Permanent Address",
            columnName: "permanentAddress"
        }
    ]
}

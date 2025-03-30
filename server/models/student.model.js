export class Student{
    static Columns = ['id', 'tenantid', 'firstname', 'lastname', 'classid', 'sectionid', 'dateofbirth', 'parentname', 'localguardian', 'emergencycontact', 'currentaddress', 'permanentaddress', 'createdby', 'createdon', 'updatedby', 'updatedon'];
    static PrimaryKey = 'id';
    static ImportMapping = [
        {
            index: 0,
            headerName: "First Name",
            columnName :"firstname"
        },
        {
            index: 1,
            headerName: "Last Name",
            columnName :"lastname"
        },
        {
            index: 2,
            headerName: "Class",
            columnName :"classid"
        },
        {
            index: 3,
            headerName: "Section",
            columnName :"sectionid"
        },
        {
            index: 4,
            headerName: "DOB",
            columnName :"dateofbirth"
        },
        {
            index: 5,
            headerName: "Parent Name",
            columnName :"parentname"
        },
        {
            index: 6,
            headerName: "Local Guardian",
            columnName :"localguardian"
        },
        {
            index: 7,
            headerName: "Emergency Contact",
            columnName :"emergencycontact"
        },
        {
            index: 8,
            headerName: "Current Address",
            columnName :"currentaddress"
        },
        {
            index: 9,
            headerName: "Permanent Address",
            columnName :"permanentaddress"
        }
    ]
}

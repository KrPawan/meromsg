export default class Permissions {
    static allPermissions = [
        {
            group: "STUDENTS",
            name: "STUDENTS.MANAGE",
            description: "Add or update students in the school",
            isChecked: false,
        },
        {
            group: "STUDENTS",
            name: "STUDENTS.MARKATTENDANCE",
            description: "Mark attendance of the students in the school",
            isChecked: false,
        },
        {
            group: "FINANCE",
            name: "FINANCE.COLLECTFEE",
            description: "Collect fee of the students in the school",
            isChecked: false,
        },
        {
            group: "STAFFS",
            name: "STAFFS.MANAGE",
            description: "Add or update staffs in the school",
            isChecked: false,
        },
        {
            group: "CLASSES",
            name: "CLASSES.MANAGE",
            description: "Add or update classes in the school",
            isChecked: false,
        },
        {
            group: "CLASSES",
            name: "CLASSES.MANAGESCHEDULE",
            description: "Manage classes schedule in the school",
            isChecked: false,
        },
        {
            group: "FINANCE",
            name: "FINANCE.MANAGEFEESTRUCTURE",
            description: "Manage classes fee stuctures in the school",
            isChecked: false,
        }
    ];

    // Student
    static MANAGESTUDENTS = 'STUDENTS.MANAGE';
    static MARKATTENDANCE = 'STUDENTS.MARKATTENDANCE';

    // Class
    static MANAGECLASSES = 'CLASSES.MANAGE';
    static MANAGESCHEDULE = 'CLASSES.MANAGESCHEDULE';

    // Finance
    static COLLECTFEES = 'FINANCE.COLLECTFEE';
    static MANAGEFEESTRUCTURE = 'FINANCE.MANAGEFEESTRUCTURE'
}
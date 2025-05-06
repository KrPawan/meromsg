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
            group: "STUDENTS",
            name: "STUDENTS.MANAGEFINANCE",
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
        }
    ]
}
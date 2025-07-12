export class UserType {
    static ADMIN = 0;
    static FACULTY = 1;
    static STUDENT = 2;
    static GUARDIAN = 3;
}

export default class Constants {
    static EmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    static DaysOfWeek = [
        {
            id: 1,
            identifier: "sunday",
            name: "Sunday",
        },
        {
            id: 2,
            identifier: "monday",
            name: "Monday",
        },
        {
            id: 3,
            identifier: "tuesday",
            name: "Tuesday",
        },
        {
            id: 4,
            identifier: "wednesday",
            name: "Wednesday",
        },
        {
            id: 5,
            identifier: "thursday",
            name: "Thursday",
        },
        {
            id: 6,
            identifier: "friday",
            name: "Friday",
        },
        {
            id: 7,
            identifier: "saturday",
            name: "Saturday",
        },
    ];

    static Periods = [
        { id: 1, name: "1st Period" },
        { id: 2, name: "2nd Period" },
        { id: 3, name: "3rd Period" },
        { id: 4, name: "4th Period" },
        { id: 5, name: "5th Period" },
        { id: 6, name: "6th Period" },
        { id: 7, name: "7th Period" },
        { id: 8, name: "8th Period" },
        { id: 9, name: "9th Period" },
        { id: 10, name: "10th Period" },
        { id: 11, name: "11th Period" },
        { id: 12, name: "12th Period" },
        { id: 13, name: "13th Period" },
        { id: 14, name: "14th Period" },
        { id: 15, name: "15th Period" },
    ];

    static ClassOptions = [
        { id: 'KG', name: 'Kindergarden' },
        { id: 'NURSERY', name: 'Nursery' },
        { id: 'LKG', name: 'L.K.G' },
        { id: 'UKG', name: 'U.K.G' },
        { id: 'ONE', name: 'One' },
        { id: 'TWO', name: 'Two' },
        { id: 'THREE', name: 'Three' },
        { id: 'FOUR', name: 'Four' },
        { id: 'FIVE', name: 'Five' },
        { id: 'SIX', name: 'Six' },
        { id: 'SEVEN', name: 'Seven' },
        { id: 'EIGHT', name: 'Eight' },
        { id: 'NINE', name: 'Nine' },
        { id: 'TEN', name: 'Ten' },
        { id: 'ELEVEN', name: 'Eleven' },
        { id: 'TWELVE', name: 'Twelve' },
    ];

    static PayFequency = [
        { id: 'monthly', name: 'Monthly', occurance: 12 },
        { id: 'quaterly', name: 'Quaterly', occurance: 4 },
        { id: 'halfyearly', name: 'Half yearly', occurance: 2 },
        { id: 'yearly', name: 'Yearly', occurance: 1 },
        { id: 'onetime', name: 'One time', occurance: 1 },
    ];

    static MonthsOfYear = [
        { id: 1, name: 'January' },
        { id: 2, name: 'February' },
        { id: 3, name: 'March' },
        { id: 4, name: 'April' },
        { id: 5, name: 'May' },
        { id: 6, name: 'June' },
        { id: 7, name: 'July' },
        { id: 8, name: 'August' },
        { id: 9, name: 'September' },
        { id: 10, name: 'October' },
        { id: 11, name: 'November' },
        { id: 12, name: 'December' },
    ];

    static PaymentMethods = [
        { id: 'cash', name: 'Cash' },
        { id: 'online', name: 'Online' },
    ];

    static SalaryComponentType = [
        { id: 'allowance', name: 'Allowance' },
        { id: 'deduction', name: 'Deduction' },
        { id: 'bonus', name: 'Bonus' },
    ];

    static SalaryCalculationType = [
        { id: 'fixed', name: 'Fixed' },
        { id: 'percentage', name: 'Percentage' },
    ];

    static Currency = [
        { id: 'INR', name: 'INR - Indian Rupee' },
        { id: 'NRP', name: 'NRP - Nepali Rupee' },
        { id: 'USD', name: 'USD - US Dollar' },
    ]
}
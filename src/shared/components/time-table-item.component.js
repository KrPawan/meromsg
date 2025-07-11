import { useRef } from "react";
import { Constants, Permissions } from "../models";
import { useRoleGuard } from "../contexts";

export default function TimeTableItemComponent({ selectedClass, openModal }) {

    const { hasPrivilege } = useRoleGuard();
    const timeTableRef = useRef();

    const printTimeTable = () => {
        const printContents = timeTableRef.current.innerHTML;
        const printWindow = window.open('', '', 'height=600,width=800');

        const title = selectedClass.className + (selectedClass.sectionName ? ` (${selectedClass.sectionName})` : '');

        printWindow.document.write(`
            <html>
                <head>
                    <title>${title} Time Table</title>
                    <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                    <style>
                        /* Optional: page break rules, etc. */
                        @page {
                            size: landscape;
                            margin: 1cm;
                        }
                        @media print {
                            body {
                                -webkit-print-color-adjust: exact;
                                print-color-adjust: exact;
                            }
                        }
                    </style>
                </head>
                <body>
                    ${printContents}
                </body>
            </html>
        `);

        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    };

    return (
        <>
            <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                <div className="relative overflow-x-auto">
                    <div className="flex items-center justify-between pb-4">
                        <p className="text-lg font-semibold">{selectedClass.className} {selectedClass.sectionName && `(${selectedClass.sectionName})`}</p>
                        {selectedClass.isTimeTableConfigured &&
                            <div className="flex items-center">
                                {hasPrivilege(Permissions.MANAGESCHEDULE) &&
                                    <svg onClick={() => { openModal("configureTimeTableModal", selectedClass) }} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer mr-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                                    </svg>
                                }
                                <svg onClick={printTimeTable} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M16.444 18H19a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h2.556M17 11V5a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v6h10ZM7 15h10v4a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-4Z" />
                                </svg>
                            </div>
                        }
                    </div>
                    {selectedClass.isTimeTableConfigured &&
                        <div ref={timeTableRef}>
                            <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">

                                        </th>
                                        {Constants.Periods.filter(p => p.id <= selectedClass.noOfPeriods).map(period => (
                                            <th key={period.id} scope="col" className="px-6 py-3">
                                                {period.name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedClass.timeTables.map(day => (
                                        <tr key={day.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200">
                                            <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                                {day.name}
                                            </th>
                                            {!day.isWeekend && day.periods.map(period => (
                                                <td key={period.id} className="px-6 py-4">
                                                    <div>
                                                        <p>{period.subjectName}</p>
                                                        <span className="text-xs">({period.facultyName})</span>
                                                    </div>
                                                </td>
                                            ))}
                                            {day.isWeekend &&
                                                <td colSpan={selectedClass.noOfPeriods} className="text-center bg-gray-100 dark:bg-gray-900">W e e k e n d</td>
                                            }
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    }
                    {!selectedClass.isTimeTableConfigured &&
                        <div className="text-center flex items-center justify-center h-48">
                            <div>
                                <p className="mb-4 text-3xl font-light text-gray-500 dark:text-gray-400">Time table not configured yet</p>
                                {hasPrivilege(Permissions.MANAGESCHEDULE) &&
                                    <button onClick={() => { openModal("configureTimeTableModal", selectedClass) }} type="button" className="text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                        Configure
                                    </button>
                                }
                            </div>
                        </div>
                    }
                </div>
            </div>
        </>
    )
}


export function TimeTableItemShimmer() {

    const timeTables = Constants.DaysOfWeek.map(d => {
        return {
            ...d,
            periods: Array.from(Array(7)).map((val, index) => { return { id: index } })
        }
    })

    return (
        <>
            <div className="mb-3 bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 animate-pulse">
                <div className="relative overflow-x-auto">
                    <div className="flex items-center justify-between pb-4">
                        <p className="h-4 bg-gray-200 rounded-full dark:bg-gray-700 w-32"></p>
                    </div>
                    <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                        <tbody>
                            {timeTables.map(day => (
                                <tr key={day.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200">
                                    {day.periods.map(period => (
                                        <td key={period.id} className="px-6 py-4">
                                            <div>
                                                <p className="h-3 bg-gray-200 rounded-full dark:bg-gray-700 mb-2"></p>
                                                <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-8"></p>
                                            </div>
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}

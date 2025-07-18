import Link from "next/link";

export default function ReportsIndex() {
    return (
        <div className="max-w-5xl mx-auto p-8">
            <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">Reports</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col justify-between border border-gray-100 dark:border-gray-700">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Students Pending Fees</h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">View and download a report of all students with pending fees. Filter by class and search for specific students.</p>
                    </div>
                    <Link href="/reports/students-pending-fees">
                        <span className="inline-block mt-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:from-indigo-600 hover:to-purple-700 focus:ring-4 focus:ring-indigo-300 transition-all duration-300 cursor-pointer text-center">View Report</span>
                    </Link>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col justify-between border border-gray-100 dark:border-gray-700">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Employee Attendance</h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">View and download a report of employee attendance, including late entry, early exit, and total delay. Filter by date and search for specific employees.</p>
                    </div>
                    <Link href="/reports/employee-attendance">
                        <span className="inline-block mt-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:from-blue-600 hover:to-purple-700 focus:ring-4 focus:ring-blue-300 transition-all duration-300 cursor-pointer text-center">View Report</span>
                    </Link>
                </div>
            </div>
        </div>
    );
} 
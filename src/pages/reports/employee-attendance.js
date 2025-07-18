import { HRMSService, UserService } from "@/services";
import { useEffect, useState } from "react";

export default function EmployeeAttendanceReport() {
    const [users, setUsers] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [search, setSearch] = useState("");
    const [filteredAttendance, setFilteredAttendance] = useState([]);
    const [downloading, setDownloading] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        UserService.getAllUsersAsync().then(setUsers);
    }, []);

    useEffect(() => {
        setIsLoading(true);
        HRMSService.getAttendanceByDateAsync(selectedDate).then(data => {
            setAttendance(data);
            setIsLoading(false);
        });
    }, [selectedDate]);

    useEffect(() => {
        if (!search) {
            setFilteredAttendance(attendance);
        } else {
            const s = search.toLowerCase();
            setFilteredAttendance(attendance.filter(a => {
                const user = users.find(u => u.id === a.userId);
                return user && (`${user.firstName} ${user.lastName}`.toLowerCase().includes(s));
            }));
        }
    }, [search, attendance, users]);

    const getUserName = (userId) => {
        const user = users.find(u => u.id === userId);
        return user ? `${user.firstName} ${user.lastName}` : userId;
    };

    const handleDownload = () => {
        setDownloading(true);
        const rows = [
            ["Employee", "Date", "Status", "Check In", "Check Out", "Total Hours", "Late Entry", "Early Exit", "Total Delay", "Remarks"],
            ...filteredAttendance.map(a => [
                getUserName(a.userId),
                a.date,
                a.status,
                a.checkIn,
                a.checkOut,
                a.totalHours,
                a.lateEntry,
                a.earlyExit,
                a.totalDelay,
                a.remarks || ''
            ])
        ];
        const csvContent = rows.map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "employee-attendance-report.csv";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => setDownloading(false), 1000);
    };

    return (
        <div className="max-w-6xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Employee Attendance Report</h1>
            <div className="flex flex-col md:flex-row md:items-center md:space-x-4 mb-6 space-y-2 md:space-y-0">
                <input
                    type="date"
                    className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block p-3 shadow-md transition-all duration-300 w-64"
                    value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Search by employee name..."
                    className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block p-3 shadow-md transition-all duration-300 w-full md:w-72"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <button
                    onClick={handleDownload}
                    disabled={downloading}
                    className="flex items-center px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:from-blue-600 hover:to-purple-700 focus:ring-4 focus:ring-blue-300 transition-all duration-300 disabled:opacity-50"
                >
                    {downloading ? "Downloading..." : "Download Report"}
                </button>
            </div>
            <div className="overflow-x-auto rounded-xl shadow-md bg-white dark:bg-gray-800">
                <table className="w-full text-sm text-left text-gray-700 dark:text-gray-200">
                    <thead className="text-xs text-blue-700 uppercase bg-gradient-to-r from-blue-100 to-purple-100 dark:from-gray-800 dark:to-gray-900 dark:text-blue-300">
                        <tr>
                            <th className="px-6 py-4">Employee</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Check In</th>
                            <th className="px-6 py-4">Check Out</th>
                            <th className="px-6 py-4">Total Hours</th>
                            <th className="px-6 py-4">Late Entry</th>
                            <th className="px-6 py-4">Early Exit</th>
                            <th className="px-6 py-4">Total Delay</th>
                            <th className="px-6 py-4">Remarks</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={10} className="text-center py-8">Loading...</td></tr>
                        ) : filteredAttendance.length === 0 ? (
                            <tr><td colSpan={10} className="text-center py-8 text-gray-400">No attendance records found.</td></tr>
                        ) : filteredAttendance.map((a, idx) => (
                            <tr key={idx} className="border-b dark:border-gray-700">
                                <td className="px-6 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">{getUserName(a.userId)}</td>
                                <td className="px-6 py-3">{a.date}</td>
                                <td className="px-6 py-3">{a.status}</td>
                                <td className="px-6 py-3">{a.checkIn}</td>
                                <td className="px-6 py-3">{a.checkOut}</td>
                                <td className="px-6 py-3">{a.totalHours}</td>
                                <td className="px-6 py-3">{a.lateEntry}</td>
                                <td className="px-6 py-3">{a.earlyExit}</td>
                                <td className="px-6 py-3">{a.totalDelay}</td>
                                <td className="px-6 py-3">{a.remarks}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
} 
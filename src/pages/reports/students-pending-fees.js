import { useEffect, useState } from "react";
import { ClassService, StudentService } from "@/services";
import { BillingService } from "@/services";
import { NoResultFoundComponent } from "@/shared/components";

export default function StudentsPendingFeesReport() {
    const [allClasses, setAllClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState("");
    const [students, setStudents] = useState([]);
    const [pendingFees, setPendingFees] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        ClassService.getAllClasses().then(setAllClasses);
    }, []);

    useEffect(() => {
        if (selectedClassId) {
            setIsLoading(true);
            StudentService.getAllStudentsAsync(selectedClassId).then(data => {
                setStudents(data);
                setIsLoading(false);
            });
        } else {
            setIsLoading(true);
            // Fetch all students from all classes
            Promise.all(
                allClasses.map(cls => StudentService.getAllStudentsAsync(cls.id))
            ).then(results => {
                setStudents(results.flat());
                setIsLoading(false);
            });
        }
    }, [selectedClassId, allClasses]);

    useEffect(() => {
        if (students.length > 0) {
            const fetchFees = async () => {
                const feesObj = {};
                await Promise.all(students.map(async (student) => {
                    try {
                        const data = await BillingService.getEstimatedBillingAsync(student.id);
                        feesObj[student.id] = data.totalAmount - (data.amountReceived || 0);
                    } catch {
                        feesObj[student.id] = null;
                    }
                }));
                setPendingFees(feesObj);
            };
            fetchFees();
        } else {
            setPendingFees({});
        }
    }, [students]);

    useEffect(() => {
        if (!search) {
            setFilteredStudents(students);
        } else {
            const s = search.toLowerCase();
            setFilteredStudents(students.filter(st => `${st.firstName} ${st.lastName}`.toLowerCase().includes(s) || st.regNo?.toLowerCase().includes(s)));
        }
    }, [search, students]);

    const handleDownload = () => {
        setDownloading(true);
        const rows = [
            ["Student Name", "Class", "Roll No", "Pending Fees"],
            ...filteredStudents.map(st => [
                `${st.firstName} ${st.lastName}`,
                st.className || "",
                st.regNo || "",
                pendingFees[st.id] !== undefined && pendingFees[st.id] !== null ? pendingFees[st.id] : "N/A"
            ])
        ];
        const csvContent = rows.map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "students-pending-fees-report.csv";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => setDownloading(false), 1000);
    };

    return (
        <div className="max-w-6xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Students Pending Fees Report</h1>
            <div className="flex flex-col md:flex-row md:items-center md:space-x-4 mb-6 space-y-2 md:space-y-0">
                <select
                    className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block p-3 shadow-md transition-all duration-300 w-64"
                    value={selectedClassId}
                    onChange={e => setSelectedClassId(e.target.value)}
                >
                    <option value="">All Classes</option>
                    {allClasses.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                </select>
                <input
                    type="text"
                    placeholder="Search by name or roll no..."
                    className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block p-3 shadow-md transition-all duration-300 w-full md:w-72"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <button
                    onClick={handleDownload}
                    disabled={downloading}
                    className="flex items-center px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:from-indigo-600 hover:to-purple-700 focus:ring-4 focus:ring-indigo-300 transition-all duration-300 disabled:opacity-50"
                >
                    {downloading ? "Downloading..." : "Download"}
                </button>
            </div>
            <div className="overflow-x-auto rounded-xl shadow-md bg-white dark:bg-gray-800">
                <table className="w-full text-sm text-left text-gray-700 dark:text-gray-200">
                    <thead className="text-xs text-indigo-700 uppercase bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-gray-800 dark:to-gray-900 dark:text-indigo-300">
                        <tr>
                            <th className="px-6 py-4">Student name</th>
                            <th className="px-6 py-4">Class</th>
                            <th className="px-6 py-4">Roll no</th>
                            <th className="px-6 py-4">Pending Fees</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr><td colSpan={4} className="text-center py-8">Loading...</td></tr>
                        ) : filteredStudents.length === 0 ? (
                            <tr><td colSpan={4}><NoResultFoundComponent /></td></tr>
                        ) : filteredStudents.map(st => (
                            <tr key={st.id} className="border-b dark:border-gray-700">
                                <td className="px-6 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">{`${st.firstName} ${st.lastName}`}</td>
                                <td className="px-6 py-3">{st.className || ""}</td>
                                <td className="px-6 py-3">{st.regNo || ""}</td>
                                <td className="px-6 py-3">{pendingFees[st.id] !== undefined && pendingFees[st.id] !== null ? `₹${pendingFees[st.id]}` : "N/A"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
} 
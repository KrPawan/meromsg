import { AttendanceService, ClassService, StudentService, TimeTableService } from "@/services";
import { useLoader, useToaster } from "@/shared/contexts";
import { Constants } from "@/shared/models";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { NoResultFoundComponent } from "../../shared/components";

export default function AttendanceComponent() {

    const modalRef = useRef();
    const router = useRouter();
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();
    const { classId, sectionId } = router.query;

    const [allStudents, setAllStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [classDetails, setClassDetails] = useState({ subjects: [] });
    const [classTimeTable, setClassTimeTable] = useState({});
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [attendanceDetails, setAttendanceDetails] = useState({ periodId: "", subjectId: "" });

    const fetchClassDetails = () => {
        Promise.all([ClassService.getClass(classId), TimeTableService.getTodayTimeTablesAsync(classId, sectionId)])
            .then(([classData, timeTableData]) => {
                setClassDetails(classData);
                if (timeTableData && timeTableData.length > 0) {
                    setClassTimeTable(timeTableData.map(tt => {
                        return {
                            ...Constants.Periods.find(period => period.id == tt.periodId),
                            subjectId: tt.subjectId,
                        }
                    }));
                }
                else {
                    setClassTimeTable(Constants.Periods.filter(period => period.id <= classData.noOfPeriods));
                }
            });
    }

    useEffect(() => {
        if (classId) {
            fetchClassDetails();
            fetchAllStudents();
        }
    }, [classId]);

    const selectPeriod = (periodId) => {
        if (periodId) {
            const timeTable = classTimeTable.find(tt => tt.id == periodId);
            if (timeTable.subjectId) {
                setAttendanceDetails((prev) => ({ ...prev, periodId: periodId, subjectId: timeTable.subjectId }));
            } else {
                setAttendanceDetails((prev) => ({ ...prev, periodId: periodId }));
            }
        } else {
            setAttendanceDetails({ periodId: "", subjectId: "" });
        }
    }

    const fetchAllStudents = async () => {
        setIsDataLoading(true);
        resetStudentsData();
        StudentService.getAllStudentsAsync(classId, sectionId).then(data => {
            data.forEach(d => {
                d.status = "A";
            })
            setAllStudents(data);
            setFilteredStudents(data);
            setIsDataLoading(false);
        }).catch(error => { });
    }

    const filterStudents = (searchKey) => {
        if (!searchKey) {
            setFilteredStudents(allStudents);
        } else {
            searchKey = searchKey.toLowerCase();
            const data = allStudents.filter(s => s.firstName.toLowerCase().includes(searchKey) || s.lastName.toLowerCase().includes(searchKey));
            setFilteredStudents(data);
        }
    }

    const resetStudentsData = () => {
        setAllStudents([]);
        setFilteredStudents([]);
    }

    const markAttendance = (e) => {
        const { id, checked } = e.target;
        const index = allStudents.findIndex(stu => stu.id == id);
        allStudents[index].status = checked ? "P" : "A";
        setAllStudents(allStudents);
    }

    const saveAttendanceLogs = () => {
        if (!attendanceDetails.periodId) {
            showToaster("warning", "Please select period to mark attendance");
            return;
        }

        if (classDetails.subjects.length > 0 && !attendanceDetails.subjectId) {
            showToaster("warning", "Please select subject to mark attendance");
            return;
        }

        const attendanceLogs = allStudents.map(student => {
            return {
                studentId: student.id,
                classId: classId,
                sectionId: sectionId,
                periodId: attendanceDetails.periodId,
                subjectId: attendanceDetails.subjectId,
                status: student.status
            };
        })

        showLoader();
        AttendanceService.saveAttendanceLogs(attendanceLogs).then(data => {
            hideLoader();
            showToaster("success", "Attendance saved successfully...");
            selectPeriod("");
            resetStudentsData();
        }).catch(error => { });
    }

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    {/* <!-- Start coding here --> */}
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden">
                        <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4 p-4">
                            {classTimeTable.length > 0 &&
                                <select id="periodId" name="periodId" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 w-36"
                                    onChange={(e) => selectPeriod(e.target.value)} value={attendanceDetails.periodId}>
                                    <option value="" disabled>Select period</option>
                                    {classTimeTable.map(sub => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
                                </select>
                            }
                            {classDetails.subjects.length > 0 &&
                                <select id="classId" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 w-36"
                                    onChange={(e) => setAttendanceDetails((prev) => ({ ...prev, subjectId: e.target.value }))} value={attendanceDetails.subjectId}>
                                    <option value="" disabled>Select subject</option>
                                    {classDetails.subjects.map(sub => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
                                </select>
                            }
                        </div>

                        {allStudents.length > 0 &&
                            <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 p-4">
                                <div className="w-full md:w-1/2">
                                    <form className="flex items-center">
                                        <label htmlFor="simple-search" className="sr-only">Search</label>
                                        <div className="relative w-full">
                                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                                <svg aria-hidden="true" className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input type="text" id="simple-search" placeholder="Search"
                                                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                onChange={(e) => { filterStudents(e.target.value) }} />
                                        </div>
                                    </form>
                                </div>
                                {(attendanceDetails.periodId && (classDetails.subjects.length == 0 || (classDetails.subjects.length > 0 && attendanceDetails.subjectId)) && filteredStudents.length > 0) > 0 &&
                                    <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 items-stretch md:items-center justify-end md:space-x-3 flex-shrink-0">
                                        <button type="button" onClick={saveAttendanceLogs}
                                            className="flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                            Save Attendance
                                        </button>
                                    </div>
                                }
                            </div>
                        }

                        <div className="overflow-x-auto p-4">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-4 py-3">Attendance</th>
                                        <th scope="col" className="px-4 py-3">Roll no</th>
                                        <th scope="col" className="px-4 py-3">Student name</th>
                                        <th scope="col" className="px-4 py-3">Emergency contact</th>
                                    </tr>
                                </thead>
                                <tbody className={isDataLoading ? "animate-pulse" : ""}>
                                    {!isDataLoading && (attendanceDetails.periodId && (classDetails.subjects.length == 0 || (classDetails.subjects.length > 0 && attendanceDetails.subjectId)) && filteredStudents.length > 0) && filteredStudents.map(student => <StudentRowItem key={student.id} student={student} markAttendance={markAttendance} />)}
                                    {isDataLoading && Array.from(Array(20).keys()).map(key => <StudentRowItemShimmer key={key} />)}
                                </tbody>
                            </table>
                            {(attendanceDetails.periodId && (classDetails.subjects.length == 0 || (classDetails.subjects.length > 0 && attendanceDetails.subjectId)) && filteredStudents.length > 0) &&
                                <div className="mt-5 w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 items-stretch md:items-center justify-end md:space-x-3 flex-shrink-0">
                                    <button type="button" onClick={saveAttendanceLogs}
                                        className="flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                        Save Attendance
                                    </button>
                                </div>
                            }
                            {!attendanceDetails.periodId && <CustomMessage message="Select period to view students" showIcon="true" />}
                            {(attendanceDetails.periodId && classDetails.subjects.length > 0 && !attendanceDetails.subjectId) && <CustomMessage message="Select subject to view students" showIcon="true" />}
                            {!isDataLoading && (attendanceDetails.periodId && (classDetails.subjects.length == 0 || (classDetails.subjects.length > 0 && attendanceDetails.subjectId)) && filteredStudents.length == 0) && <NoResultFoundComponent />}
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

function StudentRowItem({ student, markAttendance }) {
    return (
        <>
            <tr className="border-b dark:border-gray-700">
                <td className="px-4 py-3">
                    <label className="inline-flex items-center mb-5 cursor-pointer">
                        <span className="me-3 text-sm font-medium text-gray-900 dark:text-gray-300">A</span>
                        <input type="checkbox" id={student.id} className="sr-only peer" onChange={markAttendance} />
                        <div className="relative w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600 dark:peer-checked:bg-blue-600"></div>
                        <span className="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">P</span>
                    </label>
                </td>
                <td className="px-4 py-3">{student.regNo}</td>
                <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                    {`${student.firstName} ${student.lastName}`}
                </td>
                <td className="px-4 py-3">{student.emergencyContact} ({student.parentName ?? student.guardianName})</td>
            </tr>
        </>
    );
}

function StudentRowItemShimmer() {
    return (
        <tr className="border-b dark:border-gray-700">
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-44"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-36"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-36"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-44"></div>
            </td>
        </tr>
    );
}

function CustomMessage({ message, showIcon }) {
    return (
        <div className="text-center flex items-center justify-center h-48">
            {showIcon &&
                <svg className="w-11 h-11 text-gray-400 dark:text-white justify-center" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                </svg>
            }
            <p className="ml-3 text-3xl font-light text-gray-500 dark:text-gray-400">{message}</p>
        </div>
    );
}

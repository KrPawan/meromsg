import { HRMSService, UserService } from '@/services';
import { SmartDatePickerComponent } from '@/shared/components';
import { useLoader, useToaster } from '@/shared/contexts';
import { useEffect, useState } from 'react';

export default function EmployeeAttendanceComponent() {
    const [employees, setEmployees] = useState([]);
    const [attendanceData, setAttendanceData] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    useEffect(() => {
        loadEmployees();
    }, []);

    useEffect(() => {
        if (employees.length > 0) {
            loadAttendanceData();
        }
    }, [selectedDate, employees]);

    const loadEmployees = () => {
        UserService.getAllUsersAsync().then(response => {
            setEmployees(response);
        }).catch(error => {
            showToaster('error', 'Failed to load employees');
        });
    };

    const loadAttendanceData = () => {
        HRMSService.getAttendanceByDateAsync(selectedDate).then(response => {
            setAttendanceData(response);
        }).catch(error => {
            showToaster('error', 'Failed to load attendance data');
        }).finally(() => {
            setIsLoading(false);
        });
    };

    const handleAttendanceChange = (employeeId, field, value) => {
        setAttendanceData(prev => {
            const existingIndex = prev.findIndex(item => item.userId === employeeId);
            if (existingIndex >= 0) {
                const updated = [...prev];
                updated[existingIndex] = { ...updated[existingIndex], [field]: value };
                return updated;
            } else {
                return [...prev, {
                    userId: employeeId,
                    date: selectedDate,
                    [field]: value,
                    status: 'present'
                }];
            }
        });
    };

    const handleSaveAttendance = () => {
        if (attendanceData.length === 0) {
            showToaster('warning', 'No attendance data to save');
            return;
        }

        setIsSaving(true);
        HRMSService.saveEmployeeAttendanceAsync(attendanceData).then(response => {
            showToaster('success', 'Attendance saved successfully');
            loadAttendanceData();
        }).catch(error => {
            showToaster('error', 'Failed to save attendance');
        }).finally(() => {
            setIsSaving(false);
        });
    };

    const getAttendanceStatus = (employeeId) => {
        const attendance = attendanceData.find(item => item.userId === employeeId);
        return attendance?.status || 'present';
    };

    const getCheckInTime = (employeeId) => {
        const attendance = attendanceData.find(item => item.userId === employeeId);
        return attendance?.checkIn || '';
    };

    const getCheckOutTime = (employeeId) => {
        const attendance = attendanceData.find(item => item.userId === employeeId);
        return attendance?.checkOut || '';
    };

    const getTotalHours = (employeeId) => {
        const attendance = attendanceData.find(item => item.userId === employeeId);
        return attendance?.totalHours || 0;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'present': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'absent': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            case 'late': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'half-day': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <section className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 py-8 antialiased md:py-12">
            <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                        Employee Attendance
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                        Mark and manage employee attendance
                    </p>
                </div>

                {/* Date Selection and Save Button */}
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-6 shadow-lg dark:border-gray-700 dark:bg-gray-800/80 mb-8">
                    <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 md:space-x-4">
                        <div className="flex items-center space-x-4">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Date:
                            </label>
                            <SmartDatePickerComponent
                                id="attendance-date"
                                name="attendance-date"
                                value={selectedDate}
                                onChange={e => setSelectedDate(e.target.value)}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="Select date"
                            />
                        </div>
                        <button
                            onClick={handleSaveAttendance}
                            disabled={isSaving}
                            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSaving ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Saving...
                                </>
                            ) : (
                                'Save Attendance'
                            )}
                        </button>
                    </div>
                </div>

                {/* Attendance Table */}
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-lg dark:border-gray-700 dark:bg-gray-800/80">
                    <div className="p-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                            Attendance for {new Date(selectedDate).toLocaleDateString()}
                        </h2>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th className="px-6 py-3">Employee</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Check In</th>
                                        <th className="px-6 py-3">Check Out</th>
                                        <th className="px-6 py-3">Total Hours</th>
                                        <th className="px-6 py-3">Late Entry (min)</th>
                                        <th className="px-6 py-3">Early Exit (min)</th>
                                        <th className="px-6 py-3">Total Delay (min)</th>
                                        <th className="px-6 py-3">Remarks</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {employees.map((employee) => {
                                        const attendance = attendanceData.find(item => item.userId === employee.id) || {};
                                        return (
                                            <tr key={employee.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                                    {employee.firstName} {employee.lastName}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select
                                                        value={getAttendanceStatus(employee.id)}
                                                        onChange={(e) => handleAttendanceChange(employee.id, 'status', e.target.value)}
                                                        className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                                                    >
                                                        <option value="present">Present</option>
                                                        <option value="absent">Absent</option>
                                                        <option value="late">Late</option>
                                                        <option value="half-day">Half Day</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div class="relative">
                                                        <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                                                            <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                                                <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z" clipRule="evenodd" />
                                                            </svg>
                                                        </div>
                                                        <input type="time" name="startTime" value={getCheckInTime(employee.id)} onChange={(e) => handleAttendanceChange(employee.id, 'checkIn', e.target.value)} className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full px-3 py-1 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div class="relative">
                                                        <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                                                            <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                                                <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z" clipRule="evenodd" />
                                                            </svg>
                                                        </div>
                                                        <input type="time" name="startTime" value={getCheckOutTime(employee.id)} onChange={(e) => handleAttendanceChange(employee.id, 'checkOut', e.target.value)} className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full px-3 py-1 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">{attendance.totalHours !== undefined ? attendance.totalHours : ''}</td>
                                                <td className="px-6 py-4">{attendance.lateEntry !== undefined ? attendance.lateEntry : ''}</td>
                                                <td className="px-6 py-4">{attendance.earlyExit !== undefined ? attendance.earlyExit : ''}</td>
                                                <td className="px-6 py-4">{attendance.totalDelay !== undefined ? attendance.totalDelay : ''}</td>
                                                <td className="px-6 py-4">
                                                    <input
                                                        type="text"
                                                        placeholder="Remarks"
                                                        value={attendance.remarks || ''}
                                                        onChange={(e) => handleAttendanceChange(employee.id, 'remarks', e.target.value)}
                                                        className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
} 
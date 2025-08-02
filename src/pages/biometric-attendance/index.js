import { BiometricAttendanceService, StudentService, ClassService } from "@/services";
import { useLoader, useToaster } from "@/shared/contexts";
import { useEffect, useState } from "react";

export default function BiometricAttendancePage() {
    const [activeTab, setActiveTab] = useState('devices');
    const [devices, setDevices] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [config, setConfig] = useState(null);
    const [loading, setLoading] = useState(false);
    
    // Report states
    const [reportData, setReportData] = useState(null);
    const [reportType, setReportType] = useState('');
    const [reportParams, setReportParams] = useState({
        date: new Date().toISOString().split('T')[0],
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        studentId: '',
        classId: ''
    });
    
    // Form states
    const [deviceForm, setDeviceForm] = useState({
        deviceId: '',
        deviceName: '',
        location: '',
        deviceType: 'ZKTeco'
    });
    const [registrationForm, setRegistrationForm] = useState({
        studentId: '',
        biometricId: '',
        deviceId: ''
    });
    const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
    const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
    const [editingDevice, setEditingDevice] = useState(null);
    const [editingRegistration, setEditingRegistration] = useState(null);

    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    const biometricAttendanceService = BiometricAttendanceService;
    const studentService = StudentService;
    const classService = ClassService;

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        setLoading(true);
        try {
            switch (activeTab) {
                case 'devices':
                    const devicesData = await biometricAttendanceService.getAllDevicesAsync();
                    setDevices(devicesData);
                    break;
                case 'registrations':
                    // Load students, classes, registrations, and devices
                    try {
                        const studentsData = await studentService.getAllStudentsAsync();
                        const classesData = await classService.getAllClasses();
                        const registrationsData = await biometricAttendanceService.getAllRegistrationsAsync();
                        const devicesData = await biometricAttendanceService.getAllDevicesAsync();
                        
                        setStudents(studentsData || []);
                        setClasses(classesData || []);
                        setRegistrations(registrationsData || []);
                        setDevices(devicesData || []);
                    } catch (error) {
                        console.error('Error loading data:', error);
                        setStudents([]);
                        setClasses([]);
                        setRegistrations([]);
                        setDevices([]);
                    }
                    break;
                case 'config':
                    const configData = await biometricAttendanceService.getAttendanceConfigAsync();
                    setConfig(configData);
                    break;
                case 'process':
                    // This will be handled by the process button
                    break;
                case 'reports':
                    // Load students and classes for report filters
                    try {
                        const studentsData = await studentService.getAllStudentsAsync();
                        const classesData = await classService.getAllClasses();
                        setStudents(studentsData || []);
                        setClasses(classesData || []);
                    } catch (error) {
                        console.error('Error loading report data:', error);
                        setStudents([]);
                        setClasses([]);
                    }
                    break;
            }
        } catch (error) {
            showToaster("error", "Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    const handleProcessAttendance = async () => {
        showLoader();
        try {
            const result = await biometricAttendanceService.processAttendanceAsync();
            showToaster("success", result.message);
        } catch (error) {
            showToaster("error", "Failed to process attendance");
        } finally {
            hideLoader();
        }
    };

    const handleUpdateConfig = async (updatedConfig) => {
        showLoader();
        try {
            await biometricAttendanceService.updateAttendanceConfigAsync(updatedConfig);
            showToaster("success", "Configuration updated successfully");
            loadData();
        } catch (error) {
            showToaster("error", "Failed to update configuration");
        } finally {
            hideLoader();
        }
    };

    // Report generation functions
    const generateReport = async (type) => {
        showLoader();
        try {
            // Validate parameters
            if (type === 'daily' && !reportParams.date) {
                showToaster("error", "Please select a date for the daily report");
                return;
            }
            if (type === 'student-summary' && (!reportParams.studentId || !reportParams.startDate || !reportParams.endDate)) {
                showToaster("error", "Please select a student and date range for the student report");
                return;
            }
            if (type === 'class-attendance' && (!reportParams.classId || !reportParams.date)) {
                showToaster("error", "Please select a class and date for the class report");
                return;
            }
            if (type === 'class-summary' && (!reportParams.classId || !reportParams.startDate || !reportParams.endDate)) {
                showToaster("error", "Please select a class and date range for the class summary");
                return;
            }

            let data = null;
            
            switch (type) {
                case 'daily':
                    data = await biometricAttendanceService.getDailyAttendanceReportAsync(reportParams.date);
                    break;
                case 'student-summary':
                    data = await biometricAttendanceService.getStudentAttendanceSummaryAsync(
                        reportParams.studentId, 
                        reportParams.startDate, 
                        reportParams.endDate
                    );
                    break;
                case 'class-attendance':
                    data = await biometricAttendanceService.getClassAttendanceByDateAsync(
                        reportParams.classId, 
                        reportParams.date
                    );
                    break;
                case 'class-summary':
                    data = await biometricAttendanceService.getAttendanceSummaryByClassAsync(
                        reportParams.classId, 
                        reportParams.startDate, 
                        reportParams.endDate
                    );
                    break;
                default:
                    showToaster("error", "Invalid report type");
                    return;
            }
            

            setReportData(data);
            setReportType(type);
            
            if (!data || (Array.isArray(data) && data.length === 0)) {
                showToaster("info", "No data found for the selected criteria. Make sure you have processed attendance data.");
            } else {
                showToaster("success", `Report generated successfully with ${Array.isArray(data) ? data.length : 1} record(s)`);
            }
        } catch (error) {
            console.error('Error generating report:', error);
            showToaster("error", `Failed to generate report: ${error.message}`);
        } finally {
            hideLoader();
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    const formatTime = (timeString) => {
        if (!timeString) return '-';
        return timeString;
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'present': return 'text-green-600 bg-green-100';
            case 'absent': return 'text-red-600 bg-red-100';
            case 'late': return 'text-yellow-600 bg-yellow-100';
            case 'half-day': return 'text-orange-600 bg-orange-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    // Device Management Functions
    const handleDeviceSubmit = async (e) => {
        e.preventDefault();
        showLoader();
        try {
            if (editingDevice) {
                await biometricAttendanceService.updateDeviceAsync(editingDevice.deviceId, deviceForm);
                showToaster("success", "Device updated successfully");
            } else {
                await biometricAttendanceService.createDeviceAsync(deviceForm);
                showToaster("success", "Device created successfully");
            }
            setIsDeviceModalOpen(false);
            setDeviceForm({ deviceId: '', deviceName: '', location: '', deviceType: 'ZKTeco' });
            setEditingDevice(null);
            loadData();
        } catch (error) {
            showToaster("error", "Failed to save device");
        } finally {
            hideLoader();
        }
    };

    const handleEditDevice = (device) => {
        setEditingDevice(device);
        setDeviceForm({
            deviceId: device.deviceId,
            deviceName: device.deviceName,
            location: device.location || '',
            deviceType: device.deviceType
        });
        setIsDeviceModalOpen(true);
    };

    const handleDeleteDevice = async (deviceId) => {
        if (!confirm('Are you sure you want to delete this device?')) return;
        
        showLoader();
        try {
            await biometricAttendanceService.deleteDeviceAsync(deviceId);
            showToaster("success", "Device deleted successfully");
            loadData();
        } catch (error) {
            showToaster("error", "Failed to delete device");
        } finally {
            hideLoader();
        }
    };

    // Registration Management Functions
    const handleRegistrationSubmit = async (e) => {
        e.preventDefault();
        showLoader();
        try {
            if (editingRegistration) {
                // Convert string IDs to numbers
                const updateData = {
                    ...registrationForm,
                    studentId: parseInt(registrationForm.studentId),
                    deviceId: registrationForm.deviceId
                };
                
                await biometricAttendanceService.updateStudentBiometricRegistrationAsync(
                    editingRegistration.id, 
                    updateData
                );
                showToaster("success", "Registration updated successfully");
            } else {
                // Convert string IDs to numbers for new registration
                const createData = {
                    ...registrationForm,
                    studentId: parseInt(registrationForm.studentId),
                    deviceId: registrationForm.deviceId
                };
                
                await biometricAttendanceService.registerStudentBiometricAsync(createData);
                showToaster("success", "Student registered successfully");
            }
            setIsRegistrationModalOpen(false);
            setRegistrationForm({ studentId: '', biometricId: '', deviceId: '' });
            setEditingRegistration(null);
            loadData();
        } catch (error) {
            showToaster("error", "Failed to save registration");
        } finally {
            hideLoader();
        }
    };

    const handleEditRegistration = (registration) => {
        setEditingRegistration(registration);
        setRegistrationForm({
            studentId: registration.studentId,
            biometricId: registration.biometricId,
            deviceId: registration.deviceId
        });
        setIsRegistrationModalOpen(true);
    };

    const handleDeleteRegistration = async (id) => {
        if (!confirm('Are you sure you want to delete this registration?')) return;
        
        showLoader();
        try {
            await biometricAttendanceService.deleteStudentBiometricRegistrationAsync(id);
            showToaster("success", "Registration deleted successfully");
            loadData();
        } catch (error) {
            showToaster("error", "Failed to delete registration");
        } finally {
            hideLoader();
        }
    };

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Biometric Attendance Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Manage biometric devices, student registrations, and attendance processing
                </p>
            </div>

            {/* Tab Navigation */}
            <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="-mb-px flex space-x-8">
                    {[
                        { id: 'devices', name: 'Devices', icon: '📱' },
                        { id: 'registrations', name: 'Student Registrations', icon: '👤' },
                        { id: 'process', name: 'Process Attendance', icon: '⚙️' },
                        { id: 'config', name: 'Configuration', icon: '⚙️' },
                        { id: 'reports', name: 'Reports', icon: '📊' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`py-2 px-1 border-b-2 font-medium text-sm ${
                                activeTab === tab.id
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                            }`}
                        >
                            <span className="mr-2">{tab.icon}</span>
                            {tab.name}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            <div className="mt-6">
                {activeTab === 'devices' && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold">Biometric Devices</h2>
                            <button
                                onClick={() => {
                                    setEditingDevice(null);
                                    setDeviceForm({ deviceId: '', deviceName: '', location: '', deviceType: 'ZKTeco' });
                                    setIsDeviceModalOpen(true);
                                }}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                            >
                                Add Device
                            </button>
                        </div>
                        {loading ? (
                            <div className="text-center py-8">Loading devices...</div>
                        ) : devices.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                No devices configured yet.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Device ID
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Name
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Location
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Last Sync
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {devices.map((device) => (
                                            <tr key={device.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                                    {device.deviceId}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {device.deviceName}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {device.location || '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                        device.isActive
                                                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                                    }`}>
                                                        {device.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                    {device.lastSyncTime ? new Date(device.lastSyncTime).toLocaleString() : 'Never'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <button
                                                        onClick={() => handleEditDevice(device)}
                                                        className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-4"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteDevice(device.deviceId)}
                                                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'registrations' && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold">Student Biometric Registrations</h2>
                            <button
                                onClick={() => {
                                    setEditingRegistration(null);
                                    setRegistrationForm({ studentId: '', biometricId: '', deviceId: '' });
                                    setIsRegistrationModalOpen(true);
                                }}
                                className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                            >
                                Register Student
                            </button>
                        </div>
                        {loading ? (
                            <div className="text-center py-8">Loading registrations...</div>
                        ) : registrations.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                No student registrations found.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Student
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Biometric ID
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Device
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Registration Date
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {registrations.map((registration) => {
                                            const student = students.find(s => s.id === registration.studentId);
                                            const device = devices.find(d => d.deviceId === registration.deviceId);
                                            return (
                                                <tr key={registration.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                                        {student ? `${student.firstName} ${student.lastName}` : 'Unknown Student'}
                                                        <br />
                                                        <span className="text-xs text-gray-500">
                                                            {student?.regNo || student?.admissionNumber}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                        {registration.biometricId}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                        {device ? device.deviceName : registration.deviceId}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                                                        {new Date(registration.registrationDate).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                            registration.isActive
                                                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                                        }`}>
                                                            {registration.isActive ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        <button
                                                            onClick={() => handleEditRegistration(registration)}
                                                            className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-4"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteRegistration(registration.id)}
                                                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'process' && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4">Process Attendance</h2>
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4 mb-4">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                <span className="text-blue-800 dark:text-blue-200 font-medium">Process Unprocessed Attendance Logs</span>
                            </div>
                            <p className="text-blue-700 dark:text-blue-300 text-sm mt-2">
                                This will process all unprocessed biometric attendance logs and update student attendance records.
                            </p>
                        </div>
                        <button
                            onClick={handleProcessAttendance}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                        >
                            Process Attendance
                        </button>
                    </div>
                )}

                {activeTab === 'config' && config && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4">Attendance Configuration</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Late Threshold (minutes)
                                </label>
                                <input
                                    type="number"
                                    value={config.lateThresholdMinutes}
                                    onChange={(e) => setConfig({...config, lateThresholdMinutes: parseInt(e.target.value)})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Early Departure Threshold (minutes)
                                </label>
                                <input
                                    type="number"
                                    value={config.earlyDepartureThresholdMinutes}
                                    onChange={(e) => setConfig({...config, earlyDepartureThresholdMinutes: parseInt(e.target.value)})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Check-in Deduplication (minutes)
                                </label>
                                <input
                                    type="number"
                                    value={config.checkInDeduplicationMinutes}
                                    onChange={(e) => setConfig({...config, checkInDeduplicationMinutes: parseInt(e.target.value)})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Check-out Deduplication (minutes)
                                </label>
                                <input
                                    type="number"
                                    value={config.checkOutDeduplicationMinutes}
                                    onChange={(e) => setConfig({...config, checkOutDeduplicationMinutes: parseInt(e.target.value)})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                            </div>
                        </div>
                        <div className="mt-6">
                            <button
                                onClick={() => handleUpdateConfig(config)}
                                className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                            >
                                Save Configuration
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        {/* Enhanced Header */}
                        <div className="mb-8">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                        📊 Attendance Reports Dashboard
                                    </h2>
                                    <p className="text-gray-600 dark:text-gray-400">
                                        Generate comprehensive attendance reports and analytics
                                    </p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <div className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-full text-sm">
                                        📈 Real-time Data
                                    </div>
                                    <div className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                                        🔄 Auto-refresh
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm opacity-90">Total Students</p>
                                        <p className="text-2xl font-bold">{students.length}</p>
                                    </div>
                                    <div className="text-3xl">👥</div>
                                </div>
                            </div>
                            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm opacity-90">Active Devices</p>
                                        <p className="text-2xl font-bold">{devices.filter(d => d.isActive).length}</p>
                                    </div>
                                    <div className="text-3xl">📱</div>
                                </div>
                            </div>
                            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm opacity-90">Registrations</p>
                                        <p className="text-2xl font-bold">{registrations.length}</p>
                                    </div>
                                    <div className="text-3xl">🆔</div>
                                </div>
                            </div>
                            <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm opacity-90">Classes</p>
                                        <p className="text-2xl font-bold">{classes.length}</p>
                                    </div>
                                    <div className="text-3xl">🏫</div>
                                </div>
                            </div>
                        </div>

                        {/* Report Type Selection */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            <div
                                onClick={() => setReportType('daily')}
                                className={`relative cursor-pointer group transition-all duration-300 transform hover:scale-105 ${
                                    reportType === 'daily' 
                                        ? 'ring-4 ring-blue-500 ring-opacity-50 bg-blue-50 dark:bg-blue-900/20' 
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                                } bg-white dark:bg-gray-800 rounded-xl p-6 border-2 border-gray-200 dark:border-gray-600 shadow-lg h-full flex flex-col`}
                            >
                                <div className="text-center flex-1">
                                    <div className="text-4xl mb-4">📅</div>
                                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Daily Report</h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                        Comprehensive daily attendance overview for all students
                                    </p>
                                    <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400 text-left">
                                        <div className="flex items-center">
                                            <span className="mr-2">✅</span>
                                            <span>Check-in/out times</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">✅</span>
                                            <span>Attendance status</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">✅</span>
                                            <span>Late arrivals</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">✅</span>
                                            <span>Early departures</span>
                                        </div>
                                    </div>
                                </div>
                                {reportType === 'daily' && (
                                    <div className="absolute top-2 right-2 w-3 h-3 bg-blue-500 rounded-full"></div>
                                )}
                            </div>
                            
                            <div
                                onClick={() => setReportType('student')}
                                className={`relative cursor-pointer group transition-all duration-300 transform hover:scale-105 ${
                                    reportType === 'student' 
                                        ? 'ring-4 ring-green-500 ring-opacity-50 bg-green-50 dark:bg-green-900/20' 
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                                } bg-white dark:bg-gray-800 rounded-xl p-6 border-2 border-gray-200 dark:border-gray-600 shadow-lg h-full flex flex-col`}
                            >
                                <div className="text-center flex-1">
                                    <div className="text-4xl mb-4">👤</div>
                                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Student Report</h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                        Individual student attendance history and patterns
                                    </p>
                                    <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400 text-left">
                                        <div className="flex items-center">
                                            <span className="mr-2">📊</span>
                                            <span>Attendance trends</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">📈</span>
                                            <span>Performance analytics</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">⏰</span>
                                            <span>Time patterns</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">📅</span>
                                            <span>Date range analysis</span>
                                        </div>
                                    </div>
                                </div>
                                {reportType === 'student' && (
                                    <div className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full"></div>
                                )}
                            </div>
                            
                            <div
                                onClick={() => setReportType('class')}
                                className={`relative cursor-pointer group transition-all duration-300 transform hover:scale-105 ${
                                    reportType === 'class' 
                                        ? 'ring-4 ring-purple-500 ring-opacity-50 bg-purple-50 dark:bg-purple-900/20' 
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                                } bg-white dark:bg-gray-800 rounded-xl p-6 border-2 border-gray-200 dark:border-gray-600 shadow-lg h-full flex flex-col`}
                            >
                                <div className="text-center flex-1">
                                    <div className="text-4xl mb-4">🏫</div>
                                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Class Report</h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                        Class-wide attendance snapshot for specific dates
                                    </p>
                                    <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400 text-left">
                                        <div className="flex items-center">
                                            <span className="mr-2">👥</span>
                                            <span>Class overview</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">📊</span>
                                            <span>Attendance rates</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">⏰</span>
                                            <span>Time analysis</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">📋</span>
                                            <span>Student list</span>
                                        </div>
                                    </div>
                                </div>
                                {reportType === 'class' && (
                                    <div className="absolute top-2 right-2 w-3 h-3 bg-purple-500 rounded-full"></div>
                                )}
                            </div>
                            
                            <div
                                onClick={() => setReportType('summary')}
                                className={`relative cursor-pointer group transition-all duration-300 transform hover:scale-105 ${
                                    reportType === 'summary' 
                                        ? 'ring-4 ring-orange-500 ring-opacity-50 bg-orange-50 dark:bg-orange-900/20' 
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                                } bg-white dark:bg-gray-800 rounded-xl p-6 border-2 border-gray-200 dark:border-gray-600 shadow-lg h-full flex flex-col`}
                            >
                                <div className="text-center flex-1">
                                    <div className="text-4xl mb-4">📈</div>
                                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Class Summary</h4>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                        Statistical summary and attendance analytics
                                    </p>
                                    <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400 text-left">
                                        <div className="flex items-center">
                                            <span className="mr-2">📊</span>
                                            <span>Attendance percentages</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">📈</span>
                                            <span>Performance trends</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">🎯</span>
                                            <span>Comparative analysis</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-2">📋</span>
                                            <span>Detailed statistics</span>
                                        </div>
                                    </div>
                                </div>
                                {reportType === 'summary' && (
                                    <div className="absolute top-2 right-2 w-3 h-3 bg-orange-500 rounded-full"></div>
                                )}
                            </div>
                        </div>

                        {/* Enhanced Report Parameters */}
                        {reportType && (
                            <div className="mb-8 p-6 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl border border-gray-200 dark:border-gray-600">
                                <div className="flex items-center mb-4">
                                    <div className="text-2xl mr-3">
                                        {reportType === 'daily' && '📅'}
                                        {reportType === 'student' && '👤'}
                                        {reportType === 'class' && '🏫'}
                                        {reportType === 'summary' && '📈'}
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            {reportType === 'daily' && 'Configure Daily Report Parameters'}
                                            {reportType === 'student' && 'Configure Student Report Parameters'}
                                            {reportType === 'class' && 'Configure Class Report Parameters'}
                                            {reportType === 'summary' && 'Configure Summary Report Parameters'}
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Select the required parameters to generate your report
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {/* Date for Daily Report */}
                                    {reportType === 'daily' && (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                📅 Select Date
                                            </label>
                                            <input
                                                type="date"
                                                value={reportParams.date}
                                                onChange={(e) => setReportParams({...reportParams, date: e.target.value})}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:border-gray-500 dark:text-white transition-colors"
                                            />
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Choose the date for which you want to view attendance
                                            </p>
                                        </div>
                                    )}

                                    {/* Student Selection */}
                                    {reportType === 'student' && (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                👤 Select Student
                                            </label>
                                            <select
                                                value={reportParams.studentId}
                                                onChange={(e) => setReportParams({...reportParams, studentId: e.target.value})}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-600 dark:border-gray-500 dark:text-white transition-colors"
                                            >
                                                <option value="">Choose a student...</option>
                                                {students.map(student => (
                                                    <option key={student.id} value={student.id}>
                                                        {student.firstName} {student.lastName} ({student.regNo || student.admissionNumber})
                                                    </option>
                                                ))}
                                            </select>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Select the student for detailed attendance analysis
                                            </p>
                                        </div>
                                    )}

                                    {/* Class Selection */}
                                    {(reportType === 'class' || reportType === 'summary') && (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                🏫 Select Class
                                            </label>
                                            <select
                                                value={reportParams.classId}
                                                onChange={(e) => setReportParams({...reportParams, classId: e.target.value})}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-600 dark:border-gray-500 dark:text-white transition-colors"
                                            >
                                                <option value="">Choose a class...</option>
                                                {classes.map(cls => (
                                                    <option key={cls.id} value={cls.id}>
                                                        {cls.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Select the class for attendance analysis
                                            </p>
                                        </div>
                                    )}

                                    {/* Date Range */}
                                    {(reportType === 'student' || reportType === 'summary') && (
                                        <>
                                            <div className="space-y-2">
                                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                    📅 Start Date
                                                </label>
                                                <input
                                                    type="date"
                                                    value={reportParams.startDate}
                                                    onChange={(e) => setReportParams({...reportParams, startDate: e.target.value})}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:border-gray-500 dark:text-white transition-colors"
                                                />
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    Start date for the analysis period
                                                </p>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                    📅 End Date
                                                </label>
                                                <input
                                                    type="date"
                                                    value={reportParams.endDate}
                                                    onChange={(e) => setReportParams({...reportParams, endDate: e.target.value})}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:border-gray-500 dark:text-white transition-colors"
                                                />
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    End date for the analysis period
                                                </p>
                                            </div>
                                        </>
                                    )}

                                    {/* Single Date for Class Report */}
                                    {reportType === 'class' && (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                                                📅 Select Date
                                            </label>
                                            <input
                                                type="date"
                                                value={reportParams.date}
                                                onChange={(e) => setReportParams({...reportParams, date: e.target.value})}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-600 dark:border-gray-500 dark:text-white transition-colors"
                                            />
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Choose the date for class attendance
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Enhanced Generate Report Button */}
                                <div className="mt-6 flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <button
                                            onClick={() => {
                                                if (reportType === 'daily') {
                                                    generateReport('daily');
                                                } else if (reportType === 'student') {
                                                    generateReport('student-summary');
                                                } else if (reportType === 'class') {
                                                    generateReport('class-attendance');
                                                } else if (reportType === 'summary') {
                                                    generateReport('class-summary');
                                                }
                                            }}
                                            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-105 font-semibold shadow-lg"
                                        >
                                            <span className="text-xl">🔍</span>
                                            <span>Generate Report</span>
                                        </button>
                                        <button
                                            onClick={() => setReportType('')}
                                            className="px-4 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                                        >
                                            ↶ Reset Selection
                                        </button>
                                    </div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                        💡 Tip: Make sure attendance data is processed first
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Enhanced Report Results */}
                        {reportData && (
                            <div className="mt-8">
                                <div className="flex justify-between items-center mb-6">
                                    <div className="flex items-center space-x-3">
                                        <div className="text-2xl">
                                            {reportType === 'daily' && '📅'}
                                            {reportType === 'student' && '👤'}
                                            {reportType === 'class' && '🏫'}
                                            {reportType === 'summary' && '📈'}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                                {reportType === 'daily' && 'Daily Attendance Report'}
                                                {reportType === 'student' && 'Student Attendance Report'}
                                                {reportType === 'class' && 'Class Attendance Report'}
                                                {reportType === 'summary' && 'Class Attendance Summary'}
                                            </h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                Generated on {new Date().toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <button
                                            onClick={() => {
                                                // Add export functionality here
                                                showToaster("info", "Export feature coming soon!");
                                            }}
                                            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                        >
                                            <span>📄</span>
                                            <span>Export</span>
                                        </button>
                                        <button
                                            onClick={() => setReportData(null)}
                                            className="flex items-center space-x-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                                        >
                                            <span>❌</span>
                                            <span>Clear</span>
                                        </button>
                                    </div>
                                </div>
                                
                                {Array.isArray(reportData) && reportData.length > 0 ? (
                                    <div className="bg-white dark:bg-gray-700 rounded-xl shadow-lg overflow-hidden">
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full">
                                                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-600 dark:to-gray-700">
                                                    <tr>
                                                        {reportType === 'daily' && (
                                                            <>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">👤 Student</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">🏫 Class</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">📊 Status</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">⏰ Check In</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">⏰ Check Out</th>
                                                            </>
                                                        )}
                                                        {reportType === 'student' && (
                                                            <>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">📅 Date</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">📊 Status</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">⏰ Check In</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">⏰ Check Out</th>
                                                            </>
                                                        )}
                                                        {reportType === 'class' && (
                                                            <>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">👤 Student</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">📊 Status</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">⏰ Check In</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">⏰ Check Out</th>
                                                            </>
                                                        )}
                                                        {reportType === 'summary' && (
                                                            <>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">👤 Student</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">📊 Total Days</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">✅ Present</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">❌ Absent</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">⏰ Late</th>
                                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 dark:text-gray-300 uppercase tracking-wider">📈 Percentage</th>
                                                            </>
                                                        )}
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                                                    {reportData.map((row, index) => (
                                                        <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                                                            {reportType === 'daily' && (
                                                                <>
                                                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-2">
                                                                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 text-sm font-bold">
                                                                                {row.firstName?.charAt(0)}{row.lastName?.charAt(0)}
                                                                            </div>
                                                                            <div>
                                                                                <div className="font-semibold">{row.firstName} {row.lastName}</div>
                                                                                <div className="text-xs text-gray-500 dark:text-gray-400">{row.regNo}</div>
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-2">
                                                                            <span className="text-purple-600 dark:text-purple-400">🏫</span>
                                                                            <span>{row.className} {row.sectionName && `- ${row.sectionName}`}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm">
                                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.status)}`}>
                                                                            {row.status || 'N/A'}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span className="text-green-600 dark:text-green-400">⏰</span>
                                                                            <span>{formatTime(row.firstCheckIn)}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span className="text-red-600 dark:text-red-400">⏰</span>
                                                                            <span>{formatTime(row.lastCheckOut)}</span>
                                                                        </div>
                                                                    </td>
                                                                </>
                                                            )}
                                                            {reportType === 'student' && (
                                                                <>
                                                                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-2">
                                                                            <span className="text-blue-600 dark:text-blue-400">📅</span>
                                                                            <span>{formatDate(row.date)}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm">
                                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.status)}`}>
                                                                            {row.status || 'N/A'}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span className="text-green-600 dark:text-green-400">⏰</span>
                                                                            <span>{formatTime(row.firstCheckIn)}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span className="text-red-600 dark:text-red-400">⏰</span>
                                                                            <span>{formatTime(row.lastCheckOut)}</span>
                                                                        </div>
                                                                    </td>
                                                                </>
                                                            )}
                                                            {reportType === 'class' && (
                                                                <>
                                                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-2">
                                                                            <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center text-purple-600 dark:text-purple-400 text-sm font-bold">
                                                                                {row.firstName?.charAt(0)}{row.lastName?.charAt(0)}
                                                                            </div>
                                                                            <div>
                                                                                <div className="font-semibold">{row.firstName} {row.lastName}</div>
                                                                                <div className="text-xs text-gray-500 dark:text-gray-400">{row.regNo}</div>
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm">
                                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.status)}`}>
                                                                            {row.status || 'N/A'}
                                                                        </span>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span className="text-green-600 dark:text-green-400">⏰</span>
                                                                            <span>{formatTime(row.firstCheckIn)}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span className="text-red-600 dark:text-red-400">⏰</span>
                                                                            <span>{formatTime(row.lastCheckOut)}</span>
                                                                        </div>
                                                                    </td>
                                                                </>
                                                            )}
                                                            {reportType === 'summary' && (
                                                                <>
                                                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-2">
                                                                            <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-orange-600 dark:text-orange-400 text-sm font-bold">
                                                                                {row.firstName?.charAt(0)}{row.lastName?.charAt(0)}
                                                                            </div>
                                                                            <div>
                                                                                <div className="font-semibold">{row.firstName} {row.lastName}</div>
                                                                                <div className="text-xs text-gray-500 dark:text-gray-400">{row.regNo}</div>
                                                                            </div>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span className="text-blue-600 dark:text-blue-400">📊</span>
                                                                            <span>{row.total_days || 0}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-green-600 dark:text-green-400 font-semibold">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span>✅</span>
                                                                            <span>{row.present_days || 0}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-red-600 dark:text-red-400 font-semibold">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span>❌</span>
                                                                            <span>{row.absent_days || 0}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm text-yellow-600 dark:text-yellow-400 font-semibold">
                                                                        <div className="flex items-center space-x-1">
                                                                            <span>⏰</span>
                                                                            <span>{row.late_days || 0}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-4 text-sm">
                                                                        <div className="flex items-center space-x-2">
                                                                            <div className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                                                                                <div 
                                                                                    className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-300"
                                                                                    style={{width: `${row.attendance_percentage || 0}%`}}
                                                                                ></div>
                                                                            </div>
                                                                            <span className="font-semibold text-gray-900 dark:text-white min-w-[3rem]">
                                                                                {row.attendance_percentage || 0}%
                                                                            </span>
                                                                        </div>
                                                                    </td>
                                                                </>
                                                            )}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-16 bg-gray-50 dark:bg-gray-700 rounded-xl">
                                        <div className="text-6xl mb-6">📊</div>
                                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">No Data Found</h3>
                                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                                            No attendance data found for the selected criteria. 
                                            Make sure you have processed attendance data for the selected date/range.
                                        </p>
                                        <div className="flex items-center justify-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                                            <div className="flex items-center space-x-1">
                                                <span>💡</span>
                                                <span>Check date selection</span>
                                            </div>
                                            <div className="flex items-center space-x-1">
                                                <span>🔄</span>
                                                <span>Process attendance data</span>
                                            </div>
                                            <div className="flex items-center space-x-1">
                                                <span>📱</span>
                                                <span>Verify device connectivity</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Enhanced Help Section */}
                        {!reportType && (
                            <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                                <div className="flex items-start space-x-4">
                                    <div className="text-3xl">💡</div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-3">How to Use Reports</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-blue-600 dark:text-blue-400">📅</span>
                                                    <span className="font-medium text-blue-800 dark:text-blue-200">Daily Report:</span>
                                                </div>
                                                <p className="text-sm text-blue-700 dark:text-blue-300 ml-6">
                                                    See all students' attendance for a specific date with detailed check-in/out times
                                                </p>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-green-600 dark:text-green-400">👤</span>
                                                    <span className="font-medium text-green-800 dark:text-green-200">Student Report:</span>
                                                </div>
                                                <p className="text-sm text-green-700 dark:text-green-300 ml-6">
                                                    View attendance history for a specific student over a date range
                                                </p>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-purple-600 dark:text-purple-400">🏫</span>
                                                    <span className="font-medium text-purple-800 dark:text-purple-200">Class Report:</span>
                                                </div>
                                                <p className="text-sm text-purple-700 dark:text-purple-300 ml-6">
                                                    See attendance for all students in a class on a specific date
                                                </p>
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-orange-600 dark:text-orange-400">📈</span>
                                                    <span className="font-medium text-orange-800 dark:text-orange-200">Class Summary:</span>
                                                </div>
                                                <p className="text-sm text-orange-700 dark:text-orange-300 ml-6">
                                                    View attendance statistics and percentages for all students in a class
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-4 p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                            <p className="text-sm text-blue-800 dark:text-blue-200 font-medium">
                                                💡 Pro Tip: Make sure to process attendance data first using the "Process Attendance" tab before generating reports
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Device Modal */}
            {isDeviceModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
                        <div className="mt-3">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                                {editingDevice ? 'Edit Device' : 'Add New Device'}
                            </h3>
                            <form onSubmit={handleDeviceSubmit}>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Device ID
                                    </label>
                                    <input
                                        type="text"
                                        value={deviceForm.deviceId}
                                        onChange={(e) => setDeviceForm({...deviceForm, deviceId: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        required
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Device Name
                                    </label>
                                    <input
                                        type="text"
                                        value={deviceForm.deviceName}
                                        onChange={(e) => setDeviceForm({...deviceForm, deviceName: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        required
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Location
                                    </label>
                                    <input
                                        type="text"
                                        value={deviceForm.location}
                                        onChange={(e) => setDeviceForm({...deviceForm, location: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Device Type
                                    </label>
                                    <select
                                        value={deviceForm.deviceType}
                                        onChange={(e) => setDeviceForm({...deviceForm, deviceType: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    >
                                        <option value="ZKTeco">ZKTeco</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsDeviceModalOpen(false);
                                            setEditingDevice(null);
                                            setDeviceForm({ deviceId: '', deviceName: '', location: '', deviceType: 'ZKTeco' });
                                        }}
                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        {editingDevice ? 'Update' : 'Create'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Registration Modal */}
            {isRegistrationModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white dark:bg-gray-800">
                        <div className="mt-3">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                                {editingRegistration ? 'Edit Registration' : 'Register Student'}
                            </h3>
                            <form onSubmit={handleRegistrationSubmit}>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Student
                                    </label>
                                    <select
                                        value={registrationForm.studentId}
                                        onChange={(e) => setRegistrationForm({...registrationForm, studentId: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        required
                                    >
                                        <option value="">Select Student</option>
                                        {students.map(student => (
                                            <option key={student.id} value={student.id}>
                                                {student.firstName} {student.lastName} ({student.regNo || student.admissionNumber})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Biometric ID
                                    </label>
                                    <input
                                        type="text"
                                        value={registrationForm.biometricId}
                                        onChange={(e) => setRegistrationForm({...registrationForm, biometricId: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        required
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Device
                                    </label>
                                    <select
                                        value={registrationForm.deviceId}
                                        onChange={(e) => setRegistrationForm({...registrationForm, deviceId: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        required
                                    >
                                        <option value="">Select Device</option>
                                        {devices.map(device => (
                                            <option key={device.id} value={device.deviceId}>
                                                {device.deviceName} ({device.deviceId})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsRegistrationModalOpen(false);
                                            setEditingRegistration(null);
                                            setRegistrationForm({ studentId: '', biometricId: '', deviceId: '' });
                                        }}
                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                                    >
                                        {editingRegistration ? 'Update' : 'Register'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
} 
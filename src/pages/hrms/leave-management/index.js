import { HRMSService, UserService } from '@/services';
import { SmartDatePickerComponent } from '@/shared/components';
import { useLoader, useToaster } from '@/shared/contexts';
import { useEffect, useState } from 'react';

export default function LeaveManagementComponent() {
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [leaveApplications, setLeaveApplications] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [selectedTab, setSelectedTab] = useState('applications');
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('');
    const [selectedItem, setSelectedItem] = useState(null);
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    // Form states
    const [leaveTypeForm, setLeaveTypeForm] = useState({
        name: '',
        description: '',
        isPaid: false,
        maxDaysPerYear: 0,
        color: '#3B82F6'
    });

    const [leaveApplicationForm, setLeaveApplicationForm] = useState({
        userId: '',
        leaveTypeId: '',
        startDate: '',
        endDate: '',
        reason: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        Promise.all([
            HRMSService.getAllLeaveTypesAsync(),
            HRMSService.getAllLeaveApplicationsAsync(),
            UserService.getAllUsersAsync()
        ]).then(([typesData, applicationsData, employeesData]) => {
            setLeaveTypes(typesData);
            setLeaveApplications(applicationsData);
            setEmployees(employeesData);
        }).catch(error => {
            showToaster('error', 'Failed to load data');
        }).finally(() => {
            setIsLoading(false);
        });
    };

    const handleSaveLeaveType = () => {
        (selectedItem ? HRMSService.updateLeaveTypeAsync(selectedItem.id, leaveTypeForm)
            : HRMSService.saveLeaveTypeAsync(leaveTypeForm))
            .then(response => {
                showToaster('success', selectedItem ? 'Leave type updated successfully' : 'Leave type created successfully');
                closeModal();
                loadData();
            }).catch(error => {
                showToaster('error', 'Failed to save leave type');
            })
    };

    const handleSaveLeaveApplication = () => {
        const startDate = new Date(leaveApplicationForm.startDate);
        const endDate = new Date(leaveApplicationForm.endDate);
        const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

        HRMSService.saveLeaveApplicationAsync({
            ...leaveApplicationForm,
            totalDays,
            status: 'pending'
        }).then(response => {
            showToaster('success', 'Leave application submitted successfully');
            closeModal();
            loadData();
        }).catch(error => {
            showToaster('error', 'Failed to submit leave application');
        });
    };

    const handleApproveLeave = (id, remarks = '') => {
        HRMSService.approveLeaveApplicationAsync(id, remarks).then(response => {
            showToaster('success', 'Leave application approved');
            loadData();
        }).catch(error => {
            showToaster('error', 'Failed to approve leave application');
        });
    };

    const handleRejectLeave = (id, remarks = '') => {
        HRMSService.rejectLeaveApplicationAsync(id, remarks).then(response => {
            showToaster('success', 'Leave application rejected');
            loadData();
        }).catch(error => {
            showToaster('error', 'Failed to reject leave application');
        });
    };

    const openModal = (type, item = null) => {
        setModalType(type);
        setSelectedItem(item);
        if (type === 'leaveType') {
            if (item) {
                setLeaveTypeForm(item);
            } else {
                setLeaveTypeForm({
                    name: '',
                    description: '',
                    isPaid: false,
                    maxDaysPerYear: 0,
                    color: '#3B82F6'
                });
            }
        } else if (type === 'leaveApplication') {
            setLeaveApplicationForm({
                userId: '',
                leaveTypeId: '',
                startDate: '',
                endDate: '',
                reason: ''
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedItem(null);
        setModalType('');
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    const getEmployeeName = (userId) => {
        const employee = employees.find(emp => emp.id === userId);
        return employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown';
    };

    const getLeaveTypeName = (leaveTypeId) => {
        const leaveType = leaveTypes.find(lt => lt.id === leaveTypeId);
        return leaveType ? leaveType.name : 'Unknown';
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
                        Leave Management
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                        Manage leave types and applications
                    </p>
                </div>

                {/* Tabs */}
                <div className="mb-8">
                    <div className="border-b border-gray-200 dark:border-gray-700">
                        <nav className="-mb-px flex space-x-8">
                            <button
                                onClick={() => setSelectedTab('applications')}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${selectedTab === 'applications'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                            >
                                Leave Applications
                            </button>
                            <button
                                onClick={() => setSelectedTab('types')}
                                className={`py-2 px-1 border-b-2 font-medium text-sm ${selectedTab === 'types'
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                            >
                                Leave Types
                            </button>
                        </nav>
                    </div>
                </div>

                {/* Content */}
                {selectedTab === 'types' && (
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800/80">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Leave Types
                            </h2>
                            <button
                                onClick={() => openModal('leaveType')}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Add Leave Type
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {leaveTypes.map((leaveType) => (
                                <div key={leaveType.id} className="bg-white dark:bg-gray-700 rounded-lg p-6 shadow-md border border-gray-200 dark:border-gray-600">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center space-x-3">
                                            <div
                                                className="w-4 h-4 rounded-full"
                                                style={{ backgroundColor: leaveType.color }}
                                            ></div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                                {leaveType.name}
                                            </h3>
                                        </div>
                                        <button
                                            onClick={() => openModal('leaveType', leaveType)}
                                            className="text-blue-600 hover:text-blue-800"
                                        >
                                            Edit
                                        </button>
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                                        {leaveType.description}
                                    </p>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-500 dark:text-gray-400">Max Days/Year:</span>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{leaveType.maxDaysPerYear}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-500 dark:text-gray-400">Paid Leave:</span>
                                            <span className={`text-sm font-medium ${leaveType.isPaid ? 'text-green-600' : 'text-red-600'}`}>
                                                {leaveType.isPaid ? 'Yes' : 'No'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {selectedTab === 'applications' && (
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800/80">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Leave Applications
                            </h2>
                            <button
                                onClick={() => openModal('leaveApplication')}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Apply Leave
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th className="px-6 py-3">Employee</th>
                                        <th className="px-6 py-3">Leave Type</th>
                                        <th className="px-6 py-3">Start Date</th>
                                        <th className="px-6 py-3">End Date</th>
                                        <th className="px-6 py-3">Total Days</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaveApplications.map((application) => (
                                        <tr key={application.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                                {getEmployeeName(application.userId)}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getLeaveTypeName(application.leaveTypeId)}
                                            </td>
                                            <td className="px-6 py-4">
                                                {new Date(application.startDate).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                {new Date(application.endDate).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                {application.totalDays}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(application.status)}`}>
                                                    {application.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {application.status === 'pending' && (
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => handleApproveLeave(application.id)}
                                                            className="text-green-600 hover:text-green-800"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleRejectLeave(application.id)}
                                                            className="text-red-600 hover:text-red-800"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Modal */}
                {isModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-md w-full mx-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                {modalType === 'leaveType' ? (selectedItem ? 'Edit Leave Type' : 'Add Leave Type') : 'Apply Leave'}
                            </h3>

                            {modalType === 'leaveType' && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Name
                                        </label>
                                        <input
                                            type="text"
                                            value={leaveTypeForm.name}
                                            onChange={(e) => setLeaveTypeForm(prev => ({ ...prev, name: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Description
                                        </label>
                                        <textarea
                                            value={leaveTypeForm.description}
                                            onChange={(e) => setLeaveTypeForm(prev => ({ ...prev, description: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                            rows="3"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Max Days per Year
                                        </label>
                                        <input
                                            type="number"
                                            value={leaveTypeForm.maxDaysPerYear}
                                            onChange={(e) => setLeaveTypeForm(prev => ({ ...prev, maxDaysPerYear: parseInt(e.target.value) }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        />
                                    </div>
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={leaveTypeForm.isPaid}
                                            onChange={(e) => setLeaveTypeForm(prev => ({ ...prev, isPaid: e.target.checked }))}
                                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                        />
                                        <label className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                            Paid Leave
                                        </label>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Color
                                        </label>
                                        <input
                                            type="color"
                                            value={leaveTypeForm.color}
                                            onChange={(e) => setLeaveTypeForm(prev => ({ ...prev, color: e.target.value }))}
                                            className="w-full h-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                            )}

                            {modalType === 'leaveApplication' && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Employee
                                        </label>
                                        <select
                                            value={leaveApplicationForm.userId}
                                            onChange={(e) => setLeaveApplicationForm(prev => ({ ...prev, userId: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        >
                                            <option value="">Select Employee</option>
                                            {employees.map((employee) => (
                                                <option key={employee.id} value={employee.id}>
                                                    {employee.firstName} {employee.lastName}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Leave Type
                                        </label>
                                        <select
                                            value={leaveApplicationForm.leaveTypeId}
                                            onChange={(e) => setLeaveApplicationForm(prev => ({ ...prev, leaveTypeId: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        >
                                            <option value="">Select Leave Type</option>
                                            {leaveTypes.map((leaveType) => (
                                                <option key={leaveType.id} value={leaveType.id}>
                                                    {leaveType.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Start Date
                                            </label>
                                            <SmartDatePickerComponent
                                                id="leave-start-date"
                                                name="leave-start-date"
                                                value={leaveApplicationForm.startDate}
                                                onChange={e => setLeaveApplicationForm(prev => ({ ...prev, startDate: e.target.value }))}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                placeholder="Select date"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                End Date
                                            </label>
                                            <SmartDatePickerComponent
                                                id="leave-end-date"
                                                name="leave-end-date"
                                                value={leaveApplicationForm.endDate}
                                                onChange={e => setLeaveApplicationForm(prev => ({ ...prev, endDate: e.target.value }))}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                placeholder="Select date"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Reason
                                        </label>
                                        <textarea
                                            value={leaveApplicationForm.reason}
                                            onChange={(e) => setLeaveApplicationForm(prev => ({ ...prev, reason: e.target.value }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                            rows="3"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end space-x-4 mt-6">
                                <button
                                    onClick={closeModal}
                                    className="px-4 py-2 text-gray-600 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors dark:text-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={modalType === 'leaveType' ? handleSaveLeaveType : handleSaveLeaveApplication}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    {modalType === 'leaveType' ? (selectedItem ? 'Update' : 'Create') : 'Submit'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
} 
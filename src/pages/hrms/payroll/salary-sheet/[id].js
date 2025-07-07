import { PayrollService, UserService } from '@/services';
import { useToaster } from '@/shared/contexts';
import { Constants } from '@/shared/models';
import { Modal } from 'flowbite';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';

export default function SalarySheetDetailPage() {
    const router = useRouter();
    const { id } = router.query;
    const { showToaster } = useToaster();
    const modalRef = useRef();
    const [salarySheet, setSalarySheet] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (id) {
            loadSalarySheet();
            loadEmployees();
        }
    }, [id]);

    const loadSalarySheet = () => {
        PayrollService.getSalarySheet(id).then(response => {
            setSalarySheet(response);
        }).catch(error => {
            showToaster('error', 'Error loading salary sheet');
        })
    };

    const loadEmployees = () => {
        UserService.getAllUsersAsync().then(response => {
            setEmployees(response);
        }).catch(error => console.error(error));
    };

    const openModal = (id) => {
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            onHide: () => {
                modalRef.current = null;
            },
            onShow: () => {
            },
            onToggle: () => {
                console.log('modal has been toggled');
            }
        }

        if (!modalRef.current) {
            modalRef.current = new Modal(modalElement, modalOptions);
        }

        modalRef.current.show();
    }

    const closeModal = () => {
        if (modalRef.current) {
            modalRef.current.hide();
            modalRef.current = null;
        }
    }

    const handleApproveSalarySheet = () => {
        PayrollService.approveSalarySheet(id).then(response => {
            showToaster('Salary sheet approved successfully', 'success');
            loadSalarySheet();
        }).catch(error => {
            showToaster('Error approving salary sheet', 'error');
        })
    };

    const handleProcessPayment = () => {
        setProcessing(true);
        PayrollService.processSalaryPayment(id).then(response => {
            showToaster('Salary payment processed successfully', 'success');
            closeModal();
            loadSalarySheet();
        }).catch(error => {
            showToaster('Error processing payment', 'error');
        }).finally(() => {
            setProcessing(false);
        })
    };

    const handleDeleteSalarySheet = () => {
        if (!confirm('Are you sure you want to delete this salary sheet?')) {
            return;
        }

        PayrollService.deleteSalarySheet(id).then(response => {
            showToaster('Salary sheet deleted successfully', 'success');
            router.push('/hrms/payroll/salary-sheet');
        }).catch(error => {
            showToaster('Error deleting salary sheet', 'error');
        })
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'DRAFT': { color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300', text: 'Draft' },
            'APPROVED': { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300', text: 'Approved' },
            'PAID': { color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300', text: 'Paid' }
        };

        const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300', text: status };
        return <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${config.color}`}>{config.text}</span>;
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount || 0);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    const getEmployeeName = (userId) => {
        const employee = employees.find(emp => emp.id === userId);
        return employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown Employee';
    };

    const parseJsonField = (field) => {
        try {
            return JSON.parse(field || '[]');
        } catch {
            return [];
        }
    };

    const getAttendanceData = (item) => {
        try {
            return JSON.parse(item.attendanceData || '{}');
        } catch {
            return {};
        }
    };

    const getAttendanceBadge = (attendancePercentage) => {
        if (attendancePercentage >= 90) {
            return <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Excellent</span>;
        } else if (attendancePercentage >= 80) {
            return <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">Good</span>;
        } else if (attendancePercentage >= 70) {
            return <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300">Fair</span>;
        } else {
            return <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">Poor</span>;
        }
    };

    if (!salarySheet) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <p className="text-gray-500 dark:text-gray-400">Salary sheet not found</p>
                    <button
                        onClick={() => router.push('/hrms/payroll/salary-sheet')}
                        className="mt-4 text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800"
                    >
                        Back to Salary Sheets
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 pt-5 pb-6">
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => router.push('/hrms/payroll/salary-sheet')}
                                className="text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 text-sm font-medium px-4 py-2 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600"
                            >
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                                </svg>
                                Back
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Salary Sheet - {Constants.MonthsOfYear.find(month => month.id == salarySheet.month).name} {salarySheet.year}
                                </h1>
                                <p className="text-gray-600 dark:text-gray-400">
                                    Employee salary breakdown and payment details
                                </p>
                            </div>
                        </div>
                        <div className="flex space-x-2">
                            {salarySheet.status === 'DRAFT' && (
                                <>
                                    <button
                                        onClick={handleApproveSalarySheet}
                                        className="text-white bg-yellow-600 hover:bg-yellow-700 focus:ring-4 focus:ring-yellow-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-yellow-600 dark:hover:bg-yellow-700 focus:outline-none dark:focus:ring-yellow-800"
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                        Approve
                                    </button>
                                    <button
                                        onClick={handleDeleteSalarySheet}
                                        className="text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-red-600 dark:hover:bg-red-700 focus:outline-none dark:focus:ring-red-800"
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                        Delete
                                    </button>
                                </>
                            )}
                            {salarySheet.status === 'APPROVED' && (
                                <button
                                    onClick={() => openModal("processPaymentModal")}
                                    className="text-white bg-green-600 hover:bg-green-700 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-green-600 dark:hover:bg-green-700 focus:outline-none dark:focus:ring-green-800"
                                >
                                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                    </svg>
                                    Process Payment
                                </button>
                            )}
                            <button className="text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 text-sm font-medium px-4 py-2 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600">
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                </svg>
                                Export
                            </button>
                            <button className="text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 text-sm font-medium px-4 py-2 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600">
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" />
                                </svg>
                                Print
                            </button>
                        </div>
                    </div>

                    {/* Salary Sheet Info */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        Total Amount
                                    </p>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                                        {formatCurrency(salarySheet.totalAmount)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        Status
                                    </p>
                                    <div className="mt-1">
                                        {getStatusBadge(salarySheet.status)}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                    <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        Generated On
                                    </p>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                                        {formatDate(salarySheet.generatedOn)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                                <div className="p-2 bg-orange-100 rounded-lg">
                                    <svg className="w-6 h-6 text-orange-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path fillRule="evenodd" d="M16 19h4a1 1 0 0 0 1-1v-1a3 3 0 0 0-3-3h-2m-2.236-4a3 3 0 1 0 0-4M3 18v-1a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm8-10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        Employees
                                    </p>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                                        {salarySheet.items?.length || 0}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Employee Salary Details */}
                    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="p-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Employee Salary Details
                            </h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                        <tr>
                                            <th scope="col" className="px-6 py-3">Employee</th>
                                            <th scope="col" className="px-6 py-3">Basic Salary</th>
                                            <th scope="col" className="px-6 py-3">Allowances</th>
                                            <th scope="col" className="px-6 py-3">Deductions</th>
                                            <th scope="col" className="px-6 py-3">Bonuses</th>
                                            <th scope="col" className="px-6 py-3">Attendance</th>
                                            <th scope="col" className="px-6 py-3">Total Salary</th>
                                            <th scope="col" className="px-6 py-3">Net Salary</th>
                                            <th scope="col" className="px-6 py-3">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {salarySheet.items?.map((item) => {
                                            const allowances = parseJsonField(item.allowances);
                                            const deductions = parseJsonField(item.deductions);
                                            const bonuses = parseJsonField(item.bonuses);
                                            const attendanceData = getAttendanceData(item);

                                            const totalAllowances = allowances.reduce((sum, allowance) => sum + (allowance.amount || 0), 0);
                                            const totalDeductions = deductions.reduce((sum, deduction) => sum + (deduction.amount || 0), 0);
                                            const totalBonuses = bonuses.reduce((sum, bonus) => sum + (bonus.amount || 0), 0);

                                            return (
                                                <tr key={item.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                                        {getEmployeeName(item.userId)}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {formatCurrency(item.basicSalary)}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {formatCurrency(totalAllowances)}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {formatCurrency(totalDeductions)}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {formatCurrency(totalBonuses)}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="space-y-1">
                                                            <div className="flex items-center space-x-2">
                                                                <span className="text-xs text-gray-500">Present:</span>
                                                                <span className="text-xs font-medium text-green-600">{attendanceData.presentDays || 0}</span>
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <span className="text-xs text-gray-500">Absent:</span>
                                                                <span className="text-xs font-medium text-red-600">{attendanceData.absentDays || 0}</span>
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <span className="text-xs text-gray-500">Late:</span>
                                                                <span className="text-xs font-medium text-yellow-600">{attendanceData.lateDays || 0}</span>
                                                            </div>
                                                            <div className="mt-1">
                                                                {getAttendanceBadge(attendanceData.attendancePercentage || 0)}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {formatCurrency(item.totalSalary)}
                                                    </td>
                                                    <td className="px-6 py-4 font-bold">
                                                        {formatCurrency(item.netSalary)}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {getStatusBadge(item.status)}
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

            {/* Process Payment Modal */}
            <div id="processPaymentModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
                <div className="relative p-4 w-full max-w-md h-full md:h-auto">
                    <div className="relative bg-white rounded-lg shadow dark:bg-gray-800">
                        <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Process Salary Payment
                            </h3>
                            <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                                <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
                                </svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        <div className="p-4 md:p-5">
                            <p className="text-gray-500 dark:text-gray-400 mb-4">
                                Are you sure you want to process the salary payment for {Constants.MonthsOfYear.find(month => month.id == salarySheet.month).name} {salarySheet.year}?
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                Total Amount: <span className="font-semibold">{formatCurrency(salarySheet.totalAmount)}</span>
                            </p>
                            <div className="flex items-center justify-end space-x-2">
                                <button type="button" className="text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 text-sm font-medium px-5 py-2.5 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600" onClick={closeModal}>
                                    Cancel
                                </button>
                                <button type="button" className="text-white bg-green-600 hover:bg-green-700 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-green-600 dark:hover:bg-green-700 focus:outline-none dark:focus:ring-green-800" onClick={handleProcessPayment} disabled={processing}>
                                    {processing ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Processing...
                                        </>
                                    ) : (
                                        'Process Payment'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
} 
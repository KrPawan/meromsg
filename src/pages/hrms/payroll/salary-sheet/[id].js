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
                                        <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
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

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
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
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        Employees
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {salarySheet.items?.length || 0}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center">
                                <div className="p-2 bg-yellow-100 rounded-lg">
                                    <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        Total Amount
                                    </p>
                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {formatCurrency(salarySheet.totalAmount)}
                                    </p>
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

                                            const totalAllowances = allowances.reduce((sum, a) => sum + (+a.amount || 0), 0);
                                            const totalDeductions = deductions.reduce((sum, d) => sum + (+d.amount || 0), 0);
                                            const totalBonuses = bonuses.reduce((sum, b) => sum + (+b.amount || 0), 0);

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

            {/* Payment Processing Modal */}
            <div id="processPaymentModal" tabIndex="-1" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
                <div className="relative p-4 w-full max-w-md h-full md:h-auto">
                    <div className="relative bg-white rounded-lg shadow dark:bg-gray-700">
                        <div className="flex items-start justify-between p-4 border-b rounded-t dark:border-gray-600">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                Process Salary Payment
                            </h3>
                            <button type="button" onClick={closeModal} className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path>
                                </svg>
                            </button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="p-4 mb-4 text-sm text-yellow-700 bg-yellow-100 rounded-lg dark:bg-yellow-200 dark:text-yellow-800">
                                <span className="font-medium">Warning!</span> This action will mark all salaries as paid and cannot be undone.
                            </div>

                            <div className="text-center">
                                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Total Amount to Pay: {formatCurrency(salarySheet.totalAmount)}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {salarySheet.items?.length || 0} employees will receive their salary
                                </p>
                            </div>

                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <h4 className="font-semibold mb-2">Payment Summary</h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span>Basic Salaries:</span>
                                        <span>{formatCurrency(
                                            salarySheet.items?.reduce((sum, item) => sum + (item.basicSalary || 0), 0) || 0
                                        )}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Total Allowances:</span>
                                        <span>{formatCurrency(
                                            salarySheet.items?.reduce((sum, item) => {
                                                const allowances = parseJsonField(item.allowances);
                                                return sum + allowances.reduce((a, b) => a + (b.amount || 0), 0);
                                            }, 0) || 0
                                        )}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Total Bonuses:</span>
                                        <span>{formatCurrency(
                                            salarySheet.items?.reduce((sum, item) => {
                                                const bonuses = parseJsonField(item.bonuses);
                                                return sum + bonuses.reduce((a, b) => a + (b.amount || 0), 0);
                                            }, 0) || 0
                                        )}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Total Deductions:</span>
                                        <span className="text-red-600">-{formatCurrency(
                                            salarySheet.items?.reduce((sum, item) => {
                                                const deductions = parseJsonField(item.deductions);
                                                return sum + deductions.reduce((a, b) => a + (b.amount || 0), 0);
                                            }, 0) || 0
                                        )}</span>
                                    </div>
                                    <hr />
                                    <div className="flex justify-between font-bold">
                                        <span>Net Total:</span>
                                        <span>{formatCurrency(salarySheet.totalAmount)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center p-6 space-x-2 border-t border-gray-200 rounded-b dark:border-gray-600">
                            <button
                                onClick={handleProcessPayment}
                                disabled={processing}
                                className="text-white bg-green-600 hover:bg-green-700 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800 disabled:opacity-50"
                            >
                                {processing ? 'Processing...' : 'Confirm Payment'}
                            </button>
                            <button
                                onClick={closeModal}
                                className="text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 text-sm font-medium px-5 py-2.5 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
} 
import { useState, useEffect } from "react";
import { ClassService, StudentService, BillingService } from "@/services";
import { useLoader, useToaster } from "@/shared/contexts";
import { EstimateBillReceiptsComponent } from "@/shared/components";
import { useSession } from "next-auth/react";

export default function BulkEstimatePrint() {
    const { data: session } = useSession();
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    const [classes, setClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState("");
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [filteringStudents, setFilteringStudents] = useState(false);
    const [showPrintPreview, setShowPrintPreview] = useState(false);
    const [currentStudentIndex, setCurrentStudentIndex] = useState(0);
    const [currentEstimateData, setCurrentEstimateData] = useState(null);
    const [estimateLoading, setEstimateLoading] = useState(false);

    useEffect(() => {
        loadClasses();
    }, []);

    useEffect(() => {
        if (selectedClassId) {
            loadStudentsByClass(selectedClassId);
        }
    }, [selectedClassId]);

    const loadClasses = async () => {
        try {
            const data = await ClassService.getAllClassesAsync();
            setClasses(data);
        } catch (error) {
            showToaster("error", "Failed to load classes");
        }
    };

    const loadStudentsByClass = async (classId) => {
        setIsLoading(true);
        try {
            const data = await StudentService.getStudentsByClassAsync(classId);
            setStudents(data);
            setSelectedStudents([]);
            // Filter students who should have fee estimates
            await filterStudentsWithFeeEstimates(data);
        } catch (error) {
            showToaster("error", "Failed to load students");
        } finally {
            setIsLoading(false);
        }
    };

    const filterStudentsWithFeeEstimates = async (allStudents) => {
        setFilteringStudents(true);
        try {
            const studentsWithEstimates = [];
            const currentDate = new Date();
            const currentYear = currentDate.getFullYear();
            const currentMonth = currentDate.getMonth() + 1; // getMonth() returns 0-11

            for (const student of allStudents) {
                // Check if student should have billing based on billing start date
                if (student.billingStartDate) {
                    const billingStartDate = new Date(student.billingStartDate);
                    const billingStartYear = billingStartDate.getFullYear();
                    const billingStartMonth = billingStartDate.getMonth() + 1;

                    // Skip students whose billing hasn't started yet
                    if (currentYear < billingStartYear || 
                        (currentYear === billingStartYear && currentMonth < billingStartMonth)) {
                        continue;
                    }
                }

                // Check if student has fee components by trying to get their estimate
                try {
                    const estimate = await BillingService.getEstimatedBillingAsync(student.id);
                    if (estimate && estimate.feeComponents && estimate.feeComponents.length > 0) {
                        // Only include students with actual fee components
                        const hasValidFeeComponents = estimate.feeComponents.some(fc => 
                            fc.amount && parseFloat(fc.amount) > 0
                        );
                        if (hasValidFeeComponents) {
                            studentsWithEstimates.push({
                                ...student,
                                estimatedAmount: estimate.totalAmount || 0,
                                feeComponents: estimate.feeComponents
                            });
                        }
                    }
                } catch (error) {
                    // If there's an error getting the estimate, skip this student
                    console.warn(`Could not get estimate for student ${student.id}:`, error);
                    continue;
                }
            }

            setFilteredStudents(studentsWithEstimates);
        } catch (error) {
            console.error('Error filtering students:', error);
            showToaster("error", "Error filtering students with fee estimates");
        } finally {
            setFilteringStudents(false);
        }
    };

    const handleStudentSelection = (studentId) => {
        setSelectedStudents(prev => {
            if (prev.includes(studentId)) {
                return prev.filter(id => id !== studentId);
            } else {
                return [...prev, studentId];
            }
        });
    };

    const handleSelectAll = () => {
        if (selectedStudents.length === filteredStudents.length) {
            setSelectedStudents([]);
        } else {
            setSelectedStudents(filteredStudents.map(s => s.id));
        }
    };

    const handleBulkPrint = async () => {
        if (selectedStudents.length === 0) {
            showToaster("error", "Please select at least one student");
            return;
        }
        setShowPrintPreview(true);
        setCurrentStudentIndex(0);
        // Load estimate data for the first student
        await loadCurrentStudentEstimate();
    };

    const handleRegenerateEstimates = async () => {
        if (!selectedClassId) {
            showToaster("error", "Please select a class first");
            return;
        }

        if (!confirm('This will regenerate fee estimates for all students in the selected class. This action cannot be undone. Continue?')) {
            return;
        }

        showLoader();
        try {
            const result = await BillingService.regenerateClassFeeEstimatesAsync(selectedClassId);
            showToaster("success", `Successfully regenerated estimates for ${result.successCount} students. ${result.errorCount > 0 ? `${result.errorCount} students had errors.` : ''}`);
            
            // Reload students to reflect new estimates
            await loadStudentsByClass(selectedClassId);
        } catch (error) {
            console.error('Error regenerating estimates:', error);
            showToaster("error", "Failed to regenerate estimates. Please try again.");
        } finally {
            hideLoader();
        }
    };

    const loadCurrentStudentEstimate = async () => {
        const currentStudent = getCurrentStudent();
        if (!currentStudent) return;

        setEstimateLoading(true);
        try {
            const estimate = await getCurrentStudentEstimate();
            setCurrentEstimateData(estimate);
        } catch (error) {
            console.error('Error loading estimate:', error);
            showToaster("error", "Failed to load estimate data");
        } finally {
            setEstimateLoading(false);
        }
    };

    const printCurrentStudent = () => {
        const printWindow = window.open('', '', 'height=600,width=800');
        const currentStudent = filteredStudents.find(s => s.id === selectedStudents[currentStudentIndex]);
        
        if (!currentStudent) return;

        const printContents = document.getElementById('estimate-print-content').innerHTML;
        
        printWindow.document.write(`
            <html>
                <head>
                    <title>Fee Estimate - ${currentStudent.firstName} ${currentStudent.lastName}</title>
                    <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                    <style>
                        @media print {
                            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                            .no-print { display: none !important; }
                        }
                    </style>
                </head>
                <body>
                    <div class="p-4">
                        ${printContents}
                    </div>
                </body>
            </html>
        `);

        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    };

    const nextStudent = async () => {
        if (currentStudentIndex < selectedStudents.length - 1) {
            setCurrentStudentIndex(prev => prev + 1);
            // Load estimate data for the next student
            await loadCurrentStudentEstimate();
        } else {
            setShowPrintPreview(false);
            setCurrentStudentIndex(0);
            setCurrentEstimateData(null);
            showToaster("success", "All estimates printed successfully!");
        }
    };

    const previousStudent = async () => {
        if (currentStudentIndex > 0) {
            setCurrentStudentIndex(prev => prev - 1);
            // Load estimate data for the previous student
            await loadCurrentStudentEstimate();
        }
    };

    const getCurrentStudent = () => {
        return filteredStudents.find(s => s.id === selectedStudents[currentStudentIndex]);
    };

    const getCurrentStudentEstimate = async () => {
        const currentStudent = getCurrentStudent();
        if (!currentStudent) return null;

        try {
            // Fetch the actual estimate data from the billing service
            const estimate = await BillingService.getEstimatedBillingAsync(currentStudent.id);
            
            if (estimate && estimate.feeComponents && estimate.feeComponents.length > 0) {
                return {
                    feeComponents: estimate.feeComponents,
                    subTotal: estimate.totalAmount || 0,
                    totalAmount: estimate.totalAmount || 0,
                    previousBillDues: estimate.previousBillDues || 0,
                    discountAmount: estimate.discountAmount || 0
                };
            } else {
                // Fallback to stored data if estimate fetch fails
                return {
                    feeComponents: currentStudent.feeComponents || [],
                    subTotal: currentStudent.estimatedAmount || 0,
                    totalAmount: currentStudent.estimatedAmount || 0,
                    previousBillDues: 0
                };
            }
        } catch (error) {
            console.error('Error fetching estimate for student:', currentStudent.id, error);
            // Fallback to stored data if estimate fetch fails
            return {
                feeComponents: currentStudent.feeComponents || [],
                subTotal: currentStudent.estimatedAmount || 0,
                totalAmount: currentStudent.estimatedAmount || 0,
                previousBillDues: 0
            };
        }
    };

    const getExcludedStudentsCount = () => {
        return students.length - filteredStudents.length;
    };

    if (!session) return null;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bulk Estimate Print</h1>
                <p className="text-gray-600 dark:text-gray-400">Print fee estimates for multiple students by class</p>
            </div>

            {!showPrintPreview ? (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    {/* Class Selection */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Select Class
                        </label>
                        <select
                            value={selectedClassId}
                            onChange={(e) => setSelectedClassId(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Select a class</option>
                            {classes.map(cls => (
                                <option key={cls.id} value={cls.id}>
                                    {cls.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Students List */}
                    {selectedClassId && (
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-4">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                        Students in {classes.find(c => c.id === selectedClassId)?.name} with Fee Estimates
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        Showing {filteredStudents.length} of {students.length} students
                                        {getExcludedStudentsCount() > 0 && (
                                            <span className="text-amber-600 dark:text-amber-400 ml-2">
                                                ({getExcludedStudentsCount()} excluded - no billing started or no fee components)
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <button
                                    onClick={handleSelectAll}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                >
                                    {selectedStudents.length === filteredStudents.length ? 'Deselect All' : 'Select All'}
                                </button>
                            </div>

                            {isLoading || filteringStudents ? (
                                <div className="text-center py-4">
                                    {isLoading ? 'Loading students...' : 'Filtering students with fee estimates...'}
                                </div>
                            ) : filteredStudents.length === 0 ? (
                                <div className="text-center py-8">
                                    <div className="text-gray-500 dark:text-gray-400 mb-2">
                                        <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-300 font-medium">No students with fee estimates found</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        Students may be excluded if:
                                    </p>
                                    <ul className="text-sm text-gray-500 dark:text-gray-400 mt-2 space-y-1">
                                        <li>• Their billing start date hasn't been reached yet</li>
                                        <li>• They don't have any fee components assigned</li>
                                        <li>• They just joined and billing hasn't started</li>
                                    </ul>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {filteredStudents.map(student => (
                                        <div
                                            key={student.id}
                                            className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                                                selectedStudents.includes(student.id)
                                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                            onClick={() => handleStudentSelection(student.id)}
                                        >
                                            <div className="flex items-center space-x-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedStudents.includes(student.id)}
                                                    onChange={() => {}}
                                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                />
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        {student.firstName} {student.lastName}
                                                    </p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                                        Roll: {student.regNo || 'N/A'}
                                                    </p>
                                                    {student.estimatedAmount > 0 && (
                                                        <p className="text-sm text-green-600 dark:text-green-400 font-medium mt-1">
                                                            ₹{student.estimatedAmount}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Bulk Print Button */}
                    {selectedStudents.length > 0 && (
                        <div className="flex justify-center space-x-4">
                            <button
                                onClick={handleRegenerateEstimates}
                                disabled={filteringStudents}
                                className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium flex items-center space-x-2 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                                </svg>
                                <span>Regenerate Estimates</span>
                            </button>
                            
                            <button
                                onClick={handleBulkPrint}
                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium flex items-center space-x-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                <span>Print {selectedStudents.length} Estimate{selectedStudents.length > 1 ? 's' : ''}</span>
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                            Printing Estimate for Student {currentStudentIndex + 1} of {selectedStudents.length}
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            {getCurrentStudent()?.firstName} {getCurrentStudent()?.lastName} - {classes.find(c => c.id === selectedClassId)?.name}
                        </p>
                    </div>

                    {/* Print Preview */}
                    <div id="estimate-print-content">
                        {estimateLoading ? (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                <p className="text-gray-600 dark:text-gray-400">Loading estimate data...</p>
                            </div>
                        ) : currentEstimateData ? (
                            <EstimateBillReceiptsComponent
                                billDetails={currentEstimateData}
                                feeComponents={currentEstimateData.feeComponents || []}
                                showReceipts={true}
                                isEstimate={true}
                                studentInfo={{
                                    studentName: `${getCurrentStudent()?.firstName} ${getCurrentStudent()?.lastName}`,
                                    className: classes.find(c => c.id === selectedClassId)?.name || 'Class Name',
                                    rollNo: getCurrentStudent()?.regNo || 'Roll Number'
                                }}
                            />
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-gray-600 dark:text-gray-400">No estimate data available</p>
                            </div>
                        )}
                    </div>

                    {/* Navigation Controls */}
                    <div className="flex justify-between items-center mt-6">
                        <button
                            onClick={previousStudent}
                            disabled={currentStudentIndex === 0}
                            className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>

                        <div className="flex space-x-2">
                            <button
                                onClick={printCurrentStudent}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
                            >
                                Print Current
                            </button>
                            <button
                                onClick={nextStudent}
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                            >
                                {currentStudentIndex === selectedStudents.length - 1 ? 'Finish' : 'Next'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

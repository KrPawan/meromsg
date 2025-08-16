import { ClassService, ExaminationService, FeesService, FileUploadService, IdCardConfigService, OrgService, PaymentService, StudentService } from '@/services';
import { AddOrUpdateStudentModal, CustomFeePaymentModal, FeeComponentSelectorModal, StudentFeePaymentModal, StudentFeeComponentManagerModal } from '@/shared/modals';
import { FeePaymentReceiptsComponent } from '@/shared/components';
import { Constants } from '@/shared/models';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';

export default function StudentDetails() {

    const modalRef = useRef();
    const [currentStudent, setCurrentStudent] = useState();
    const router = useRouter();
    const { studentid } = router.query; // Get studentid from URL
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [examMarks, setExamMarks] = useState([]);
    const [activeTab, setActiveTab] = useState('profile');
    const [showPromoteModal, setShowPromoteModal] = useState(false);
    const [promoteTargetClassId, setPromoteTargetClassId] = useState("");
    const [promoteTargetSectionId, setPromoteTargetSectionId] = useState("");
    const [promoteLoading, setPromoteLoading] = useState(false);
    const [editingClassComponent, setEditingClassComponent] = useState(null);
    const [editClassAmount, setEditClassAmount] = useState('');
    const [classFeeLoading, setClassFeeLoading] = useState(false);
    const [allClasses, setAllClasses] = useState([]);
    const [orgDetails, setOrgDetails] = useState(null);
    const [idCardConfig, setIdCardConfig] = useState(null);
    const [idCardSide, setIdCardSide] = useState('front'); // 'front' or 'back'
    const [feeTabData, setFeeTabData] = useState({ classComponents: [], studentComponents: [] });
    const [showFeeModal, setShowFeeModal] = useState(false);
    const [showCustomPaymentModal, setShowCustomPaymentModal] = useState(false);
    const [allFeeComponents, setAllFeeComponents] = useState([]);
    const [studentPayments, setStudentPayments] = useState([]);
    const [selectedBillId, setSelectedBillId] = useState(null);

    // Student fee component management states
    const [editingStudentFeeComponent, setEditingStudentFeeComponent] = useState(null);
    const [editStudentFeeAmount, setEditStudentFeeAmount] = useState('');
    const [studentFeeLoading, setStudentFeeLoading] = useState(false);
    const [showStudentFeeModal, setShowStudentFeeModal] = useState(false);

    const fetchStudent = async () => {
        StudentService.getStudentAsync(studentid).then(data => {
            setCurrentStudent(data);
        }).catch(err => { });
    };

    useEffect(() => {
        if (studentid) {
            fetchStudent();
            ExaminationService.getStudentExamMarkViewByStudentIdAsync(studentid).then(setExamMarks).catch(() => setExamMarks([]));
        }
        // Fetch all classes for promotion modal
        StudentService.getAllStudentsAsync().then(() => { }).catch(() => { }); // dummy to keep consistent
        ClassService.getAllClasses().then(setAllClasses).catch(() => setAllClasses([]))
        // Fetch org details for ID card
        OrgService.getOrgAsync().then(setOrgDetails).catch(() => setOrgDetails(null));
        IdCardConfigService.getConfigAsync().then(response => {
            setIdCardConfig(response && response.config ? JSON.parse(response.config) : {});
        });
    }, [studentid]);

    useEffect(() => {
        if (!showFeeModal && studentid && activeTab === 'feecomponents') {
            // Fetch class-level fee components and student fee components
            Promise.all([
                FeesService.getClassFeeStructuresAsync(currentStudent.classId),
                StudentService.getStudentFeeComponents(studentid),
                PaymentService.getStudentPaymentsAsync(studentid)
            ])
                .then(([classComponentsData, studentComponentsData, paymentsData]) => {
                    classComponentsData.feeComponents.forEach(d => {
                        d.payFrequencyName = Constants.PayFequency.find(f => f.id == d.payFrequency).name;
                    });
                    classComponentsData.feeStructures.forEach(d => {
                        d.payFrequencyName = Constants.PayFequency.find(f => f.id == d.payFrequency).name;
                    });
                    setAllFeeComponents(classComponentsData.feeComponents);
                    setFeeTabData(prev => ({
                        classComponents: classComponentsData.feeStructures || [],
                        studentComponents: studentComponentsData || []
                    }));
                    setStudentPayments(paymentsData || []);
                });
        }
    }, [studentid, activeTab, showFeeModal]);

    const showModal = (id) => {
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            // placement: 'bottom-right',
            // backdrop: 'dynamic',
            // backdropClasses: 'bg-gray-900/50 dark:bg-gray-900/80 fixed inset-0 z-40',
            onHide: () => {
                modalRef.current = null;
                setIsPopupOpen(false);
            },
            onShow: () => {
                setIsPopupOpen(true);
            },
            onToggle: () => {
                // Modal toggled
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
            fetchStudent();
        }
    }

    const handlePromoteStudent = () => {
        if (!promoteTargetClassId || !promoteTargetSectionId) {
            alert('Please select both target class and section');
            return;
        }
        setPromoteLoading(true);
        StudentService.promoteStudentsAsync(currentStudent.classId, promoteTargetClassId, promoteTargetSectionId, [currentStudent.id])
            .then(response => {
                alert('Student promoted successfully');
                setShowPromoteModal(false);
                fetchStudent();
            })
            .catch(error => {
                alert('Failed to promote student');
            })
            .finally(() => {
                setPromoteLoading(false);
            });
    }

    const handlePromoteSubmit = async () => {
        setPromoteLoading(true);
        try {
            await StudentService.promoteStudentsAsync(currentStudent.classId, promoteTargetClassId, promoteTargetSectionId, [currentStudent.id]);
            setShowPromoteModal(false);
            fetchStudent();
            ExaminationService.getStudentExamMarkViewByStudentIdAsync(studentid).then(setExamMarks).catch(() => setExamMarks([]));
            alert('Student promoted successfully');
        } catch (e) {
            alert('Failed to promote student');
        } finally {
            setPromoteLoading(false);
        }
    };

    const startClassFeeEdit = (component, amount) => {
        setEditingClassComponent(component.id);
        // If amount is provided (student override), use it; otherwise use class amount
        setEditClassAmount(amount ? amount.toString() : component.amount.toString());
    };

    const cancelClassFeeEdit = () => {
        setEditingClassComponent(null);
        setEditClassAmount('');
    };

    const saveClassFeeEdit = async (componentId) => {
        if (!editClassAmount || parseFloat(editClassAmount) <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        setClassFeeLoading(true);
        try {
            // Find the component to get feeComponentId
            const component = feeTabData.classComponents.find(comp => comp.id === componentId);
            if (!component) {
                throw new Error('Component not found');
            }

            // Create or update student-specific fee component
            await StudentService.assignFeeComponent(
                studentid, 
                component.feeComponentId, 
                parseFloat(editClassAmount)
            );
            
            // Update local state to reflect the change
            setFeeTabData(prev => ({
                ...prev,
                studentComponents: [
                    ...prev.studentComponents.filter(comp => comp.feeComponentId !== component.feeComponentId),
                    {
                        id: Date.now(), // Temporary ID for local state
                        studentId: studentid,
                        feeComponentId: component.feeComponentId,
                        amount: parseFloat(editClassAmount),
                        frequency: component.frequency
                    }
                ]
            }));
            
            setEditingClassComponent(null);
            setEditClassAmount('');
            alert('Student fee amount updated successfully!');
        } catch (error) {
            console.error('Failed to update fee component:', error);
            alert('Failed to update fee component. Please try again.');
        } finally {
            setClassFeeLoading(false);
        }
    };

    const handleViewPaymentReceipt = (billId) => {
        setSelectedBillId(billId);
        setIsPopupOpen(true);
    };

    // Student fee component management functions
    const handleEditStudentFeeComponent = (component) => {

        setEditingStudentFeeComponent(component.feeComponentId);
        setEditStudentFeeAmount(component.amount.toString());
    };

    const handleSaveStudentFeeEdit = async () => {
        if (!editStudentFeeAmount || parseFloat(editStudentFeeAmount) <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        setStudentFeeLoading(true);
        try {
            await StudentService.assignFeeComponent(
                studentid, 
                editingStudentFeeComponent, 
                parseFloat(editStudentFeeAmount)
            );
            
            // Update local state
            setFeeTabData(prev => ({
                ...prev,
                studentComponents: prev.studentComponents.map(comp => 
                    comp.feeComponentId === editingStudentFeeComponent 
                        ? { ...comp, amount: parseFloat(editStudentFeeAmount) }
                        : comp
                )
            }));
            
            setEditingStudentFeeComponent(null);
            setEditStudentFeeAmount('');
            alert('Fee component updated successfully!');

        } catch (error) {
            console.error('Failed to update fee component:', error);
            alert('Failed to update fee component. Please try again.');
        } finally {
            setStudentFeeLoading(false);
        }
    };

    const handleCancelStudentFeeEdit = () => {
        setEditingStudentFeeComponent(null);
        setEditStudentFeeAmount('');
    };

    const handleRemoveStudentFeeComponent = async (componentId) => {
        if (!confirm('Are you sure you want to remove this fee component from the student?')) {
            return;
        }

        try {
            // Find the component to get feeComponentId
            const component = feeTabData.studentComponents.find(comp => comp.id === componentId);
            if (component) {
                await StudentService.unassignFeeComponent(studentid, component.feeComponentId);
                
                // Update local state
                setFeeTabData(prev => ({
                    ...prev,
                    studentComponents: prev.studentComponents.filter(comp => comp.id !== componentId)
                }));
                
                alert('Fee component removed successfully!');
            }
        } catch (error) {
            console.error('Failed to remove fee component:', error);
            alert('Failed to remove fee component. Please try again.');
        }
    };

    const openStudentFeeModal = () => {
        setShowStudentFeeModal(true);
    };

    const refreshFeeComponents = () => {
        if (studentid && currentStudent) {
            Promise.all([
                FeesService.getClassFeeStructuresAsync(currentStudent.classId),
                StudentService.getStudentFeeComponents(studentid)
            ]).then(([classComponentsData, studentComponentsData]) => {
                classComponentsData.feeComponents.forEach(d => {
                    d.payFrequencyName = Constants.PayFequency.find(f => f.id == d.payFrequency).name;
                });
                classComponentsData.feeStructures.forEach(d => {
                    d.payFrequencyName = Constants.PayFequency.find(f => f.id == d.payFrequency).name;
                });

                setAllFeeComponents(classComponentsData.feeComponents);
                setFeeTabData(prev => ({
                    classComponents: classComponentsData.feeStructures || [],
                    studentComponents: studentComponentsData || []
                }));
            });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <section className="p-4 py-8 antialiased md:py-12">
                <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                        {/* Tab Navigation */}
                        <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                            <nav className="flex flex-wrap justify-center sm:justify-start space-x-1 sm:space-x-8 px-4 sm:px-6" aria-label="Tabs">
                                <button
                                    onClick={() => setActiveTab('profile')}
                                    className={`py-4 px-3 sm:px-1 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === 'profile'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    <span className="hidden sm:inline">Profile Details</span>
                                    <span className="sm:hidden">Profile</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('exams')}
                                    className={`py-4 px-3 sm:px-1 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === 'exams'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    <span className="hidden sm:inline">Exam Marks</span>
                                    <span className="sm:hidden">Exams</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('idcard')}
                                    className={`py-4 px-3 sm:px-1 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === 'idcard'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    <span className="hidden sm:inline">Identity Card</span>
                                    <span className="sm:hidden">ID Card</span>
                                </button>
                                <button
                                    onClick={() => setActiveTab('feecomponents')}
                                    className={`py-4 px-3 sm:px-1 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === 'feecomponents'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    <span className="hidden sm:inline">Fees and Payments</span>
                                    <span className="sm:hidden">Fees</span>
                                </button>
                            </nav>
                        </div>
                        
                        <div className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
                            {activeTab === 'profile' && (
                                <div className="space-y-6">
                                    {currentStudent && <StudentProfile currentStudent={currentStudent} showModal={showModal} setCurrentStudent={setCurrentStudent} />}
                                    {!currentStudent && <StudentProfileShimmer />}
                                    {currentStudent && (
                                        <div className="flex justify-center sm:justify-end pt-6 border-t border-gray-200 dark:border-gray-700">
                                            <button 
                                                onClick={handlePromoteStudent} 
                                                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                                            >
                                                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                                Promote Student
                                            </button>
                                        </div>
                                    )}
                                    {showPromoteModal && (
                                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
                                            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                                                <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Promote Student to</h2>
                                                <div className="space-y-4">
                                                    <div>
                                                        <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Target Class</label>
                                                        <select className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200" value={promoteTargetClassId} onChange={e => setPromoteTargetClassId(e.target.value)}>
                                                            <option value="" disabled>Select class</option>
                                                            {allClasses.filter(cls => cls.id !== currentStudent?.classId).map(cls => (
                                                                <option key={cls.id} value={cls.id}>{cls.name}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    {promoteTargetClassId && allClasses.find(cls => cls.id == promoteTargetClassId)?.sections?.length > 0 && (
                                                        <div>
                                                            <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Target Section</label>
                                                            <select className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200" value={promoteTargetSectionId} onChange={e => setPromoteTargetSectionId(e.target.value)}>
                                                                <option value="" disabled>Select section</option>
                                                                {allClasses.find(cls => cls.id == promoteTargetClassId)?.sections.map(sec => (
                                                                    <option key={sec.id} value={sec.id}>{sec.name}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex justify-end space-x-3 mt-8">
                                                    <button 
                                                        className="px-6 py-3 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors duration-200" 
                                                        onClick={() => setShowPromoteModal(false)} 
                                                        disabled={promoteLoading}
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button 
                                                        className="px-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed" 
                                                        onClick={handlePromoteSubmit} 
                                                        disabled={!promoteTargetClassId || (allClasses.find(cls => cls.id == promoteTargetClassId)?.sections?.length > 0 && !promoteTargetSectionId) || promoteLoading}
                                                    >
                                                        {promoteLoading ? 'Promoting...' : 'Promote'}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            {activeTab === 'exams' && (
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Exam Marks</h2>
                                    </div>
                                    <ExamMarksTable examMarks={examMarks} />
                                </div>
                            )}
                            {activeTab === 'idcard' && (
                                idCardConfig && Object.keys(idCardConfig).length > 0 ? (
                                    <div className="space-y-8">
                                        <div className="text-center">
                                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Student Identity Card</h2>
                                            <p className="text-gray-600 dark:text-gray-400">View and print the student's ID card</p>
                                        </div>
                                        
                                        <div className="flex flex-col items-center">
                                            <div className="mb-8">
                                                <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
                                                    <button
                                                        onClick={() => setIdCardSide('front')}
                                                        className={`px-6 sm:px-8 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${idCardSide === 'front'
                                                            ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md'
                                                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center space-x-2">
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                                            </svg>
                                                            <span className="hidden sm:inline">Front View</span>
                                                            <span className="sm:hidden">Front</span>
                                                        </div>
                                                    </button>
                                                    <button
                                                        onClick={() => setIdCardSide('back')}
                                                        className={`px-6 sm:px-8 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${idCardSide === 'back'
                                                            ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-md'
                                                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                                            }`}
                                                    >
                                                        <div className="flex items-center space-x-2">
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                                            </svg>
                                                            <span className="hidden sm:inline">Back View</span>
                                                            <span className="sm:hidden">Back</span>
                                                        </div>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="w-full flex justify-center">
                                                <div
                                                    id="id-card-print"
                                                    className="bg-white border rounded-xl shadow-xl p-0 my-8"
                                                    style={idCardConfig.orientation === 'landscape'
                                                        ? { width: 336, height: 212, minWidth: 336, minHeight: 212, maxWidth: 336, maxHeight: 212, position: 'relative', overflow: 'hidden', fontFamily: 'sans-serif' }
                                                        : { width: 212, height: 336, minWidth: 212, minHeight: 336, maxWidth: 212, maxHeight: 336, position: 'relative', overflow: 'hidden', fontFamily: 'sans-serif' }
                                                    }
                                                >
                                                    {(idCardSide === 'front' ? idCardConfig.front : idCardConfig.back)?.map((el, idx) => el.show && (
                                                        <div
                                                            key={el.key}
                                                            style={{
                                                                position: 'absolute',
                                                                left: el.x,
                                                                top: el.y,
                                                                fontSize: (typeof el.fontSize === 'number' ? el.fontSize : parseInt(el.fontSize, 10)),
                                                                color: el.color,
                                                                fontFamily: el.font,
                                                                width: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? (el.width || 120) : (el.key === 'photo' || el.key === 'logo' || el.key.startsWith('customText') ? el.width : 'auto'),
                                                                height: (el.key === 'photo' || el.key === 'logo' || el.key.startsWith('customText')) ? el.height : 'auto',
                                                                textAlign: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? el.align : undefined,
                                                                transform: `rotate(${el.rotation || 0}deg)`,
                                                                zIndex: 1,
                                                                background: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? 'rgba(255,255,255,0.9)' : 'none',
                                                                padding: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? '2px 4px' : 2,
                                                                userSelect: 'none',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? (el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start') : 'center',
                                                            }}
                                                        >
                                                            {el.key === 'orgName' && orgDetails?.fullName}
                                                            {el.key === 'orgAddress' && orgDetails?.fullAddress}
                                                            {el.key === 'studentName' && `${currentStudent?.firstName} ${currentStudent?.lastName}`}
                                                            {el.key === 'class' && currentStudent?.className}
                                                            {el.key === 'rollNo' && currentStudent?.regNo}
                                                            {el.key === 'photo' && (
                                                                <div style={{ width: el.width, height: el.height, background: '#eee', borderRadius: 4, border: '1px solid #ccc', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                    {currentStudent?.imageUrl ? (
                                                                        <img src={currentStudent.imageUrl} alt={currentStudent.firstName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                    ) : (
                                                                        <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" /></svg>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {el.key === 'logo' && (
                                                                <div style={{ width: el.width, height: el.height, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                    {orgDetails?.logoUrl ? (
                                                                        <img src={orgDetails.logoUrl} alt="Organization Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                                    ) : (
                                                                        <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                                                                            <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.28.282a.75.75 0 1 1-1.06-1.06l.282-.282-1.94-1.939a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
                                                                        </svg>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {el.key.startsWith('customText') && el.label}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="w-full flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4">
                                                <button onClick={() => printIdCard(idCardConfig.orientation)} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105">
                                                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                                    </svg>
                                                    Print
                                                </button>
                                                <button onClick={() => downloadIdCard(idCardConfig.orientation)} className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105">
                                                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    Download
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center mt-12">
                                        <div className="bg-yellow-100 dark:bg-yellow-900/20 border-l-4 border-yellow-500 text-yellow-700 dark:text-yellow-400 p-6 rounded-xl shadow-lg max-w-lg text-center">
                                            <svg className="w-12 h-12 mx-auto mb-4 text-yellow-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z" />
                                            </svg>
                                            <div className="font-semibold text-lg mb-2">ID Card Not Configured</div>
                                            <div className="text-sm">The ID card layout has not been configured yet. Please contact your administrator to set up the ID card configuration in the system settings.</div>
                                        </div>
                                    </div>
                                )
                            )}
                            {activeTab === 'feecomponents' && (
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Fees and Payments</h2>
                                        <div className="flex items-center space-x-3">
                                            <button 
                                                onClick={() => setShowFeeModal(true)}
                                                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
                                            >
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                </svg>
                                                Add Payment
                                            </button>
                                            <button 
                                                onClick={() => openStudentFeeModal()}
                                                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
                                            >
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                </svg>
                                                Manage Fee Components
                                            </button>
                                        </div>
                                    </div>
                                    
                                    {/* Student-Specific Fee Components Section */}
                                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Student-Specific Fee Components</h3>
                                            {/* <button 
                                                onClick={() => openStudentFeeModal()}
                                                className="inline-flex items-center px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors duration-200"
                                            >
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                </svg>
                                                Add Component
                                            </button> */}
                                        </div>
                                        
                                        {feeTabData.studentComponents.length > 0 ? (
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                                    <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                                        <tr>
                                                            <th className="px-4 py-3">Component</th>
                                                            <th className="px-4 py-3">Frequency</th>
                                                            <th className="px-4 py-3">Amount</th>
                                                            <th className="px-4 py-3">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {feeTabData.studentComponents.map((component) => {
                                                            const feeComponent = allFeeComponents.find(fc => fc.id === component.feeComponentId);
                                                            return (
                                                                <tr key={component.id} className="border-b border-gray-200 dark:border-gray-700">
                                                                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                                        {feeComponent?.name || 'Unknown Component'}
                                                                    </td>
                                                                    <td className="px-4 py-3">
                                                                        {feeComponent?.payFrequency || 'N/A'}
                                                                    </td>
                                                                    <td className="px-4 py-3">
                                                                        {editingStudentFeeComponent === component.feeComponentId ? (
                                                                            <div className="flex items-center space-x-2">
                                                                                <input
                                                                                    type="number"
                                                                                    value={editStudentFeeAmount}
                                                                                    onChange={(e) => setEditStudentFeeAmount(e.target.value)}
                                                                                    className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                                                                                />
                                                                                <button
                                                                                    onClick={handleSaveStudentFeeEdit}
                                                                                    disabled={studentFeeLoading}
                                                                                    className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 disabled:opacity-50"
                                                                                    title="Save"
                                                                                >
                                                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                                                    </svg>
                                                                                </button>
                                                                                <button
                                                                                    onClick={handleCancelStudentFeeEdit}
                                                                                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                                                                                    title="Cancel"
                                                                                >
                                                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                                    </svg>
                                                                                </button>
                                                                            </div>
                                                                        ) : (
                                                                            <span>₹{component.amount}</span>
                                                                        )}
                                                                    </td>
                                                                    <td className="px-4 py-3">
                                                                        <div className="flex items-center space-x-2">
                                                                            <button
                                                                                onClick={() => handleEditStudentFeeComponent(component)}
                                                                                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                                                                                title="Edit Amount"
                                                                            >
                                                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.45 5.45A2 2 0 019.5 7.5l.793.793L11.45 7.5A2 2 0 0111.45 5.45zM9.5 7.5L7.5 9.5l.793.793L11.45 7.5 9.5 5.5l-.793.793L9.5 7.5z" />
                                                                                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                                                                </svg>
                                                                            </button>
                                                                            <button
                                                                                onClick={() => handleRemoveStudentFeeComponent(component.id)}
                                                                                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                                                                                title="Remove Component"
                                                                            >
                                                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                                                </svg>
                                                                            </button>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                <p className="text-lg font-medium">No student-specific fee components</p>
                                                <p className="text-sm">Click "Add Component" to assign individual fee components to this student.</p>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Fee Components Section */}
                                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                                        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                                            Class-level Fee Components
                                            <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">
                                                (Click edit button to set student-specific amounts)
                                            </span>
                                        </h3>
                                        <div className="space-y-6">
                                            <div>
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                                        <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                                            <tr>
                                                                <th className="px-4 py-3">Component</th>
                                                                <th className="px-4 py-3">Frequency</th>
                                                                <th className="px-4 py-3">Class Amount</th>
                                                                <th className="px-4 py-3">
                                                                    <div className="flex items-center space-x-1">
                                                                        <span>Student Amount</span>
                                                                        <div className="relative group">
                                                                            <svg className="w-4 h-4 text-gray-400 cursor-help" fill="currentColor" viewBox="0 0 20 20">
                                                                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                                                                            </svg>
                                                                            <div className="absolute  left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2  bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap ">
                                                                                Custom amount for this student (overrides class amount)
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </th>
                                                                <th className="px-4 py-3">
                                                                 <div className="flex items-center space-x-1">
                                                                        <span>Actions</span>
                                                                        <div className="relative group">
                                                                            <svg className="w-4 h-4 text-gray-400 cursor-help" fill="currentColor" viewBox="0 0 20 20">
                                                                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                                                                            </svg>
                                                                            <div className="absolute  left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2  bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap ">
                                                                                Custom amount for this student (overrides class amount)
                                                                            </div>
                                                                        </div>
                                                                    </div></th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {feeTabData.classComponents.map((component) => (
                                                                <tr key={component.id} className="border-b border-gray-200 dark:border-gray-700">
                                                                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                                        {allFeeComponents.find(fc => fc.id === component.feeComponentId)?.name || 'Unknown'}
                                                                    </td>
                                                                    <td className="px-4 py-3">{component.payFrequencyName}</td>
                                                                    <td className="px-4 py-3">₹{component.amount}</td>
                                                                    <td className="px-4 py-3">
                                                                        {editingClassComponent === component.id ? (
                                                                            <div className="flex items-center space-x-2">
                                                                                <input
                                                                                    type="number"
                                                                                    value={editClassAmount}
                                                                                    onChange={(e) => setEditClassAmount(e.target.value)}
                                                                                    className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                                                                                />
                                                                                <button
                                                                                    onClick={() => saveClassFeeEdit(component.id)}
                                                                                    disabled={classFeeLoading}
                                                                                    className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 disabled:opacity-50"
                                                                                >
                                                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                                                    </svg>
                                                                                </button>
                                                                                <button
                                                                                    onClick={cancelClassFeeEdit}
                                                                                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                                                                                >
                                                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                                    </svg>
                                                                                </button>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="flex items-center space-x-2">
                                                                                <span className={`${(() => {
                                                                                    // Check if there's a student-specific override
                                                                                    const studentOverride = feeTabData.studentComponents.find(
                                                                                        sc => sc.feeComponentId === component.feeComponentId
                                                                                    );
                                                                                    return studentOverride;
                                                                                })() ? 'text-blue-600 font-medium' : ''}`}>
                                                                                    ₹{(() => {
                                                                                        // Check if there's a student-specific override
                                                                                        const studentOverride = feeTabData.studentComponents.find(
                                                                                            sc => sc.feeComponentId === component.feeComponentId
                                                                                        );
                                                                                        return studentOverride ? studentOverride.amount : component.amount;
                                                                                    })()}
                                                                                    {(() => {
                                                                                        // Check if there's a student-specific override
                                                                                        const studentOverride = feeTabData.studentComponents.find(
                                                                                            sc => sc.feeComponentId === component.feeComponentId
                                                                                        );
                                                                                        return studentOverride ? ' (Custom)' : '';
                                                                                    })()}
                                                                                </span>
                                                                                <div className="flex items-center space-x-1">
                                                                                    
                                                                                    {(() => {
                                                                                        // Check if there's a student-specific override
                                                                                        const studentOverride = feeTabData.studentComponents.find(
                                                                                            sc => sc.feeComponentId === component.feeComponentId
                                                                                        );
                                                                                        return studentOverride ? (
                                                                                            <button
                                                                                                onClick={async () => {
                                                                                                    if (confirm('Remove custom amount and revert to class amount?')) {
                                                                                                        try {
                                                                                                            await StudentService.unassignFeeComponent(studentid, component.feeComponentId);
                                                                                                            // Refresh the data
                                                                                                            refreshFeeComponents();
                                                                                                            alert('Reverted to class amount successfully!');
                                                                                                        } catch (error) {
                                                                                                            console.error('Failed to revert amount:', error);
                                                                                                            alert('Failed to revert amount. Please try again.');
                                                                                                        }
                                                                                                    }
                                                                                                }}
                                                                                                disabled={classFeeLoading}
                                                                                                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                                title="Remove custom amount"
                                                                                            >
                                                                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                                                </svg>
                                                                                            </button>
                                                                                        ) : null;
                                                                                    })()}
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </td>
                                                                    <td className="px-4 py-3">
                                                                        <button
                                                                            onClick={() => {
                                                                                // Check if there's a student-specific override
                                                                                const studentOverride = feeTabData.studentComponents.find(
                                                                                    sc => sc.feeComponentId === component.feeComponentId
                                                                                );
                                                                                startClassFeeEdit(component, studentOverride ? studentOverride.amount : null);
                                                                            }}
                                                                            disabled={classFeeLoading}
                                                                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                                                            title="Edit student amount"
                                                                        >
                                                                            {/* <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.45 5.45A2 2 0 019.5 7.5l.793.793L11.45 7.5A2 2 0 0111.45 5.45zM9.5 7.5L7.5 9.5l.793.793L11.45 7.5 9.5 5.5l-.793.793L9.5 7.5z" />
                                                                                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                                                            </svg> */}
                                                                             Update
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                
                {/* Modals */}
                {selectedBillId && isPopupOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
                        <div className="relative p-4 bg-white rounded-2xl shadow-2xl dark:bg-gray-800 sm:p-5 max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Payment Receipts
                                </h3>
                                <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-base p-2 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white transition-all duration-150" onClick={() => setIsPopupOpen(false)}>
                                    <svg aria-hidden="true" className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                    <span className="sr-only">Close modal</span>
                                </button>
                            </div>
                            <FeePaymentReceiptsComponent billId={selectedBillId} showReceipts={isPopupOpen} />
                        </div>
                    </div>
                )}
                {currentStudent && <AddOrUpdateStudentModal closeModal={closeModal} selectedStudent={currentStudent} isModalOpen={isPopupOpen} />}
                {currentStudent && <StudentFeePaymentModal classId={currentStudent.classId} studentId={studentid} closeModal={closeModal} isOpen={isPopupOpen} />}
                {currentStudent && <CustomFeePaymentModal studentId={studentid} closeModal={closeModal} isOpen={isPopupOpen} />}
                
                {/* Student Fee Component Management Modal */}
                {currentStudent && showStudentFeeModal && (
                    <StudentFeeComponentManagerModal
                        studentId={studentid}
                        feeComponents={allFeeComponents}
                        studentFeeComponents={feeTabData.studentComponents}
                        isOpen={showStudentFeeModal}
                        onClose={() => {
                            setShowStudentFeeModal(false);
                            refreshFeeComponents();
                        }}
                        onUpdate={refreshFeeComponents}
                        excludedComponentIds={feeTabData.classComponents.map(fc => fc.feeComponentId)}
                    />
                )}
            </section>
        </div>
    )
}

function StudentProfile({ currentStudent, showModal, setCurrentStudent }) {

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!e.target.files[0]) return;

        const formData = new FormData();
        formData.append('file', e.target.files[0]);

        FileUploadService.uploadFile(`action=profileimage&id=${currentStudent.id}&type=student`, formData).then(data => {
            setCurrentStudent((prev) => ({ ...prev, imageUrl: data.imageUrl }))
        }).catch(error => {
            // Error logged
        })
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not specified';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const calculateAge = (dateOfBirth) => {
        if (!dateOfBirth) return null;
        const today = new Date();
        const birthDate = new Date(dateOfBirth);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    return (
        <div className="w-full">
            {/* Profile Header Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 mb-8">
                <div className="flex flex-col lg:flex-row items-center lg:items-start space-y-6 lg:space-y-0 lg:space-x-8">
                    {/* Profile Image Section */}
                    <div className="relative group">
                        <div className="relative">
                            {!currentStudent.imageUrl ? (
                                <label htmlFor="dropzone-file" className="cursor-pointer">
                                    <div className="w-32 h-32 lg:w-40 lg:h-40 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center border-4 border-gray-200 dark:border-gray-600 transition-all duration-300 group-hover:bg-gray-200 dark:group-hover:bg-gray-600 group-hover:border-gray-300 dark:group-hover:border-gray-500">
                                        <svg className="w-16 h-16 lg:w-20 lg:h-20 text-gray-400 dark:text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                                            <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div className="absolute inset-0 bg-black/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <input id="dropzone-file" type="file" className="hidden" onChange={handleUpload} accept="image/*" />
                                </label>
                            ) : (
                                <div className="relative">
                                    <img 
                                        className="w-32 h-32 lg:w-40 lg:h-40 rounded-full border-4 border-gray-200 dark:border-gray-600 object-cover shadow-lg" 
                                        src={currentStudent.imageUrl} 
                                        alt={`${currentStudent.firstName} ${currentStudent.lastName}`} 
                                    />
                                    <label htmlFor="dropzone-file" className="absolute inset-0 bg-black/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center cursor-pointer">
                                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <input id="dropzone-file" type="file" className="hidden" onChange={handleUpload} accept="image/*" />
                                    </label>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Student Info Section */}
                    <div className="flex-1 text-center lg:text-left">
                        <h1 className="text-3xl lg:text-4xl font-bold mb-2 text-gray-900 dark:text-white">
                            {currentStudent.firstName} {currentStudent.lastName}
                        </h1>
                        <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-4">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200">
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                </svg>
                                Student
                            </span>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200">
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Active
                            </span>
                        </div>
                        
                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-gray-900 dark:text-white">{currentStudent.regNo || 'N/A'}</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Roll Number</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-gray-900 dark:text-white">{currentStudent.admissionNumber || 'N/A'}</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Admission No</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-gray-900 dark:text-white">{currentStudent.className || 'N/A'}</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Class</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-gray-900 dark:text-white">{currentStudent.sectionName || 'N/A'}</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Section</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-8">
                <button 
                    onClick={() => showModal("addOrUpdateStudentModal")}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
                >
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 8a4 4 0 1 1 7.796 1.263l-2.533 2.534A4 4 0 0 1 5 8Zm4.06 5H7a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h2.172a2.999 2.999 0 0 1-.114-1.588l.674-3.372a3 3 0 0 1 .82-1.533L9.06 13Zm9.032-5a2.907 2.907 0 0 0-2.056.852L9.967 14.92a1 1 0 0 0-.273.51l-.675 3.373a1 1 0 0 0 1.177 1.177l3.372-.675a1 1 0 0 0 .511-.273l6.07-6.07a2.91 2.91 0 0 0-.944-4.742A2.907 2.907 0 0 0 18.092 8Z" clipRule="evenodd" />
                    </svg>
                    Edit Profile
                </button>
                <button 
                    onClick={() => showModal("addOrUpdateFeeStructureModal")}
                    className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
                >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 17.345a4.76 4.76 0 0 0 2.558 1.618c2.274.589 4.512-.446 4.999-2.31.487-1.866-1.273-3.9-3.546-4.49-2.273-.59-4.034-2.623-3.547-4.488.486-1.865 2.724-2.899 4.998-2.31.982.236 1.87.793 2.538 1.592m-3.879 12.171V21m0-18v2.2" />
                    </svg>
                    Manage Fees
                </button>
            </div>

            {/* Detailed Information Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Personal Information */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mr-3">
                            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Personal Information</h3>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Full Name</span>
                            <span className="text-sm text-gray-900 dark:text-white font-medium">
                                {currentStudent.firstName} {currentStudent.lastName}
                            </span>
                        </div>
                        
                        {currentStudent.dateOfBirth && (
                            <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Date of Birth</span>
                                <span className="text-sm text-gray-900 dark:text-white">
                                    {formatDate(currentStudent.dateOfBirth)}
                                    {calculateAge(currentStudent.dateOfBirth) && (
                                        <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                                            ({calculateAge(currentStudent.dateOfBirth)} years)
                                        </span>
                                    )}
                                </span>
                            </div>
                        )}
                        
                        {currentStudent.emergencyContact && (
                            <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Emergency Contact</span>
                                <span className="text-sm text-gray-900 dark:text-white font-medium">
                                    {currentStudent.emergencyContact}
                                </span>
                            </div>
                        )}
                        
                        {currentStudent.currentAddress && (
                            <div className="flex items-start justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Current Address</span>
                                <span className="text-sm text-gray-900 dark:text-white text-right max-w-xs">
                                    {currentStudent.currentAddress}
                                </span>
                            </div>
                        )}
                        
                        {currentStudent.permanentAddress && (
                            <div className="flex items-start justify-between py-3">
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Permanent Address</span>
                                <span className="text-sm text-gray-900 dark:text-white text-right max-w-xs">
                                    {currentStudent.permanentAddress}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Academic Information */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mr-3">
                            <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838l-2.727 1.17 1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Academic Information</h3>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Roll Number</span>
                            <span className="text-sm text-gray-900 dark:text-white font-medium">
                                {currentStudent.regNo || 'Not assigned'}
                            </span>
                        </div>
                        
                        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Admission Number</span>
                            <span className="text-sm text-gray-900 dark:text-white font-medium">
                                {currentStudent.admissionNumber || 'Not assigned'}
                            </span>
                        </div>
                        
                        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Class</span>
                            <span className="text-sm text-gray-900 dark:text-white font-medium">
                                {currentStudent.className || 'Not assigned'}
                            </span>
                        </div>
                        
                        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Section</span>
                            <span className="text-sm text-gray-900 dark:text-white font-medium">
                                {currentStudent.sectionName || 'Not assigned'}
                            </span>
                        </div>
                        
                        {currentStudent.billingStartDate && (
                            <div className="flex items-center justify-between py-3">
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Billing Start Date</span>
                                <span className="text-sm text-gray-900 dark:text-white">
                                    {formatDate(currentStudent.billingStartDate)}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Family Information */}
                {currentStudent.parent && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mr-3">
                                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Family Information</h3>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Parent/Guardian</span>
                                <span className="text-sm text-gray-900 dark:text-white font-medium">
                                    {currentStudent.parent.firstName} {currentStudent.parent.lastName}
                                </span>
                            </div>
                            
                            {currentStudent.parent.phone && (
                                <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Contact Number</span>
                                    <span className="text-sm text-gray-900 dark:text-white">
                                        {currentStudent.parent.phone}
                                    </span>
                                </div>
                            )}
                            
                            {currentStudent.parent.email && (
                                <div className="flex items-center justify-between py-3">
                                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</span>
                                    <span className="text-sm text-gray-900 dark:text-white">
                                        {currentStudent.parent.email}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Financial Information */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center mr-3">
                            <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 12a1 1 0 000 2h6a1 1 0 100-2H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Financial Information</h3>
                    </div>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Due Amount</span>
                            <span className={`text-sm font-medium ${currentStudent.dueAmount > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                                ₹{currentStudent.dueAmount || 0}
                            </span>
                        </div>
                        
                        {currentStudent.billingStartDate && (
                            <div className="flex items-center justify-between py-3">
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Billing Start Date</span>
                                <span className="text-sm text-gray-900 dark:text-white">
                                    {formatDate(currentStudent.billingStartDate)}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StudentProfileShimmer() {
    return (
        <div className="w-full animate-pulse">
            {/* Profile Header Card Shimmer */}
            <div className="bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 rounded-2xl shadow-2xl p-6 mb-8">
                <div className="flex flex-col lg:flex-row items-center lg:items-start space-y-6 lg:space-y-0 lg:space-x-8">
                    {/* Profile Image Shimmer */}
                    <div className="w-32 h-32 lg:w-40 lg:h-40 bg-gray-400 dark:bg-gray-600 rounded-full"></div>

                    {/* Student Info Shimmer */}
                    <div className="flex-1 text-center lg:text-left">
                        <div className="h-8 bg-gray-400 dark:bg-gray-600 rounded-lg w-64 mx-auto lg:mx-0 mb-4"></div>
                        <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-4">
                            <div className="h-6 bg-gray-400 dark:bg-gray-600 rounded-full w-20"></div>
                            <div className="h-6 bg-gray-400 dark:bg-gray-600 rounded-full w-16"></div>
                        </div>
                        
                        {/* Quick Stats Shimmer */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="text-center">
                                    <div className="h-8 bg-gray-400 dark:bg-gray-600 rounded w-16 mx-auto mb-2"></div>
                                    <div className="h-4 bg-gray-400 dark:bg-gray-600 rounded w-20 mx-auto"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons Shimmer */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-8">
                <div className="h-10 bg-gray-300 dark:bg-gray-600 rounded-lg w-32"></div>
                <div className="h-10 bg-gray-300 dark:bg-gray-600 rounded-lg w-32"></div>
            </div>

            {/* Detailed Information Grid Shimmer */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Personal Information Shimmer */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-lg mr-3"></div>
                        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded w-40"></div>
                    </div>
                    
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-24"></div>
                                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-32"></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Academic Information Shimmer */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-lg mr-3"></div>
                        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded w-44"></div>
                    </div>
                    
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-28"></div>
                                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-32"></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Family Information Shimmer */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-lg mr-3"></div>
                        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded w-40"></div>
                    </div>
                    
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-28"></div>
                                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-32"></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Financial Information Shimmer */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-lg mr-3"></div>
                        <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded w-44"></div>
                    </div>
                    
                    <div className="space-y-4">
                        {[1, 2].map((i) => (
                            <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-28"></div>
                                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-24"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ExamMarksTable({ examMarks }) {
    if (!examMarks || examMarks.length === 0) {
        return <div className="text-gray-500 dark:text-gray-400">No exam marks available.</div>;
    }
    // Group by examId + examName
    const grouped = {};
    examMarks.forEach(mark => {
        const key = `${mark.examId}||${mark.examName}`;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(mark);
    });
    return (
        <div className="overflow-x-auto">
            {Object.entries(grouped).map(([key, marks]) => {
                const [examId, examName] = key.split('||');
                return (
                    <div key={examId} className="mb-6">
                        <div className="font-semibold text-primary-700 dark:text-primary-400 mb-2">{examName}</div>
                        <table className="min-w-full text-sm text-left text-gray-500 dark:text-gray-400 border">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-100 dark:bg-gray-700 dark:text-gray-200">
                                <tr>
                                    <th className="px-4 py-2">Subject</th>
                                    <th className="px-4 py-2">Marks Obtained</th>
                                    <th className="px-4 py-2">Max Marks</th>
                                    <th className="px-4 py-2">Percentage</th>
                                    <th className="px-4 py-2">Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {marks.map(mark => (
                                    <tr key={mark.subjectId} className="border-b">
                                        <td className="px-4 py-2">{mark.subjectName}</td>
                                        <td className="px-4 py-2">{mark.marksObtained}</td>
                                        <td className="px-4 py-2">{mark.maxMarks}</td>
                                        <td className="px-4 py-2">{mark.percentage}%</td>
                                        <td className="px-4 py-2">{mark.remarks || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            })}
        </div>
    );
}

function printIdCard(orientation) {
    const printContents = document.getElementById('id-card-print').innerHTML;
    const win = window.open('', '', orientation === 'portrait' ? 'height=700,width=500' : 'height=500,width=700');
    win.document.write('<html><head><title>ID Card</title>');
    win.document.write('<link rel="stylesheet" href="/styles/globals.css" />');
    win.document.write('</head><body >');
    win.document.write(printContents);
    win.document.write('</body></html>');
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 500);
}

function downloadIdCard(orientation) {
    import('html2canvas').then(html2canvas => {
        const card = document.getElementById('id-card-print');
        html2canvas.default(card, { width: orientation === 'portrait' ? 212 : 336, height: orientation === 'portrait' ? 336 : 212 }).then(canvas => {
            const link = document.createElement('a');
            link.download = `id-card-${orientation}.png`;
            link.href = canvas.toDataURL();
            link.click();
        });
    });
}

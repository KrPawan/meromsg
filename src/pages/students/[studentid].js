import { ClassService, ExaminationService, FeesService, FileUploadService, IdCardConfigService, OrgService, StudentService } from '@/services';
import { AddOrUpdateStudentModal, FeeComponentSelectorModal, StudentFeePaymentModal } from '@/shared/modals';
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
    const [allClasses, setAllClasses] = useState([]);
    const [orgDetails, setOrgDetails] = useState(null);
    const [idCardConfig, setIdCardConfig] = useState(null);
    const [idCardSide, setIdCardSide] = useState('front'); // 'front' or 'back'
    const [feeTabData, setFeeTabData] = useState({ classComponents: [], studentComponents: [] });
    const [showFeeModal, setShowFeeModal] = useState(false);
    const [allFeeComponents, setAllFeeComponents] = useState([]);

    const fetchStudent = async () => {
        StudentService.getStudentsAsync(studentid).then(data => {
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
            // Fetch class-level fee components
            Promise.all([FeesService.getClassFeeStructuresAsync(currentStudent.classId), StudentService.getStudentFeeComponents(studentid)])
                .then(([classComponentsData, studentComponentsData]) => {
                    setAllFeeComponents(classComponentsData.feeComponents);
                    setFeeTabData(prev => ({ classComponents: classComponentsData.feeStructures || [], studentComponents: studentComponentsData || [] }));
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
            fetchStudent();
        }
    }

    const handlePromoteStudent = () => {
        setShowPromoteModal(true);
        setPromoteTargetClassId("");
        setPromoteTargetSectionId("");
    };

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

    return (
        <div>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden">
                        {/* Tab Navigation */}
                        <div className="border-b border-gray-200 dark:border-gray-700">
                            <nav className="flex space-x-8 px-6" aria-label="Tabs">
                                <button
                                    onClick={() => setActiveTab('profile')}
                                    className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'profile'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    Profile Details
                                </button>
                                <button
                                    onClick={() => setActiveTab('exams')}
                                    className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'exams'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    Exam Marks
                                </button>
                                <button
                                    onClick={() => setActiveTab('idcard')}
                                    className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'idcard'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    Identity Card
                                </button>
                                <button
                                    onClick={() => setActiveTab('feecomponents')}
                                    className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'feecomponents'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    Fee Components
                                </button>
                            </nav>
                        </div>
                        <div className="py-8 px-4 lg:px-8">
                            {activeTab === 'profile' && (
                                <div className="lg:grid lg:grid-cols-2 lg:gap-8 xl:gap-16">
                                    {currentStudent && <StudentProfile currentStudent={currentStudent} showModal={showModal} setCurrentStudent={setCurrentStudent} />}
                                    {!currentStudent && <StudentProfileShimmer />}
                                    {currentStudent && (
                                        <div className="mt-6 flex justify-end">
                                            <button onClick={handlePromoteStudent} className="px-4 py-2 rounded bg-green-600 text-white font-semibold shadow hover:bg-green-700">Promote</button>
                                        </div>
                                    )}
                                    {showPromoteModal && (
                                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                                            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-full max-w-md">
                                                <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Promote Student to</h2>
                                                <div className="mb-4">
                                                    <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Target Class</label>
                                                    <select className="w-full p-2 rounded border dark:bg-gray-700 dark:text-white" value={promoteTargetClassId} onChange={e => setPromoteTargetClassId(e.target.value)}>
                                                        <option value="" disabled>Select class</option>
                                                        {allClasses.filter(cls => cls.id !== currentStudent.classId).map(cls => (
                                                            <option key={cls.id} value={cls.id}>{cls.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                {promoteTargetClassId && (
                                                    <div className="mb-4">
                                                        <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Target Section</label>
                                                        <select className="w-full p-2 rounded border dark:bg-gray-700 dark:text-white" value={promoteTargetSectionId} onChange={e => setPromoteTargetSectionId(e.target.value)}>
                                                            <option value="" disabled>Select section</option>
                                                            {allClasses.find(cls => cls.id == promoteTargetClassId)?.sections.map(sec => (
                                                                <option key={sec.id} value={sec.id}>{sec.name}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                )}
                                                <div className="flex justify-end space-x-2 mt-6">
                                                    <button className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200" onClick={() => setShowPromoteModal(false)} disabled={promoteLoading}>Cancel</button>
                                                    <button className="px-4 py-2 rounded bg-green-600 text-white" onClick={handlePromoteSubmit} disabled={!promoteTargetClassId || !promoteTargetSectionId || promoteLoading}>{promoteLoading ? 'Promoting...' : 'Promote'}</button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            {activeTab === 'exams' && (
                                <div className="mt-2">
                                    <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Exam-wise Marks</h2>
                                    <ExamMarksTable examMarks={examMarks} />
                                </div>
                            )}
                            {activeTab === 'idcard' && (
                                idCardConfig && Object.keys(idCardConfig).length > 0 ? (
                                    <div className="flex flex-col items-center mt-6">
                                        <div className="mb-8">
                                            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
                                                <button
                                                    onClick={() => setIdCardSide('front')}
                                                    className={`px-8 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${idCardSide === 'front'
                                                        ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-md'
                                                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                                        }`}
                                                >
                                                    <div className="flex items-center space-x-2">
                                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                                        </svg>
                                                        <span>Front View</span>
                                                    </div>
                                                </button>
                                                <button
                                                    onClick={() => setIdCardSide('back')}
                                                    className={`px-8 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${idCardSide === 'back'
                                                        ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-md'
                                                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                                        }`}
                                                >
                                                    <div className="flex items-center space-x-2">
                                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                                        </svg>
                                                        <span>Back View</span>
                                                    </div>
                                                </button>
                                            </div>

                                            <div className="w-full flex justify-center">
                                                <div
                                                    id="id-card-print"
                                                    className="bg-white border rounded-lg shadow-lg p-0 my-8"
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

                                            <div className="w-full flex justify-center space-x-4">
                                                <button onClick={() => printIdCard(idCardConfig.orientation)} className="px-4 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700">Print</button>
                                                <button onClick={() => downloadIdCard(idCardConfig.orientation)} className="px-4 py-2 bg-green-600 text-white rounded shadow hover:bg-green-700">Download</button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center mt-12">
                                        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-6 rounded-lg shadow-md max-w-lg text-center">
                                            <svg className="w-8 h-8 mx-auto mb-2 text-yellow-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z" />
                                            </svg>
                                            <div className="font-semibold text-lg mb-2">ID Card Not Configured</div>
                                            <div className="text-sm">The ID card layout has not been configured yet. Please contact your administrator to set up the ID card configuration in the system settings.</div>
                                        </div>
                                    </div>
                                )
                            )}
                            {activeTab === 'feecomponents' && (
                                <div>
                                    <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Class-level Fee Components</h2>
                                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400 mb-6">
                                        <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                            <tr>
                                                <th className="px-4 py-2">Component</th>
                                                <th className="px-4 py-2">Frequency</th>
                                                <th className="px-4 py-2">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {feeTabData.classComponents && feeTabData.classComponents.map((fc, idx) => (
                                                <tr key={fc.id || idx}>
                                                    <td className="px-4 py-2">{fc.name}</td>
                                                    <td className="px-4 py-2">{Constants.PayFequency.find(pf => pf.id == fc.payFrequency).name}</td>
                                                    <td className="px-4 py-2">{fc.amount}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Additional Fee Components Assigned to Student</h2>
                                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400 mb-6">
                                        <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                            <tr>
                                                <th className="px-4 py-2">Component</th>
                                                <th className="px-4 py-2">Frequency</th>
                                                <th className="px-4 py-2">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {feeTabData.studentComponents.map((fc, idx) => {
                                                const comp = allFeeComponents.find(c => c.id === fc.feeComponentId);
                                                return comp ? (
                                                    <tr key={fc.id || idx}>
                                                        <td className="px-4 py-2">{comp.name}</td>
                                                        <td className="px-4 py-2">{Constants.PayFequency.find(pf => pf.id == comp.payFrequency).name}</td>
                                                        <td className="px-4 py-2">{fc.amount}</td>
                                                    </tr>
                                                ) : null;
                                            })}
                                        </tbody>
                                    </table>
                                    <div className="flex justify-end">
                                        <button
                                            className="px-4 py-2 rounded bg-blue-600 text-white font-semibold shadow hover:bg-blue-700"
                                            onClick={() => setShowFeeModal(true)}
                                        >
                                            Assign Additional Fee Components
                                        </button>
                                    </div>
                                    <FeeComponentSelectorModal
                                        studentId={studentid}
                                        feeComponents={allFeeComponents}
                                        studentFeeComponents={feeTabData.studentComponents}
                                        isOpen={showFeeModal}
                                        onClose={() => { setShowFeeModal(false); setActiveTab('feecomponents'); }}
                                        excludedComponentIds={feeTabData.classComponents.map(fc => fc.feeComponentId || fc.id)}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
            {currentStudent && <AddOrUpdateStudentModal closeModal={closeModal} selectedStudent={currentStudent} isModalOpen={isPopupOpen} />}
            {currentStudent && <StudentFeePaymentModal classId={currentStudent.classId} studentId={studentid} closeModal={closeModal} isOpen={isPopupOpen} />}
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
            console.log(error);
        })
    };

    return (<>
        <div className="shrink-0 max-w-md lg:max-w-lg mx-auto">
            <div className="text-center text-gray-500 dark:text-gray-400">
                {/*<svg className="mx-auto w-36 h-36 text-gray-400 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">*/}
                {/*    <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />*/}
                {/*</svg>*/}
                {/* <img className="mx-auto mb-4 w-36 h-36 rounded-full" src="https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/bonnie-green.png" alt="Bonnie Avatar" /> */}
                {!currentStudent.imageUrl &&
                    <label htmlFor="dropzone-file">
                        <div className="mx-auto w-36 h-36 text-gray-400 dark:text-white group relative flex items-center justify-center">
                            {/*<!-- Default SVG (Visible by default) -->*/}
                            <svg className="absolute inset-0 w-36 h-36 text-gray-400 dark:text-white transition-opacity duration-300 group-hover:opacity-0"
                                xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd"
                                    d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z"
                                    clipRule="evenodd" />
                            </svg>

                            {/*<!-- Hover SVG (Visible only on hover) -->*/}
                            <svg
                                className="w-11 h-11 text-gray-500 dark:text-gray-400 absolute transition-opacity duration-300 opacity-0 group-hover:opacity-100 cursor-pointer"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 20 16">
                                <path
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2" />
                            </svg>
                        </div>
                        <input id="dropzone-file" type="file" className="hidden" onChange={handleUpload} />
                    </label>
                }
                {currentStudent.imageUrl &&
                    <img className="mx-auto object-contain mb-4 w-36 h-36 rounded-full" src={currentStudent.imageUrl} alt={currentStudent.firstName} />
                }
                <h3 className="mb-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                    <span>{currentStudent.firstName} {currentStudent.lastName}</span>
                </h3>
                {/* <p>Roll no: {currentStudent.rollno ?? "NA"}</p>
                <p>Class: {currentStudent.classid ?? "NA"} {currentStudent.sectionid ?? ""}</p> */}
                <ul className="flex justify-center mt-4 space-x-4">
                    <li>
                        <span onClick={() => showModal("addOrUpdateStudentModal")} className="flex items-center p-2 text-base font-medium text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group cursor-pointer">
                            {/* <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg> */}
                            <svg className="w-6 h-6 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd" d="M5 8a4 4 0 1 1 7.796 1.263l-2.533 2.534A4 4 0 0 1 5 8Zm4.06 5H7a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h2.172a2.999 2.999 0 0 1-.114-1.588l.674-3.372a3 3 0 0 1 .82-1.533L9.06 13Zm9.032-5a2.907 2.907 0 0 0-2.056.852L9.967 14.92a1 1 0 0 0-.273.51l-.675 3.373a1 1 0 0 0 1.177 1.177l3.372-.675a1 1 0 0 0 .511-.273l6.07-6.07a2.91 2.91 0 0 0-.944-4.742A2.907 2.907 0 0 0 18.092 8Z" clipRule="evenodd" />
                            </svg>

                        </span>
                    </li>
                    <li>
                        <span onClick={() => showModal("addOrUpdateFeeStructureModal")} className="flex items-center p-2 text-base font-medium text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group cursor-pointer">
                            {/* <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg> */}
                            <svg className="w-6 h-6 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 17.345a4.76 4.76 0 0 0 2.558 1.618c2.274.589 4.512-.446 4.999-2.31.487-1.866-1.273-3.9-3.546-4.49-2.273-.59-4.034-2.623-3.547-4.488.486-1.865 2.724-2.899 4.998-2.31.982.236 1.87.793 2.538 1.592m-3.879 12.171V21m0-18v2.2" />
                            </svg>

                        </span>
                    </li>
                    {/* <li>
                    <a href="#" className="text-gray-900 hover:text-gray-900 dark:hover:text-white dark:text-gray-300">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-[#ea4c89] hover:text-gray-900 dark:hover:text-white">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c5.51 0 10-4.48 10-10S17.51 2 12 2zm6.605 4.61a8.502 8.502 0 011.93 5.314c-.281-.054-3.101-.629-5.943-.271-.065-.141-.12-.293-.184-.445a25.416 25.416 0 00-.564-1.236c3.145-1.28 4.577-3.124 4.761-3.362zM12 3.475c2.17 0 4.154.813 5.662 2.148-.152.216-1.443 1.941-4.48 3.08-1.399-2.57-2.95-4.675-3.189-5A8.687 8.687 0 0112 3.475zm-3.633.803a53.896 53.896 0 013.167 4.935c-3.992 1.063-7.517 1.04-7.896 1.04a8.581 8.581 0 014.729-5.975zM3.453 12.01v-.26c.37.01 4.512.065 8.775-1.215.25.477.477.965.694 1.453-.109.033-.228.065-.336.098-4.404 1.42-6.747 5.303-6.942 5.629a8.522 8.522 0 01-2.19-5.705zM12 20.547a8.482 8.482 0 01-5.239-1.8c.152-.315 1.888-3.656 6.703-5.337.022-.01.033-.01.054-.022a35.318 35.318 0 011.823 6.475 8.4 8.4 0 01-3.341.684zm4.761-1.465c-.086-.52-.542-3.015-1.659-6.084 2.679-.423 5.022.271 5.314.369a8.468 8.468 0 01-3.655 5.715z" clipRule="evenodd" /></svg>
                    </a>
                  </li> */}
                </ul>
            </div>
        </div>

        <div className="mt-6 sm:mt-8 lg:mt-0 flex justify-center p-6">
            <div>
                {/* <h1
                className="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white"
              >
                Apple iMac 24" All-In-One Computer, Apple M1, 8GB RAM, 256GB SSD,
                Mac OS, Pink
              </h1>
              <div className="mt-4 sm:items-center sm:gap-4 sm:flex">
                <p
                  className="text-2xl font-extrabold text-gray-900 sm:text-3xl dark:text-white"
                >
                  $1,249.99
                </p>

                <div className="flex items-center gap-2 mt-2 sm:mt-0">
                  <div className="flex items-center gap-1">
                    <svg
                      className="w-4 h-4 text-yellow-300"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z"
                      />
                    </svg>
                    <svg
                      className="w-4 h-4 text-yellow-300"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z"
                      />
                    </svg>
                    <svg
                      className="w-4 h-4 text-yellow-300"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z"
                      />
                    </svg>
                    <svg
                      className="w-4 h-4 text-yellow-300"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z"
                      />
                    </svg>
                    <svg
                      className="w-4 h-4 text-yellow-300"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z"
                      />
                    </svg>
                  </div>
                  <p
                    className="text-sm font-medium leading-none text-gray-500 dark:text-gray-400"
                  >
                    (5.0)
                  </p>
                  <a
                    href="#"
                    className="text-sm font-medium leading-none text-gray-900 underline hover:no-underline dark:text-white"
                  >
                    345 Reviews
                  </a>
                </div>
              </div>

              <div className="mt-6 sm:gap-4 sm:items-center sm:flex sm:mt-8">
                <a
                  href="#"
                  title=""
                  className="flex items-center justify-center py-2.5 px-5 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-primary-700 focus:z-10 focus:ring-4 focus:ring-gray-100 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700"
                  role="button"
                >
                  <svg
                    className="w-5 h-5 -ms-2 me-2"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12.01 6.001C6.5 1 1 8 5.782 13.001L12.011 20l6.23-7C23 8 17.5 1 12.01 6.002Z"
                    />
                  </svg>
                  Add to favorites
                </a>

                <a
                  href="#"
                  title=""
                  className="text-white mt-4 sm:mt-0 bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800 flex items-center justify-center"
                  role="button"
                >
                  <svg
                    className="w-5 h-5 -ms-2 me-2"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 4h1.5L8 16m0 0h8m-8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm.75-3H7.5M11 7H6.312M17 4v6m-3-3h6"
                    />
                  </svg>

                  Add to cart
                </a>
              </div>

              <hr className="my-6 md:my-8 border-gray-200 dark:border-gray-800" /> */}

                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Roll no: {currentStudent.regNo}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Admission no: {currentStudent.admissionNumber}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Class: {currentStudent.className}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Section: {currentStudent.sectionName}
                </p>
                {currentStudent.parent &&
                    <p className="mb-6 text-gray-500 dark:text-gray-400">
                        Parent name: {currentStudent.parent.firstName} {currentStudent.parent.lastName}
                    </p>
                }
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Emergency contact: {currentStudent.emergencyContact}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Current address: {currentStudent.currentAddress}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Permanent address: {currentStudent.permanentAddress}
                </p>
            </div>
        </div>
    </>)
}

function StudentProfileShimmer() {
    return (<>
        <div className="shrink-0 max-w-md lg:max-w-lg mx-auto animate-pulse">
            <div className="text-center text-gray-500 dark:text-gray-400">
                <svg className="mx-auto w-36 h-36 text-gray-400 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                </svg>

                <div className="mt-3 flex justify-center">
                    <div className="mb-1 h-4 bg-gray-400 rounded-full dark:bg-gray-700 w-36"></div>
                </div>

                <ul className="flex justify-center mt-4 space-x-4">
                    <li>
                        <span className="flex items-center p-2">
                            <svg className="w-6 h-6 text-gray-400 transition duration-75 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd" d="M5 8a4 4 0 1 1 7.796 1.263l-2.533 2.534A4 4 0 0 1 5 8Zm4.06 5H7a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h2.172a2.999 2.999 0 0 1-.114-1.588l.674-3.372a3 3 0 0 1 .82-1.533L9.06 13Zm9.032-5a2.907 2.907 0 0 0-2.056.852L9.967 14.92a1 1 0 0 0-.273.51l-.675 3.373a1 1 0 0 0 1.177 1.177l3.372-.675a1 1 0 0 0 .511-.273l6.07-6.07a2.91 2.91 0 0 0-.944-4.742A2.907 2.907 0 0 0 18.092 8Z" clipRule="evenodd" />
                            </svg>
                        </span>
                    </li>
                    <li>
                        <a className="flex items-center p-2">
                            <svg className="w-6 h-6 text-gray-400 transition duration-75 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 17.345a4.76 4.76 0 0 0 2.558 1.618c2.274.589 4.512-.446 4.999-2.31.487-1.866-1.273-3.9-3.546-4.49-2.273-.59-4.034-2.623-3.547-4.488.486-1.865 2.724-2.899 4.998-2.31.982.236 1.87.793 2.538 1.592m-3.879 12.171V21m0-18v2.2" />
                            </svg>
                        </a>
                    </li>
                </ul>
            </div>
        </div>

        <div className="mt-6 sm:mt-8 lg:mt-0 flex justify-center">
            <div className="animate-pulse">
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
            </div>
        </div>
    </>)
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

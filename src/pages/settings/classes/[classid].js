import { ClassService, FeesService, NumberConfigurationService, TimeTableService, UserService, StudentService, BillingService } from "@/services";
import { SmartDatePickerComponent, FeeStructureItemComponent, SubjectsComponent, TimeTableItemComponent, EstimateBillReceiptsComponent } from "@/shared/components";
import { useLoader, useToaster } from "@/shared/contexts";
import { FeeStructureHelper, TimeTableHelper } from "@/shared/extensions";
import { AddOrUpdateClassModal, AddOrUpdateFeeStructureModal, ConfigureTimeTableModal } from "@/shared/modals";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function ClassDetailsComponent() {

    let modalRef = useRef();

    const router = useRouter();
    const { classid } = router.query;
    const { data } = useSession();

    const [currentClass, setCurrentClass] = useState({ sections: [], subjects: [], feeStructures: [], timeTables: [] });
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [selectedClass, setSelectedClass] = useState(null);
    const [classTimeTables, setClassTimeTables] = useState([{ isTimeTableConfigured: false, sectionId: 0 }]);
    const [feeComponents, setFeeComponents] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTab, setSelectedTab] = useState('');
    const [shiftOverrides, setShiftOverrides] = useState([]);
    const [globalShifts, setGlobalShifts] = useState([]);
    const [shiftForm, setShiftForm] = useState({ shiftId: '', startTime: '', endTime: '', effectiveFrom: '', id: null });
    const [isShiftEditing, setIsShiftEditing] = useState(false);
    const [shiftLoading, setShiftLoading] = useState(false);
    const [shiftError, setShiftError] = useState(null);
    
    // Students tab state
    const [classStudents, setClassStudents] = useState([]);
    const [studentsLoading, setStudentsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const getClassTimeTables = () => {
        setIsDataLoading(true);
        Promise.all([ClassService.getClass(classid), TimeTableService.getTimeTables(classid), UserService.getAllUsersAsync()])
            .then(([classData, timeTableData, userData]) => {
                let timeTables = [];
                if (classData.sections.length == 0) {
                    timeTables.push(TimeTableHelper.buildClassTimeTable(classData, null, timeTableData, userData.map(u => { return { id: u.id, name: u.firstName } }), data.org.weekends));
                } else {
                    timeTables = classData.sections.map(section => {
                        return TimeTableHelper.buildClassTimeTable(classData, section, timeTableData, userData.map(u => { return { id: u.id, name: u.firstName } }), data.org.weekends);
                    })
                }

                classData.feeStructures = [];
                setCurrentClass(classData);
                setClassTimeTables(timeTables);
                setIsDataLoading(false);
                getFeeStructure(classData);
            }).catch(error => { });
    }

    const getFeeStructure = (classData) => {
        FeesService.getClassFeeStructuresAsync(classid).then(data => {
            setFeeComponents(data.feeComponents);
            const newClassData = FeeStructureHelper.buildFeeStructures([classData], data.feeComponents, data.feeStructures);
            setCurrentClass(newClassData[0]);
        }).catch(error => { })
    }

    const loadShiftOverrides = () => {
        if (!classid) return;
        setShiftLoading(true);
        Promise.all([
            ClassService.getClassShiftOverridesAsync(classid),
            ClassService.getAllStudentShiftsAsync()
        ]).then(([overrides, shifts]) => {
            setShiftOverrides(overrides);
            setGlobalShifts(shifts);
        }).finally(() => setShiftLoading(false));
    };

    const loadStudents = () => {
        if (!classid) return;
        setStudentsLoading(true);
        StudentService.getAllStudentsAsync(classid).then(data => {
            setClassStudents(data);
        }).catch(error => {
            console.error('Error loading students:', error);
        }).finally(() => setStudentsLoading(false));
    };

    useEffect(() => {
        if (classid) {
            getClassTimeTables();
            window.initFlowbite();
        }
    }, [classid])

    useEffect(() => {
        if (selectedTab === 'shift-override') {
            loadShiftOverrides();
        }
        if (selectedTab === 'students') {
            loadStudents();
        }
    }, [selectedTab, classid]);

    const handleShiftFormChange = (e) => {
        const { name, value } = e.target;
        setShiftForm(prev => ({ ...prev, [name]: value }));

        // Auto-fill start and end time when shift is selected
        if (name === 'shiftId' && value) {
            const selectedShift = globalShifts.find(shift => shift.id == value);
            if (selectedShift) {
                setShiftForm(prev => ({
                    ...prev,
                    [name]: value,
                    startTime: selectedShift.startTime,
                    endTime: selectedShift.endTime
                }));
            }
        }
    };

    const handleShiftSubmit = async (e) => {
        e.preventDefault();
        setShiftLoading(true);
        setShiftError(null);
        try {
            if (isShiftEditing && shiftForm.id) {
                await ClassService.updateClassShiftOverrideAsync(shiftForm.id, { ...shiftForm });
            } else {
                await ClassService.assignClassShiftOverrideAsync({ classId: classid, ...shiftForm });
            }
            setShiftForm({ shiftId: '', startTime: '', endTime: '', effectiveFrom: '', id: null });
            setIsShiftEditing(false);
            loadShiftOverrides();
        } catch (err) {
            setShiftError('Failed to save shift override');
        } finally {
            setShiftLoading(false);
        }
    };

    const handleShiftEdit = (override) => {
        setShiftForm({ ...override });
        setIsShiftEditing(true);
    };

    const handleShiftDelete = async (id) => {
        setShiftLoading(true);
        setShiftError(null);
        try {
            await ClassService.deleteClassShiftOverrideAsync(id);
            loadShiftOverrides();
        } catch (err) {
            setShiftError('Failed to delete shift override');
        } finally {
            setShiftLoading(false);
        }
    };

    const handleShiftCancel = () => {
        setShiftForm({ shiftId: '', startTime: '', endTime: '', effectiveFrom: '', id: null });
        setIsShiftEditing(false);
    };

    const openModal = (id, cls) => {
        if (id == 'configureTimeTableModal')
            setSelectedClass(cls)
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            onHide: () => {
                modalRef.current = null;
                setIsModalOpen(false);
            },
            onShow: () => {
                setIsModalOpen(true);
            },
            onToggle: () => {
                console.log('modal has been toggled');
            }
        }

        modalRef.current = new Modal(modalElement, modalOptions);

        modalRef.current.show();
    }

    const closeModal = () => {
        if (modalRef.current) {
            setSelectedClass(null);
            modalRef.current.hide();
            modalRef.current = null;
        }
    }

    const setClassSubjects = (subjects) => {
        setCurrentClass((prev) => ({ ...prev, subjects: subjects }));
    }

    return (
        <>
            <section className="bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 min-h-screen">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-6 py-6">
                    {/* Header Card */}
                    <div className="mb-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h1 className="text-3xl font-bold text-white mb-1">{currentClass.name}</h1>
                                    <p className="text-blue-100 text-base">Class Management Dashboard</p>
                                </div>
                                <button 
                                    onClick={() => { openModal("addOrUpdateClassModal"); }}
                                    className="p-2.5 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all duration-200 backdrop-blur-sm border border-white/30"
                                >
                                    <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        
                        {/* Metrics Grid */}
                        <div className="p-6">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-lg border border-blue-100 dark:border-gray-600">
                                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                                        <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                                        </svg>
                                    </div>
                                    <p className="font-bold text-2xl text-gray-900 dark:text-white mb-1">{currentClass.sections.length}</p>
                                    <p className="text-gray-600 dark:text-gray-300 font-medium text-sm">Sections</p>
                                </div>
                                <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-700 dark:to-gray-600 rounded-lg border border-green-100 dark:border-gray-600">
                                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                                        <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                        </svg>
                                    </div>
                                    <p className="font-bold text-2xl text-gray-900 dark:text-white mb-1">{currentClass.noOfPeriods}</p>
                                    <p className="text-gray-600 dark:text-gray-300 font-medium text-sm">Periods</p>
                                </div>
                                <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-700 dark:to-gray-600 rounded-lg border border-purple-100 dark:border-gray-600">
                                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                                        <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                                        </svg>
                                    </div>
                                    <p className="font-bold text-2xl text-gray-900 dark:text-white mb-1">{currentClass.subjects.length}</p>
                                    <p className="text-gray-600 dark:text-gray-300 font-medium text-sm">Subjects</p>
                                </div>
                                <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-700 dark:to-gray-600 rounded-lg border border-orange-100 dark:border-gray-600">
                                    <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                                        <svg className="w-5 h-5 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                        </svg>
                                    </div>
                                    <p className="font-bold text-2xl text-gray-900 dark:text-white mb-1">{classStudents.length}</p>
                                    <p className="text-gray-600 dark:text-gray-300 font-medium text-sm">Students</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                        {/* Tab Navigation */}
                        <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                            <div className="px-6">
                                <ul className="flex flex-wrap -mb-px text-sm font-medium text-center" id="default-tab" data-tabs-toggle="#default-tab-content" role="tablist">
                                    <li className="me-2" role="presentation">
                                        <button className="inline-block p-3 border-b-2 rounded-t-lg transition-all duration-200 hover:text-blue-600 hover:border-blue-600" id="time-table-tab" data-tabs-target="#time-table" type="button" role="tab" aria-controls="time-table" aria-selected="false">
                                            <div className="flex items-center space-x-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                                </svg>
                                                <span>Time Table</span>
                                            </div>
                                        </button>
                                    </li>
                                    <li className="me-2" role="presentation" onClick={() => setSelectedTab('subjects')}>
                                        <button className="inline-block p-3 border-b-2 rounded-t-lg transition-all duration-200 hover:text-blue-600 hover:border-blue-600" id="subject-tab" data-tabs-target="#subject" type="button" role="tab" aria-controls="subject" aria-selected="false">
                                            <div className="flex items-center space-x-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                                                </svg>
                                                <span>Subjects</span>
                                            </div>
                                        </button>
                                    </li>
                                    <li className="me-2" role="presentation">
                                        <button className="inline-block p-3 border-b-2 rounded-t-lg transition-all duration-200 hover:text-blue-600 hover:border-blue-600" id="fee-structure-tab" data-tabs-target="#fee-structure" type="button" role="tab" aria-controls="fee-structure" aria-selected="false">
                                            <div className="flex items-center space-x-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path>
                                                </svg>
                                                <span>Fee Structure</span>
                                            </div>
                                        </button>
                                    </li>
                                    <li className="me-2" role="presentation" onClick={() => setSelectedTab('roll-number-configuration')}>
                                        <button className="inline-block p-3 border-b-2 rounded-t-lg transition-all duration-200 hover:text-blue-600 hover:border-blue-600" id="roll-number-configuration-tab" data-tabs-target="#roll-number-configuration" type="button" role="tab" aria-controls="roll-number-configuration" aria-selected="false">
                                            <div className="flex items-center space-x-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                                                </svg>
                                                <span>Roll No. Config</span>
                                            </div>
                                        </button>
                                    </li>
                                    <li className="me-2" role="presentation" onClick={() => setSelectedTab('shift-override')}>
                                        <button className="inline-block p-3 border-b-2 rounded-t-lg transition-all duration-200 hover:text-blue-600 hover:border-blue-600" id="shift-override-tab" data-tabs-target="#shift-override" type="button" role="tab" aria-controls="shift-override" aria-selected="false">
                                            <div className="flex items-center space-x-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                                </svg>
                                                <span>Class Shift</span>
                                            </div>
                                        </button>
                                    </li>
                                    <li className="me-2" role="presentation" onClick={() => setSelectedTab('students')}>
                                        <button className="inline-block p-3 border-b-2 rounded-t-lg transition-all duration-200 hover:text-blue-600 hover:border-blue-600" id="students-tab" data-tabs-target="#students" type="button" role="tab" aria-controls="students" aria-selected="false">
                                            <div className="flex items-center space-x-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                                </svg>
                                                <span>Students</span>
                                            </div>
                                        </button>
                                    </li>
                                    <li className="me-2" role="presentation" onClick={() => setSelectedTab('bulk-estimate-print')}>
                                        <button className="inline-block p-3 border-b-2 rounded-t-lg transition-all duration-200 hover:text-blue-600 hover:border-blue-600" id="bulk-estimate-print-tab" data-tabs-target="#bulk-estimate-print" type="button" role="tab" aria-controls="bulk-estimate-print" aria-selected="false">
                                            <div className="flex items-center space-x-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                                </svg>
                                                <span>Bulk Estimate Print</span>
                                            </div>
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Tab Content */}
                        <div id="default-tab-content" className="p-6">
                            <div className="hidden" id="time-table" role="tabpanel" aria-labelledby="time-table-tab">
                                <div className="mb-4">
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center">
                                        <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                        </svg>
                                        Class Time Table
                                    </h2>
                                </div>
                                {classTimeTables.map((classTimeTable, index) =>
                                    <div key={index} className="mb-4">
                                        <TimeTableItemComponent key={classTimeTable.sectionId} selectedClass={classTimeTable} openModal={openModal} />
                                    </div>
                                )}
                            </div>
                            <div className="hidden" id="subject" role="tabpanel" aria-labelledby="subject-tab">
                                <SubjectsComponent subjects={currentClass.subjects} showTitle={true} openModal={openModal} />
                            </div>
                            <div className="hidden" id="fee-structure" role="tabpanel" aria-labelledby="fee-structure-tab">
                                <FeeStructureItemComponent selectedClass={currentClass} openModal={openModal} showTitle={true} />
                            </div>
                            <div className="hidden" id="roll-number-configuration" role="tabpanel" aria-labelledby="roll-number-configuration-tab">
                                <RollNumberConfigurationComponent classId={classid} selectedTab={selectedTab} />
                            </div>
                            <div className="hidden" id="shift-override" role="tabpanel" aria-labelledby="shift-override-tab">
                                <div className="mb-4">
                                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center">
                                        <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                        </svg>
                                        Class Shift Override
                                    </h2>
                                </div>
                              
                                {/* Current Shift Information */}
                                {shiftOverrides.length === 0 && globalShifts.length > 0 && (
                                    <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-700/50 rounded-lg">
                                        <div className="flex items-center mb-2">
                                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mr-2">
                                                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                                </svg>
                                            </div>
                                            <span className="text-blue-800 dark:text-blue-200 font-semibold text-base">Currently using Global Student Shift</span>
                                        </div>
                                        <div className="text-blue-700 dark:text-blue-300">
                                            {globalShifts.map((shift, index) => (
                                                <div key={shift.id} className="mt-2 p-2 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                                                    <span className="font-medium">{shift.name}:</span> {shift.startTime} - {shift.endTime}
                                                    {shift.effectiveFrom && <span className="ml-2 text-xs opacity-75">(Effective from {shift.effectiveFrom})</span>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                <form onSubmit={handleShiftSubmit} className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Shift</label>
                                            <select name="shiftId" value={shiftForm.shiftId} onChange={handleShiftFormChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all duration-200" required>
                                                <option value="">Select shift</option>
                                                {globalShifts.map(shift => <option key={shift.id} value={shift.id}>{shift.name} ({shift.startTime} - {shift.endTime})</option>)}
                                            </select>
                                        </div>
                                        <div>
                                        <div class="relative">
                                            <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                                                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input type="time" name="startTime" value={shiftForm.startTime} onChange={handleShiftFormChange} className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                                        </div>
                                    </div>
                                    <div>
                                        <div class="relative">
                                            <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                                                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input type="time" name="endTime" value={shiftForm.endTime} onChange={handleShiftFormChange} className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                                        </div>
                                    </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Effective From</label>
                                        <SmartDatePickerComponent
                                            id="effectiveFrom"
                                            name="effectiveFrom"
                                            value={shiftForm.effectiveFrom}
                                            onChange={handleShiftFormChange}
                                            className="w-full"
                                            placeholder="Select effective date"
                                            required
                                        />
                                        </div>
                                        <div className="flex space-x-2">
                                            <button type="submit" className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                                                {isShiftEditing ? 'Update' : 'Assign'} Shift
                                            </button>
                                            {isShiftEditing && (
                                                <button type="button" onClick={handleShiftCancel} className="px-3 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-all duration-200">
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </form>
                                
                                {shiftError && (
                                    <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 rounded-lg text-red-600 dark:text-red-400">
                                        {shiftError}
                                    </div>
                                )}
                                
                                <div className="overflow-hidden rounded-lg shadow-lg border border-gray-200 dark:border-gray-600">
                                    <table className="w-full text-sm text-left text-gray-700 dark:text-gray-200">
                                        <thead className="text-xs text-white uppercase bg-gradient-to-r from-blue-600 to-indigo-600">
                                            <tr>
                                                <th className="px-4 py-3 font-semibold">Shift</th>
                                                <th className="px-4 py-3 font-semibold">Start Time</th>
                                                <th className="px-4 py-3 font-semibold">End Time</th>
                                                <th className="px-4 py-3 font-semibold">Effective From</th>
                                                <th className="px-4 py-3 font-semibold">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800">
                                            {shiftLoading ? (
                                                <tr><td colSpan={5} className="text-center py-8 text-gray-500 dark:text-gray-400">Loading...</td></tr>
                                            ) : shiftOverrides.length === 0 ? (
                                                <tr><td colSpan={5} className="text-center py-8 text-gray-400 dark:text-gray-500">No shift overrides found.</td></tr>
                                            ) : shiftOverrides.map((override) => {
                                                const shift = globalShifts.find(s => s.id == override.shiftId);
                                                return (
                                                    <tr key={override.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                                                        <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">{shift ? shift.name : override.shiftId}</td>
                                                        <td className="px-4 py-3">{override.startTime}</td>
                                                        <td className="px-4 py-3">{override.endTime}</td>
                                                        <td className="px-4 py-3">{override.effectiveFrom}</td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex space-x-2">
                                                                <button onClick={() => handleShiftEdit(override)} className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium transition-colors duration-200">
                                                                    Edit
                                                                </button>
                                                                <button onClick={() => handleShiftDelete(override.id)} className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-medium transition-colors duration-200">
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div className="hidden" id="students" role="tabpanel" aria-labelledby="students-tab">
                                <StudentsComponent classId={classid} students={classStudents} studentsLoading={studentsLoading} />
                            </div>
                            <div className="hidden" id="bulk-estimate-print" role="tabpanel" aria-labelledby="bulk-estimate-print-tab">
                                <BulkEstimatePrintComponent classId={classid} className={currentClass.name} />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            {currentClass && <ConfigureTimeTableModal ref={modalRef} selectedClass={selectedClass} fetchData={getClassTimeTables} closeModal={closeModal} />}
            {currentClass && <AddOrUpdateClassModal ref={modalRef} selectedClass={currentClass} fetchData={getClassTimeTables} closeModal={closeModal} isModalOpen={isModalOpen} />}
            {(currentClass && feeComponents && feeComponents.length > 0) && <AddOrUpdateFeeStructureModal ref={modalRef} selectedClass={currentClass} feeComponents={feeComponents} fetchData={getClassTimeTables} closeModal={closeModal} isVisible={isModalOpen} />}
            {currentClass && <AddOrUpdateSubjectsModal ref={modalRef} classId={classid} closeModal={closeModal} setClassSubjects={setClassSubjects} />}
        </>
    )
}

function RollNumberConfigurationComponent({ classId, selectedTab }) {

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();

    const [rollNumberConfiguration, setRollNumberConfiguration] = useState({ classId: classId, prefix: "", suffix: "", startingNumber: "", lastUsedNumber: "" });
    const [isEdit, setIsEdit] = useState(false);

    useEffect(() => {
        if (classId && selectedTab == 'roll-number-configuration') {
            NumberConfigurationService.getRollNumberConfigurationAsync(classId).then(data => {
                if (data)
                    setRollNumberConfiguration(data);
            }).catch(err => { })
        }
    }, [classId, selectedTab])

    const handleRollNumberConfigurationInputChange = (e) => {
        const { name, value } = e.target;
        setRollNumberConfiguration((prev) => ({ ...prev, [name]: value }));
    }

    const saveOrUpdateRollNumberConfiguration = async () => {
        showLoader();
        if (rollNumberConfiguration.id) {
            NumberConfigurationService.updateRollNumberConfigurationAsync(rollNumberConfiguration.id, rollNumberConfiguration).then(data => {
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration updated successfully");
            }).catch(error => { })
        } else {
            NumberConfigurationService.saveRollNumberConfigurationAsync(rollNumberConfiguration).then(data => {
                setRollNumberConfiguration((prev) => ({ ...prev, id: data }));
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration added successfully");
            }).catch(error => { })
        }
    }

    return (
        <div className="space-y-4">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mr-2">
                        <svg className="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Roll Number Configuration</h2>
                </div>
                
                {!isEdit && (
                    <button 
                        onClick={() => setIsEdit(true)}
                        className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 font-medium shadow-lg"
                    >
                        <svg className="w-3 h-3 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                        </svg>
                        Edit Configuration
                    </button>
                )}
            </div>

            {/* Configuration Card */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 overflow-hidden">
                {!isEdit ? (
                    /* View Mode */
                    <div className="p-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-100 dark:border-blue-700/50">
                                <div className="flex items-center mb-2">
                                    <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mr-2">
                                        <svg className="w-3 h-3 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                                        </svg>
                                    </div>
                                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Prefix</span>
                                </div>
                                <p className="text-xl font-bold text-blue-800 dark:text-blue-200">
                                    {rollNumberConfiguration.prefix || 'Not Set'}
                                </p>
                            </div>
                            
                            <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg border border-green-100 dark:border-green-700/50">
                                <div className="flex items-center mb-2">
                                    <div className="w-6 h-6 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center mr-2">
                                        <svg className="w-3 h-3 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                                        </svg>
                                    </div>
                                    <span className="text-xs font-medium text-green-600 dark:text-green-400">Suffix</span>
                                </div>
                                <p className="text-xl font-bold text-green-800 dark:text-green-200">
                                    {rollNumberConfiguration.suffix || 'Not Set'}
                                </p>
                            </div>
                            
                            <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-100 dark:border-purple-700/50">
                                <div className="flex items-center mb-2">
                                    <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center mr-2">
                                        <svg className="w-3 h-3 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                                        </svg>
                                    </div>
                                    <span className="text-xs font-medium text-purple-600 dark:text-purple-400">Starting Number</span>
                                </div>
                                <p className="text-xl font-bold text-purple-800 dark:text-purple-200">
                                    {rollNumberConfiguration.startingNumber || 'Not Set'}
                                </p>
                            </div>
                            
                            <div className="p-4 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-lg border border-orange-100 dark:border-orange-700/50">
                                <div className="flex items-center mb-2">
                                    <div className="w-6 h-6 bg-orange-100 dark:bg-orange-900/50 rounded-full flex items-center justify-center mr-2">
                                        <svg className="w-3 h-3 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                                        </svg>
                                    </div>
                                    <span className="text-xs font-medium text-orange-600 dark:text-orange-400">Last Used Number</span>
                                </div>
                                <p className="text-xl font-bold text-orange-800 dark:text-orange-200">
                                    {rollNumberConfiguration.lastUsedNumber || 'Not Set'}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Edit Mode */
                    <div className="p-6">
                        <div className="grid gap-4 sm:grid-cols-2 mb-6">
                            <div>
                                <label htmlFor="prefix" className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                    <div className="flex items-center">
                                        <svg className="w-3 h-3 text-blue-600 dark:text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                                        </svg>
                                        Prefix
                                    </div>
                                </label>
                                <input 
                                    type="text" 
                                    name="prefix" 
                                    id="prefix" 
                                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-blue-500 transition-all duration-200" 
                                    placeholder="Roll number prefix" 
                                    required 
                                    value={rollNumberConfiguration.prefix} 
                                    onChange={handleRollNumberConfigurationInputChange} 
                                />
                            </div>
                            
                            <div>
                                <label htmlFor="suffix" className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                    <div className="flex items-center">
                                        <svg className="w-3 h-3 text-green-600 dark:text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                                        </svg>
                                        Suffix
                                    </div>
                                </label>
                                <input 
                                    type="text" 
                                    name="suffix" 
                                    id="suffix" 
                                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-green-500 transition-all duration-200" 
                                    placeholder="Roll number suffix" 
                                    required 
                                    value={rollNumberConfiguration.suffix} 
                                    onChange={handleRollNumberConfigurationInputChange} 
                                />
                            </div>
                            
                            <div>
                                <label htmlFor="startingNumber" className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                    <div className="flex items-center">
                                        <svg className="w-3 h-3 text-purple-600 dark:text-purple-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                                        </svg>
                                        Starting Number
                                    </div>
                                </label>
                                <input 
                                    type="number" 
                                    name="startingNumber" 
                                    id="startingNumber" 
                                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-purple-500 transition-all duration-200" 
                                    placeholder="Roll number starting number" 
                                    required 
                                    value={rollNumberConfiguration.startingNumber} 
                                    onChange={handleRollNumberConfigurationInputChange} 
                                />
                            </div>
                            
                            <div>
                                <label htmlFor="lastUsedNumber" className="block mb-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                    <div className="flex items-center">
                                        <svg className="w-3 h-3 text-orange-600 dark:text-orange-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                                        </svg>
                                        Last Used Number
                                    </div>
                                </label>
                                <input 
                                    type="text" 
                                    name="lastUsedNumber" 
                                    id="lastUsedNumber" 
                                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-orange-500 transition-all duration-200" 
                                    placeholder="Last used roll number" 
                                    readOnly 
                                    value={rollNumberConfiguration.lastUsedNumber} 
                                />
                            </div>
                        </div>
                        
                        <div className="flex justify-end space-x-2">
                            <button 
                                onClick={() => setIsEdit(false)} 
                                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-all duration-200 font-medium"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={saveOrUpdateRollNumberConfiguration} 
                                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 font-medium shadow-lg"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function AddOrUpdateSubjectsModal({ classId, closeModal, setClassSubjects }) {

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();
    const [subjects, setSubjects] = useState([]);

    useEffect(() => {
        if (classId) {
            ClassService.getSubjectsAsync(classId).then(data => {
                if (data)
                    setSubjects(data);
                else
                    setSubjects([]);
            }).catch(error => { });
        }
    }, [classId]);

    const addSubject = () => {
        const updatedSubjects = [...subjects, { name: "", bookName: "", bookPublication: "" }];
        setSubjects(updatedSubjects);
    };

    const removeSubject = (index) => {
        const updatedSubjects = [...subjects];
        updatedSubjects.splice(index, 1);
        setSubjects(updatedSubjects);
    };

    const handleSubjectChange = (index, target) => {
        const { name, value } = target;
        const updatedSubjects = [...subjects];
        updatedSubjects[index][name] = value ? value : null;
        setSubjects(updatedSubjects)
    };

    const saveOrUpdateSubjects = async () => {
        showLoader();
        ClassService.updateSubjectsAsync(classId, subjects).then(() => {
            hideLoader();
            closeModal();
            showToaster("success", "Subjects added successfully");
            setClassSubjects(subjects)
        }).catch(error => { })
    }

    return (
        <>
            {/* <!-- Main modal --> */}
            <div id="addOrUpdateSubjectsModal" tabIndex="-1" role="dialog" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
                <div className="relative p-4 w-full max-w-2xl h-full">
                    {/* <!-- Modal content --> */}
                    <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                        {/* <!-- Modal header --> */}
                        <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Configure subjects
                            </h3>
                            <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        {/* <!-- Modal body --> */}
                        <div>
                            <div className="grid gap-4 mb-8 sm:grid-cols-2">
                                <div className="sm:col-span-2 grid gap-2 mt-2">
                                    {subjects.map((sub, index) =>
                                        <div key={index} className="sm:col-span-2 flex items-center gap-4">
                                            <input type="text" name="name" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Subject name" required="" value={sub.name} onChange={(e) => handleSubjectChange(index, e.target)} />
                                            <input type="text" name="bookName" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Book name" required="" value={sub.bookName} onChange={(e) => handleSubjectChange(index, e.target)} />
                                            <input type="text" name="bookPublication" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Publication" required="" value={sub.bookPublication} onChange={(e) => handleSubjectChange(index, e.target)} />
                                            <span className="text-sm text-red-600 dark:hover:text-white">
                                                <svg onClick={() => removeSubject(index)} className="me-1.5 h-4 w-4 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"></path>
                                                </svg>
                                            </span>
                                        </div>
                                    )}
                                    <a className="text-sm font-medium text-primary-600 dark:text-primary-500 mt-3 cursor-pointer" onClick={addSubject}>+ Add New</a>
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button onClick={saveOrUpdateSubjects} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

function StudentsComponent({ classId, students, studentsLoading }) {

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();

    const [searchTerm, setSearchTerm] = useState('');

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const filteredStudents = students.filter(student =>
        student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (student.rollNumber && student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-4">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mr-2">
                        <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Students in Class</h2>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2">
                    <Link href={`/students?classId=${classId}`} passHref>
                        <button className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium shadow-lg">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                            </svg>
                            View All Students
                        </button>
                    </Link>
                    
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"></path>
                            </svg>
                        </div>
                        <input 
                            type="text" 
                            value={searchTerm} 
                            onChange={handleSearchChange} 
                            className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-all duration-200" 
                            placeholder="Search students by name or roll number..." 
                        />
                    </div>
                </div>
            </div>

            {/* Stats Card */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-700/50">
                    <div className="flex items-center">
                        <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mr-2">
                            <svg className="w-3 h-3 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Total Students</p>
                            <p className="text-xl font-bold text-blue-800 dark:text-blue-200">{students.length}</p>
                        </div>
                    </div>
                </div>
                

                
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-3 rounded-lg border border-purple-100 dark:border-purple-700/50">
                    <div className="flex items-center">
                        <div className="w-6 h-6 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center mr-2">
                            <svg className="w-3 h-3 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs text-purple-600 dark:text-purple-400 font-medium">Search Results</p>
                            <p className="text-xl font-bold text-purple-800 dark:text-purple-200">{filteredStudents.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Students Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-700 dark:text-gray-200">
                        <thead className="text-xs text-white uppercase bg-gradient-to-r from-blue-600 to-indigo-600">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Roll No.</th>
                                <th className="px-4 py-3 font-semibold">First Name</th>
                                <th className="px-4 py-3 font-semibold">Last Name</th>
                                <th className="px-4 py-3 font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800">
                            {studentsLoading ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-12">
                                        <div className="flex flex-col items-center space-y-2">
                                            <div className="w-6 h-6 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                                            <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Loading students...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-12">
                                        <div className="flex flex-col items-center space-y-2">
                                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                                <svg className="w-6 h-6 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                                </svg>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">
                                                    {searchTerm ? 'No students found matching your search.' : 'No students found in this class.'}
                                                </p>
                                                {searchTerm && (
                                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                                        Try adjusting your search terms.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredStudents.map((student) => (
                                <tr key={student.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                                    <td className="px-4 py-3">
                                        <span className="font-medium text-gray-900 dark:text-white text-sm">
                                            {student.rollNumber ?? student.regNo ?? 'N/A'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white text-sm">{student.firstName}</td>
                                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white text-sm">{student.lastName}</td>
                                    <td className="px-4 py-3">
                                        <Link href={`/students/${student.id}`} passHref>
                                            <button className="inline-flex items-center px-2 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all duration-200 font-medium text-sm">
                                                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                                                </svg>
                                                View Profile
                                            </button>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function BulkEstimatePrintComponent({ classId, className }) {
    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();

    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showPrintPreview, setShowPrintPreview] = useState(false);
    const [currentStudentIndex, setCurrentStudentIndex] = useState(0);
    const [filteringStudents, setFilteringStudents] = useState(false);
    const [currentEstimateData, setCurrentEstimateData] = useState(null);
    const [estimateLoading, setEstimateLoading] = useState(false);

    useEffect(() => {
        if (classId) {
            loadStudentsByClass(classId);
        }
    }, [classId]);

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
                                estimatedAmount: estimate.totalAmount || 0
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
        if (!confirm('This will regenerate fee estimates for all students in this class. This action cannot be undone. Continue?')) {
            return;
        }

        setFilteringStudents(true);
        try {
            const result = await BillingService.regenerateClassFeeEstimatesAsync(classId);
            console.log('Regeneration result:', result);
            
            if (result && result.successCount !== undefined) {
                showToaster("success", `Successfully regenerated estimates for ${result.successCount} students. ${result.errorCount > 0 ? `${result.errorCount} students had errors.` : ''}`);
                
                // Refresh the students list to show updated estimates
                await loadStudentsByClass(classId);
            } else {
                console.error('Unexpected result format:', result);
                showToaster("error", "Received unexpected response from server. Please check console for details.");
            }
        } catch (error) {
            console.error('Error regenerating estimates:', error);
            showToaster("error", `Failed to regenerate estimates: ${error.message || 'Unknown error'}`);
        } finally {
            setFilteringStudents(false);
        }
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

    const getExcludedStudentsCount = () => {
        return students.length - filteredStudents.length;
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex items-center">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mr-2">
                    <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Bulk Estimate Print</h2>
            </div>

            {!showPrintPreview ? (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    {/* Students List */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                    Students in {className} with Fee Estimates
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
                                <span>Regenerate All Estimates</span>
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
                            {getCurrentStudent()?.firstName} {getCurrentStudent()?.lastName} - {className}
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
                                    className: className || 'Class Name',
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
                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
                            >
                                Print Current
                            </button>
                            <button
                                onClick={nextStudent}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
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
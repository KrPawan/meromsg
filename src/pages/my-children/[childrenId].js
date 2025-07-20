import { AssignmentService, ClassService, FeesService, StudentService, TimeTableService, UserService } from '@/services';
import { FeeStructureItemComponent, SubjectsComponent, TimeTableItemComponent } from '@/shared/components';
import { FeeStructureHelper, TimeTableHelper } from '@/shared/extensions';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';

export default function MyChildrenDetails() {

    const modalRef = useRef();
    const router = useRouter();
    const { data } = useSession();
    const { childrenId } = router.query;

    const [currentStudent, setCurrentStudent] = useState(null);
    const [currentClass, setCurrentClass] = useState({ sections: [], subjects: [], feeStructures: [], timeTables: [] });
    const [classTimeTables, setClassTimeTables] = useState([{ isTimeTableConfigured: false, sectionId: 0 }]);
    const [feeComponents, setFeeComponents] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [assignmentsLoading, setAssignmentsLoading] = useState(false);

    const fetchStudent = async () => {
        StudentService.getStudentsAsync(childrenId).then(data => {
            setCurrentStudent(data);
            getClassTimeTables(data.classId);
            loadAssignments(data.classId, data.sectionId);
        }).catch(err => { });
    };

    const getClassTimeTables = (classId) => {
        Promise.all([ClassService.getClass(classId), TimeTableService.getTimeTables(classId), UserService.getAllUsersAsync()])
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
                getFeeStructure(classId, classData);
            }).catch(error => { });
    }

    const getFeeStructure = (classId, classData) => {
        FeesService.getClassFeeStructuresAsync(classId).then(data => {
            setFeeComponents(data.feeComponents);
            const newClassData = FeeStructureHelper.buildFeeStructures([classData], data.feeComponents, data.feeStructures);
            setCurrentClass(newClassData[0]);
        }).catch(error => { })
    }

    const loadAssignments = async (classId, sectionId = null) => {
        setAssignmentsLoading(true);
        try {
            const data = await AssignmentService.getAssignmentByClass(classId, sectionId);
            setAssignments(data || []);
        } catch (error) {
            console.error('Failed to load assignments:', error);
        } finally {
            setAssignmentsLoading(false);
        }
    };

    useEffect(() => {
        if (childrenId)
            fetchStudent();
    }, [childrenId]);

    const showModal = (id) => {
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            onHide: () => {
                modalRef.current = null;
                setIsPopupOpen(false);
            },
            onShow: () => {
                setIsPopupOpen(true);
            },
            onToggle: () => {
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

    return (
        <div>
            <section className="bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 min-h-screen py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 relative shadow-2xl sm:rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-700">
                        <div className="lg:grid lg:gap-8 xl:gap-16 py-8">
                            {currentStudent && <StudentProfile currentStudent={currentStudent} showModal={showModal} classTimeTables={classTimeTables} currentClass={currentClass} assignments={assignments} assignmentsLoading={assignmentsLoading} />}
                            {!currentStudent && <StudentProfileShimmer />}
                        </div>
                    </div>
                </div>
            </section>
            {/*{currentStudent && <StudentFeePaymentModal classId={currentStudent.classId} studentId={childrenId} closeModal={closeModal} />}*/}
        </div>
    )
}

function StudentProfile({ currentStudent, showModal, classTimeTables, currentClass, assignments, assignmentsLoading }) {

    useEffect(() => {
        window.initFlowbite();
    }, [])

    return (<>
        <div className="shrink-0 max-w-md lg:max-w-lg mx-auto">
            <div className="text-center text-gray-500 dark:text-gray-400">
                <div className="relative inline-block mb-6">
                    <svg className="mx-auto w-32 h-32 text-gray-300 dark:text-gray-600" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                    </svg>
                    <span className="absolute bottom-2 right-2 block w-6 h-6 bg-green-400 border-4 border-white dark:border-gray-800 rounded-full"></span>
                </div>
                <h3 className="mb-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                    <span>{currentStudent.firstName} {currentStudent.lastName}</span>
                </h3>
                <p className="text-lg text-gray-600 dark:text-gray-300 font-medium">{currentStudent.className}</p>
            </div>
        </div>

        <div className="p-8">
            <div className="mb-8 border-b border-gray-200 dark:border-gray-700">
                <ul className="flex flex-wrap -mb-px text-sm font-medium text-center" id="default-tab" data-tabs-toggle="#default-tab-content" role="tablist">
                    <li className="me-2" role="presentation">
                        <button className="inline-block p-4 border-b-2 border-transparent rounded-t-lg hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300 transition-colors duration-200" id="profile-tab" data-tabs-target="#profile" type="button" role="tab" aria-controls="profile" aria-selected="false">Profile</button>
                    </li>
                    <li className="me-2" role="presentation">
                        <button className="inline-block p-4 border-b-2 border-transparent rounded-t-lg hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300 transition-colors duration-200" id="time-table-tab" data-tabs-target="#time-table" type="button" role="tab" aria-controls="time-table" aria-selected="false">Time table</button>
                    </li>
                    <li className="me-2" role="presentation">
                        <button className="inline-block p-4 border-b-2 border-transparent rounded-t-lg hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300 transition-colors duration-200" id="subjects-tab" data-tabs-target="#subjects" type="button" role="tab" aria-controls="subjects" aria-selected="false">Subjects</button>
                    </li>
                    <li className="me-2" role="presentation">
                        <button className="inline-block p-4 border-b-2 border-transparent rounded-t-lg hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300 transition-colors duration-200" id="assignments-tab" data-tabs-target="#assignments" type="button" role="tab" aria-controls="assignments" aria-selected="false">Assignments</button>
                    </li>
                    <li role="presentation">
                        <button className="inline-block p-4 border-b-2 border-transparent rounded-t-lg hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300 transition-colors duration-200" id="fee-structure-tab" data-tabs-target="#fee-structure" type="button" role="tab" aria-controls="fee-structure" aria-selected="false">Fee structure</button>
                    </li>
                </ul>
            </div>
            <div id="default-tab-content">
                <div className="hidden" id="profile" role="tabpanel" aria-labelledby="profile-tab">
                    <div className="mb-8 bg-white dark:bg-gray-700 shadow-lg w-full p-8 font-medium text-gray-500 border border-gray-200 rounded-2xl dark:border-gray-600 dark:text-gray-400">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-3">
                                <p className="text-gray-600 dark:text-gray-300">
                                    <span className="font-semibold text-gray-900 dark:text-white">Roll no:</span> {currentStudent.regNo}
                                </p>
                                <p className="text-gray-600 dark:text-gray-300">
                                    <span className="font-semibold text-gray-900 dark:text-white">Admission no:</span> {currentStudent.admissionNumber}
                                </p>
                                <p className="text-gray-600 dark:text-gray-300">
                                    <span className="font-semibold text-gray-900 dark:text-white">Class:</span> {currentStudent.className}
                                </p>
                                {currentStudent.sectionName &&
                                    <p className="text-gray-600 dark:text-gray-300">
                                        <span className="font-semibold text-gray-900 dark:text-white">Section:</span> {currentStudent.sectionName}
                                    </p>
                                }
                            </div>
                            <div className="space-y-3">
                                <p className="text-gray-600 dark:text-gray-300">
                                    <span className="font-semibold text-gray-900 dark:text-white">Parent name:</span> {currentStudent.parent.firstName} {currentStudent.parent.lastName}
                                </p>
                                {currentStudent.emergencyContact &&
                                    <p className="text-gray-600 dark:text-gray-300">
                                        <span className="font-semibold text-gray-900 dark:text-white">Emergency contact:</span> {currentStudent.emergencyContact}
                                    </p>
                                }
                                {currentStudent.currentAddress &&
                                    <p className="text-gray-600 dark:text-gray-300">
                                        <span className="font-semibold text-gray-900 dark:text-white">Current address:</span> {currentStudent.currentAddress}
                                    </p>
                                }
                                {currentStudent.permanentAddress &&
                                    <p className="text-gray-600 dark:text-gray-300">
                                        <span className="font-semibold text-gray-900 dark:text-white">Permanent address:</span> {currentStudent.permanentAddress}
                                    </p>
                                }
                            </div>
                        </div>
                    </div>
                </div>
                <div className="hidden" id="time-table" role="tabpanel" aria-labelledby="time-table-tab">
                    {classTimeTables.map((classTimeTable, index) =>
                        <div key={index} className="mb-6">
                            <TimeTableItemComponent key={classTimeTable.sectionId} selectedClass={classTimeTable} openModal={showModal} />
                        </div>
                    )}
                </div>
                <div className="hidden" id="subjects" role="tabpanel" aria-labelledby="subjects-tab">
                    <SubjectsComponent subjects={currentClass.subjects} />
                </div>
                <div className="hidden" id="assignments" role="tabpanel" aria-labelledby="assignments-tab">
                    <AssignmentsComponent assignments={assignments} loading={assignmentsLoading} />
                </div>
                <div className="hidden" id="fee-structure" role="tabpanel" aria-labelledby="fee-structure">
                    <FeeStructureItemComponent selectedClass={currentClass} openModal={showModal} />
                </div>
            </div>
        </div>

    </>)
}

function AssignmentsComponent({ assignments, loading }) {
    const getStatusBadge = (status) => {
        const statusConfig = {
            active: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', text: 'Active' },
            completed: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', text: 'Completed' },
            cancelled: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', text: 'Cancelled' }
        };
        const config = statusConfig[status] || statusConfig.active;
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
                {config.text}
            </span>
        );
    };

    const getSubjectName = (subjectId) => {
        // This would need to be passed from parent or fetched separately
        return `Subject ${subjectId}`;
    };

    const getFacultyName = (facultyId) => {
        // This would need to be passed from parent or fetched separately
        return `Faculty ${facultyId}`;
    };

    if (loading) {
        return (
            <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-500 dark:text-gray-400">Loading assignments...</p>
            </div>
        );
    }

    if (assignments.length === 0) {
        return (
            <div className="text-center py-8">
                <div className="text-gray-400 dark:text-gray-500 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <p className="text-gray-500 dark:text-gray-400">No assignments found.</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Assignments for this class will appear here.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Class Assignments
                </h3>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {assignments.length} assignment{assignments.length !== 1 ? 's' : ''} found
                </span>
            </div>

            <div className="grid gap-4">
                {assignments.map((assignment) => (
                    <div
                        key={assignment.id}
                        className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
                    >
                        <div className="flex justify-between items-start">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                        {getSubjectName(assignment.subjectId)}
                                    </span>
                                    {getStatusBadge(assignment.status)}
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    {assignment.title}
                                </h3>
                                {assignment.description && (
                                    <p className="text-gray-600 dark:text-gray-400 mb-3">
                                        {assignment.description}
                                    </p>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Due Date:</span>
                                        <span className="ml-2 text-gray-600 dark:text-gray-400">
                                            {new Date(assignment.dueDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                    {assignment.dueTime && (
                                        <div>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Due Time:</span>
                                            <span className="ml-2 text-gray-600 dark:text-gray-400">
                                                {assignment.dueTime}
                                            </span>
                                        </div>
                                    )}
                                    <div>
                                        <span className="font-medium text-gray-700 dark:text-gray-300">Faculty:</span>
                                        <span className="ml-2 text-gray-600 dark:text-gray-400">
                                            {getFacultyName(assignment.facultyId)}
                                        </span>
                                    </div>
                                </div>
                                {assignment.attachmentUrl && (
                                    <div className="mt-3">
                                        <a
                                            href={assignment.attachmentUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                                        >
                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            View Attachment
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function StudentProfileShimmer() {
    return (<>
        <div className="shrink-0 max-w-md lg:max-w-lg mx-auto animate-pulse">
            <div className="text-center text-gray-500 dark:text-gray-400">
                <div className="relative inline-block mb-6">
                    <svg className="mx-auto w-32 h-32 text-gray-200 dark:text-gray-700" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                    </svg>
                </div>

                <div className="mt-3 flex justify-center">
                    <div className="mb-2 h-6 bg-gray-200 dark:bg-gray-700 rounded w-48"></div>
                </div>
                <div className="mt-2 flex justify-center">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                </div>
            </div>
        </div>

        <div className="mt-8 flex justify-center">
            <div className="animate-pulse w-full max-w-2xl">
                <div className="h-4 mb-6 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                <div className="space-y-4">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-4/5"></div>
                </div>
            </div>
        </div>
    </>)
}
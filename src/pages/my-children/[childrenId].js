import { ClassService, FeesService, StudentService, TimeTableService } from '@/services';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { FeeStructureHelper, TimeTableHelper } from '@/shared/extensions';
import { useSession } from 'next-auth/react';
import { FeeStructureItemComponent, SubjectsComponent, TimeTableItemComponent } from '@/shared/components';

export default function MyChildrenDetails() {

    const modalRef = useRef();
    const router = useRouter();
    const { data } = useSession();
    const { childrenId } = router.query;

    const [currentStudent, setCurrentStudent] = useState(null);
    const [currentClass, setCurrentClass] = useState({ sections: [], subjects: [], feeStructures: [], timeTables: [] });
    const [classTimeTables, setClassTimeTables] = useState([{ isTimeTableConfigured: false, sectionId: 0 }]);
    const [feeComponents, setFeeComponents] = useState([]);

    const fetchStudent = async () => {
        StudentService.getStudentsAsync(childrenId).then(data => {
            setCurrentStudent(data);
            getClassTimeTables(data.classId);
        }).catch(err => { });
    };

    const getClassTimeTables = (classId) => {
        Promise.all([ClassService.getClass(classId), TimeTableService.getTimeTables(classId)])
            .then(([classData, timeTableData]) => {
                let timeTables = [];
                if (classData.sections.length == 0) {
                    timeTables.push(TimeTableHelper.buildClassTimeTable(classData, null, timeTableData, [{ id: 1, name: "Pawan" }, { id: 2, name: "Purushotam" }, { id: 3, name: "Aarav" }], data.org.weekends));
                } else {
                    timeTables = classData.sections.map(section => {
                        return TimeTableHelper.buildClassTimeTable(classData, section, timeTableData, [{ id: 1, name: "Pawan" }, { id: 2, name: "Purushotam" }, { id: 3, name: "Aarav" }], data.org.weekends);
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
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden">
                        <div className="lg:grid lg:gap-8 xl:gap-16 py-8">
                            {currentStudent && <StudentProfile currentStudent={currentStudent} showModal={showModal} classTimeTables={classTimeTables} currentClass={currentClass} />}
                            {!currentStudent && <StudentProfileShimmer />}
                        </div>
                    </div>
                </div>
            </section>
            {/*{currentStudent && <StudentFeePaymentModal classId={currentStudent.classId} studentId={childrenId} closeModal={closeModal} />}*/}
        </div>
    )
}

function StudentProfile({ currentStudent, showModal, classTimeTables, currentClass }) {

    useEffect(() => {
        window.initFlowbite();
    }, [])

    return (<>
        <div className="shrink-0 max-w-md lg:max-w-lg mx-auto">
            <div className="text-center text-gray-500 dark:text-gray-400">
                <svg className="mx-auto w-36 h-36 text-gray-400 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                </svg>
                {/* <img className="mx-auto mb-4 w-36 h-36 rounded-full" src="https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/bonnie-green.png" alt="Bonnie Avatar" /> */}
                <h3 className="mb-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                    <span>{currentStudent.firstName} {currentStudent.lastName}</span>
                </h3>
                {/* <p>Roll no: {currentStudent.rollno ?? "NA"}</p>
                <p>Class: {currentStudent.classid ?? "NA"} {currentStudent.sectionid ?? ""}</p> */}
                {/*<ul className="flex justify-center mt-4 space-x-4">*/}
                {/*    <li>*/}
                {/*        <span onClick={() => showModal("addOrUpdateFeeStructureModal")} className="flex items-center p-2 text-base font-medium text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group cursor-pointer">*/}
                {/*            */}{/* <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg> */}
                {/*            <svg className="w-6 h-6 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">*/}
                {/*                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 17.345a4.76 4.76 0 0 0 2.558 1.618c2.274.589 4.512-.446 4.999-2.31.487-1.866-1.273-3.9-3.546-4.49-2.273-.59-4.034-2.623-3.547-4.488.486-1.865 2.724-2.899 4.998-2.31.982.236 1.87.793 2.538 1.592m-3.879 12.171V21m0-18v2.2" />*/}
                {/*            </svg>*/}
                {/*        </span>*/}
                {/*    </li>*/}
                {/*    */}{/* <li>*/}{/*
                */}{/*    <a href="#" className="text-gray-900 hover:text-gray-900 dark:hover:text-white dark:text-gray-300">*/}{/*
                */}{/*      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>*/}{/*
                */}{/*    </a>*/}{/*
                */}{/*  </li>*/}{/*
                */}{/*  <li>*/}{/*
                */}{/*    <a href="#" className="text-[#ea4c89] hover:text-gray-900 dark:hover:text-white">*/}{/*
                */}{/*      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c5.51 0 10-4.48 10-10S17.51 2 12 2zm6.605 4.61a8.502 8.502 0 011.93 5.314c-.281-.054-3.101-.629-5.943-.271-.065-.141-.12-.293-.184-.445a25.416 25.416 0 00-.564-1.236c3.145-1.28 4.577-3.124 4.761-3.362zM12 3.475c2.17 0 4.154.813 5.662 2.148-.152.216-1.443 1.941-4.48 3.08-1.399-2.57-2.95-4.675-3.189-5A8.687 8.687 0 0112 3.475zm-3.633.803a53.896 53.896 0 013.167 4.935c-3.992 1.063-7.517 1.04-7.896 1.04a8.581 8.581 0 014.729-5.975zM3.453 12.01v-.26c.37.01 4.512.065 8.775-1.215.25.477.477.965.694 1.453-.109.033-.228.065-.336.098-4.404 1.42-6.747 5.303-6.942 5.629a8.522 8.522 0 01-2.19-5.705zM12 20.547a8.482 8.482 0 01-5.239-1.8c.152-.315 1.888-3.656 6.703-5.337.022-.01.033-.01.054-.022a35.318 35.318 0 011.823 6.475 8.4 8.4 0 01-3.341.684zm4.761-1.465c-.086-.52-.542-3.015-1.659-6.084 2.679-.423 5.022.271 5.314.369a8.468 8.468 0 01-3.655 5.715z" clipRule="evenodd" /></svg>*/}{/*
                */}{/*    </a>*/}{/*
                */}{/*  </li> */}
                {/*</ul>*/}
            </div>
        </div>



        <div className="p-6">
            <div className="mb-4 border-b border-gray-200 dark:border-gray-700">
                <ul className="flex flex-wrap -mb-px text-sm font-medium text-center" id="default-tab" data-tabs-toggle="#default-tab-content" role="tablist">
                    <li className="me-2" role="presentation">
                        <button className="inline-block p-4 border-b-2 rounded-t-lg" id="profile-tab" data-tabs-target="#profile" type="button" role="tab" aria-controls="profile" aria-selected="false">Profile</button>
                    </li>
                    <li className="me-2" role="presentation">
                        <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300" id="time-table-tab" data-tabs-target="#time-table" type="button" role="tab" aria-controls="time-table" aria-selected="false">Time table</button>
                    </li>
                    <li className="me-2" role="presentation">
                        <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300" id="subjects-tab" data-tabs-target="#subjects" type="button" role="tab" aria-controls="subjects" aria-selected="false">Subjects</button>
                    </li>
                    <li role="presentation">
                        <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300" id="fee-structure-tab" data-tabs-target="#fee-structure" type="button" role="tab" aria-controls="fee-structure" aria-selected="false">Fee structure</button>
                    </li>
                </ul>
            </div>
            <div id="default-tab-content">
                <div className="hidden" id="profile" role="tabpanel" aria-labelledby="profile-tab">
                    <div className="mb-8 bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                        <p className="mb-1 text-gray-500 dark:text-gray-400">
                            Roll no: {currentStudent.regNo}
                        </p>
                        <p className="mb-1 text-gray-500 dark:text-gray-400">
                            Admission no: {currentStudent.admissionNumber}
                        </p>
                        <p className="mb-1 text-gray-500 dark:text-gray-400">
                            Class: {currentStudent.className}
                        </p>
                        {currentStudent.sectionName &&
                            <p className="mb-1 text-gray-500 dark:text-gray-400">
                                Section: {currentStudent.sectionName}
                            </p>
                        }
                        <p className="mb-1 text-gray-500 dark:text-gray-400">
                            Parent name: {currentStudent.parent.firstName} {currentStudent.parent.lastName}
                        </p>
                        {currentStudent.emergencyContact &&
                            <p className="mb-1 text-gray-500 dark:text-gray-400">
                                Emergency contact: {currentStudent.emergencyContact}
                            </p>
                        }
                        {currentStudent.currentAddress &&
                            <p className="mb-1 text-gray-500 dark:text-gray-400">
                                Current address: {currentStudent.currentAddress}
                            </p>
                        }
                        {currentStudent.permanentAddress &&
                            <p className="mb-1 text-gray-500 dark:text-gray-400">
                                Permanent address: {currentStudent.permanentAddress}
                            </p>
                        }
                    </div>
                </div>
                <div className="hidden" id="time-table" role="tabpanel" aria-labelledby="time-table-tab">
                    {classTimeTables.map((classTimeTable, index) =>
                        <div key={index} className="mb-3">
                            <TimeTableItemComponent key={classTimeTable.sectionId} selectedClass={classTimeTable} openModal={showModal} />
                        </div>
                    )}
                </div>
                <div className="hidden" id="subjects" role="tabpanel" aria-labelledby="subjects-tab">
                    <SubjectsComponent subjects={currentClass.subjects} />
                </div>
                <div className="hidden" id="fee-structure" role="tabpanel" aria-labelledby="fee-structure">
                    <FeeStructureItemComponent selectedClass={currentClass} openModal={showModal} />
                </div>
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
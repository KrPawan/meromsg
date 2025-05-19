import { ClassService, FeesService, RollNumberConfigurationService, TimeTableService } from "@/services";
import { FeeStructureItemComponent, TimeTableItemComponent } from "@/shared/components";
import { useLoader, useToaster } from "@/shared/contexts";
import { FeeStructureHelper, TimeTableHelper } from "@/shared/extensions";
import { AddOrUpdateClassModal, AddOrUpdateFeeStructureModal, ConfigureTimeTableModal } from "@/shared/modals";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

export default function ClassDetailsComponent() {

    let modalRef = useRef();

    const router = useRouter();
    const { classid } = router.query;
    const [currentClass, setCurrentClass] = useState({ sections: [], subjects: [], feeStructures: [], timeTables: [] });
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [selectedClass, setSelectedClass] = useState(null);
    const [classTimeTables, setClassTimeTables] = useState([{ isTimeTableConfigured: false, sectionId: 0 }]);
    const { data } = useSession();
    const [feeComponents, setFeeComponents] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTab, setSelectedTab] = useState('');

    const getClassTimeTables = () => {
        setIsDataLoading(true);
        Promise.all([ClassService.getClass(classid), TimeTableService.getTimeTables(classid)])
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

    useEffect(() => {
        if (classid) {
            getClassTimeTables();
            window.initFlowbite();
        }
    }, [classid])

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

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-800 dark:border-gray-700">
                        <div className="mb-8 text-gray-900 dark:text-white text-center">
                            <p className="text-3xl font-bold">{currentClass.name}</p>
                            <div className="flex justify-center mt-2">
                                <svg onClick={() => { openModal("addOrUpdateClassModal"); }} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                                </svg>
                            </div>
                        </div>
                        <div className="grid gap-4 mb-8 sm:grid-cols-2 md:grid-cols-3 text-gray-600 dark:text-gray-400">
                            <div className="text-center">
                                <p className="font-bold text-xl">{currentClass.sections.length}</p>
                                <p className="text-gray-600">No. of sections</p>
                            </div>
                            <div className="text-center">
                                <p className="font-bold text-xl">{currentClass.noOfPeriods}</p>
                                <p className="text-gray-600">No. of periods</p>
                            </div>
                            <div className="text-center">
                                <p className="font-bold text-xl">{currentClass.subjects.length}</p>
                                <p className="text-gray-600">No. of subjects</p>
                            </div>
                        </div>

                        {/*<h2 className="font-bold text-xl text-gray-600 dark:text-white text-center">Sections</h2>*/}
                        {/*<div className="grid gap-4 mb-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 text-gray-600 dark:text-gray-400 text-center">*/}
                        {/*    {currentClass.sections.map(section => <p key={section.id}>{section.name}</p>)}*/}
                        {/*</div>*/}

                        <div className="mb-4 border-b border-gray-200 dark:border-gray-700">
                            <ul className="flex flex-wrap -mb-px text-sm font-medium text-center" id="default-tab" data-tabs-toggle="#default-tab-content" role="tablist">
                                <li className="me-2" role="presentation">
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg" id="time-table-tab" data-tabs-target="#time-table" type="button" role="tab" aria-controls="time-table" aria-selected="false">Time table</button>
                                </li>
                                <li className="me-2" role="presentation" onClick={() => setSelectedTab('subjects')}>
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600" id="subject-tab" data-tabs-target="#subject" type="button" role="tab" aria-controls="subject" aria-selected="false">Subjects</button>
                                </li>
                                <li className="me-2" role="presentation">
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600" id="fee-structure-tab" data-tabs-target="#fee-structure" type="button" role="tab" aria-controls="fee-structure" aria-selected="false">Fee structure</button>
                                </li>
                                <li className="me-2" role="presentation" onClick={() => setSelectedTab('roll-number-configuration')}>
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600" id="roll-number-configuration-tab" data-tabs-target="#roll-number-configuration" type="button" role="tab" aria-controls="roll-number-configuration" aria-selected="false">Roll No. Configuration</button>
                                </li>
                            </ul>
                        </div>
                        <div id="default-tab-content">
                            <div className="hidden" id="time-table" role="tabpanel" aria-labelledby="time-table-tab">
                                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center mb-1">Time table</h2>
                                {classTimeTables.map((classTimeTable, index) =>
                                    <div key={index} className="mb-3">
                                        <TimeTableItemComponent key={classTimeTable.sectionId} selectedClass={classTimeTable} openModal={openModal} />
                                    </div>
                                )}
                            </div>
                            <div className="hidden" id="subject" role="tabpanel" aria-labelledby="subject-tab">
                                <SubjectsComponent currentClass={currentClass} openModal={openModal} />
                            </div>
                            <div className="hidden p-4 rounded-lg bg-gray-50 dark:bg-gray-800" id="fee-structure" role="tabpanel" aria-labelledby="fee-structure-tab">
                                <FeeStructureItemComponent selectedClass={currentClass} openModal={openModal} />
                            </div>
                            <div className="hidden p-4 rounded-lg bg-gray-50 dark:bg-gray-800" id="roll-number-configuration" role="tabpanel" aria-labelledby="roll-number-configuration-tab">
                                <RollNumberConfigurationComponent classId={classid} selectedTab={selectedTab} />
                            </div>
                        </div>

                    </div>
                </div>
            </section>
            {currentClass && <ConfigureTimeTableModal ref={modalRef} selectedClass={selectedClass} fetchData={getClassTimeTables} closeModal={closeModal} />}
            {currentClass && <AddOrUpdateClassModal ref={modalRef} selectedClass={currentClass} fetchData={getClassTimeTables} closeModal={closeModal} />}
            {(currentClass && feeComponents && feeComponents.length > 0) && <AddOrUpdateFeeStructureModal ref={modalRef} selectedClass={currentClass} feeComponents={feeComponents} fetchData={getClassTimeTables} closeModal={closeModal} isVisible={isModalOpen} />}
            {currentClass && <AddOrUpdateSubjectsModal ref={modalRef} classId={classid} closeModal={closeModal} />}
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
            RollNumberConfigurationService.getRollNumberConfigurationAsync(classId).then(data => {
                if (data)
                    setRollNumberConfiguration(data);
                else
                    setRollNumberConfiguration({ classId: classId, prefix: "", suffix: "", startingNumber: "", lastUsedNumber: "" });
            }).catch(err => { })
        }
    }, [classId, selectedTab])

    const handleRollNumberConfigurationInputChange = (e) => {
        const { name, value } = e.target;
        setRollNumberConfiguration((prev) => ({ ...prev, [name]: value }));
    }

    const saveOrUpdateRollNumberConfiguration = async () => {
        showLoader();
        (rollNumberConfiguration.id ?
            RollNumberConfigurationService.updateRollNumberConfigurationAsync(rollNumberConfiguration.id, rollNumberConfiguration) :
            RollNumberConfigurationService.saveRollNumberConfigurationAsync(rollNumberConfiguration)
        ).then(data => {
            hideLoader();
            showToaster("success", rollNumberConfiguration.id ? "Configuration updated successfully" : "Configuration added successfully");
        }).catch(error => { })
    }

    return (
        <>
            <div className="flex items-center justify-between pb-1">
                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center">Roll Number Configuration</h2>
                {!isEdit &&
                    <svg onClick={() => setIsEdit(true)} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer mr-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                    </svg>
                }
            </div>
            <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 h-full">
                {!isEdit &&
                    <div className="grid gap-4 mb-8 sm:grid-cols-2">
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Prefix</p>
                            <p className="text-gray-600 text-sm dark:text-gray-400">{rollNumberConfiguration.prefix || 'NA'}</p>
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Suffix</p>
                            <p className="text-gray-600 text-sm dark:text-gray-400">{rollNumberConfiguration.suffix || 'NA'}</p>
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Starting Number</p>
                            <p className="text-gray-600 text-sm dark:text-gray-400">{rollNumberConfiguration.startingNumber || 'NA'}</p>
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Last Used Number</p>
                            <p className="text-gray-600 text-sm dark:text-gray-400">{rollNumberConfiguration.lastUsedNumber || 'NA'}</p>
                        </div>
                    </div>
                }
                {isEdit &&
                    <>
                        <div className="grid gap-4 mb-8 sm:grid-cols-2">
                            <div>
                                <label htmlFor="prefix" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Prefix</label>
                                <input type="text" name="prefix" id="prefix" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number prefix" required="" value={rollNumberConfiguration.prefix} onChange={handleRollNumberConfigurationInputChange} />
                            </div>
                            <div>
                                <label htmlFor="suffix" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Suffix</label>
                                <input type="text" name="suffix" id="suffix" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number suffix" required="" value={rollNumberConfiguration.suffix} onChange={handleRollNumberConfigurationInputChange} />
                            </div>
                            <div>
                                <label htmlFor="startingNumber" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Starting Number</label>
                                <input type="number" name="startingNumber" id="startingNumber" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number starting number" required="" value={rollNumberConfiguration.startingNumber} onChange={handleRollNumberConfigurationInputChange} />
                            </div>
                            <div>
                                <label htmlFor="lastUsedNumber" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Last Used Number</label>
                                <input type="text" name="lastUsedNumber" id="lastUsedNumber" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Last used roll number" required="" value={rollNumberConfiguration.lastUsedNumber} readOnly />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <div>
                                <button onClick={() => setIsEdit(false)} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800 mr-3">
                                    Cancel
                                </button>
                                <button onClick={saveOrUpdateRollNumberConfiguration} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Save changes
                                </button>
                            </div>
                        </div>
                    </>
                }
            </div>
        </>
    );
}

function SubjectsComponent({ currentClass, openModal }) {
    return (
        <>
            <div className="flex items-center justify-between pb-1">
                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center">Subjects</h2>
                <svg onClick={() => openModal('addOrUpdateSubjectsModal')} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer mr-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                </svg>
            </div>
            <div className="mb-8 bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">

                            </th>
                            <th scope="col" className="px-6 py-3">
                                Book Name
                            </th>
                            <th scope="col" className="px-6 py-3">
                                Book Publication
                            </th>

                        </tr>
                    </thead>
                    <tbody>
                        {currentClass.subjects.map(subject =>
                            <tr key={subject.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    {subject.name}
                                </th>
                                <td className="px-6 py-4">{subject.bookName || "-"}</td>
                                <td className="px-6 py-4">{subject.bookPublication || "-"}</td>
                            </tr>)
                        }
                    </tbody>
                </table>
            </div>
        </>
    )
}

function AddOrUpdateSubjectsModal({ classId, closeModal }) {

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
        updatedSubjects[index][name] = value;
        setSubjects(updatedSubjects)
    };

    const saveOrUpdateSubjects = async () => {
        showLoader();
        ClassService.updateSubjectsAsync(classId, subjects).then(() => {
            hideLoader();
            closeModal();
            showToaster("success", "Subjects added successfully");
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
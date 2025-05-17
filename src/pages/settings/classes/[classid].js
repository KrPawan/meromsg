import { ClassService, FeesService, TimeTableService } from "@/services";
import { FeeStructureItemComponent, TimeTableItemComponent } from "@/shared/components";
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
    const [isPopupVisible, setIsPopupVisible] = useState(false);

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
            });
    }

    const getFeeStructure = (classData) => {
        FeesService.getClassFeeStructuresAsync(classid).then(data => {
            setFeeComponents(data.feeComponents);
            const newClassData = FeeStructureHelper.buildFeeStructures([classData], data.feeComponents, data.feeStructures);
            setCurrentClass(newClassData[0]);
        })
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
                setIsPopupVisible(false);
            },
            onShow: () => {
                setIsPopupVisible(true);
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
                                <li className="me-2" role="presentation">
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600" id="subject-tab" data-tabs-target="#subject" type="button" role="tab" aria-controls="subject" aria-selected="false">Subjects</button>
                                </li>
                                <li className="me-2" role="presentation">
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600" id="fee-structure-tab" data-tabs-target="#fee-structure" type="button" role="tab" aria-controls="fee-structure" aria-selected="false">Fee structure</button>
                                </li>
                                {/*<li role="presentation">*/}
                                {/*    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300" id="contacts-tab" data-tabs-target="#contacts" type="button" role="tab" aria-controls="contacts" aria-selected="false">Contacts</button>*/}
                                {/*</li>*/}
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
                                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center mb-1">Subjects</h2>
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
                            </div>
                            <div className="hidden p-4 rounded-lg bg-gray-50 dark:bg-gray-800" id="fee-structure" role="tabpanel" aria-labelledby="fee-structure-tab">
                                <FeeStructureItemComponent selectedClass={currentClass} openModal={openModal} />
                            </div>
                            {/*<div className="hidden p-4 rounded-lg bg-gray-50 dark:bg-gray-800" id="contacts" role="tabpanel" aria-labelledby="contacts-tab">*/}
                            {/*    <p className="text-sm text-gray-500 dark:text-gray-400">This is some placeholder content the <strong className="font-medium text-gray-800 dark:text-white">Contacts tab's associated content</strong>. Clicking another tab will toggle the visibility of this one for the next. The tab JavaScript swaps classes to control the content visibility and styling.</p>*/}
                            {/*</div>*/}
                        </div>

                    </div>
                </div>
            </section>
            {currentClass && <ConfigureTimeTableModal ref={modalRef} selectedClass={selectedClass} fetchData={getClassTimeTables} closeModal={closeModal} />}
            {currentClass && <AddOrUpdateClassModal ref={modalRef} selectedClass={currentClass} fetchData={getClassTimeTables} closeModal={closeModal} />}
            {(currentClass && feeComponents && feeComponents.length > 0) && <AddOrUpdateFeeStructureModal ref={modalRef} selectedClass={currentClass} feeComponents={feeComponents} fetchData={getClassTimeTables} closeModal={closeModal} isVisible={isPopupVisible} />}
        </>
    )
}
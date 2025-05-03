import { ClassService, TimeTableService } from "@/services";
import { AddOrUpdateClassComponent, ConfigureTimeTableComponent, TimeTableItemComponent } from "@/shared/components";
import { TimeTableHelper } from "@/shared/extensions";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

export default function ClassDetailsComponent() {

    let modalRef = useRef();

    const router = useRouter();
    const { classid } = router.query;
    const [currentClass, setCurrentClass] = useState({ sections: [], subjects: [] });
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [selectedClass, setSelectedClass] = useState(null);
    const [classTimeTables, setClassTimeTables] = useState([{ isTimeTableConfigured: false, sectionId: 0 }]);
    const { data } = useSession();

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

                setCurrentClass(classData);
                setClassTimeTables(timeTables);
                setIsDataLoading(false);
            });
    }

    useEffect(() => {
        if (classid) {
            getClassTimeTables();
        }
    }, [classid])

    const openModal = (id, cls) => {
        setSelectedClass(cls)
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            // placement: 'bottom-right',
            // backdrop: 'dynamic',
            // backdropClasses: 'bg-gray-900/50 dark:bg-gray-900/80 fixed inset-0 z-40',
            onHide: () => {
                modalRef.current = null;
                console.log('modal is hidden');
            },
            onShow: () => {
                console.log('modal is shown');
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

                        <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center mb-1">Time table</h2>
                        {classTimeTables.map(classTimeTable =>
                            <div className="mb-3">
                                <TimeTableItemComponent key={classTimeTable.sectionId} selectedClass={classTimeTable} openModal={openModal} />
                            </div>
                        )}

                    </div>
                </div>
            </section>
            {currentClass && <ConfigureTimeTableComponent ref={modalRef} selectedClass={selectedClass} fetchData={getClassTimeTables} closeModal={closeModal} />}
            {currentClass && <AddOrUpdateClassComponent ref={modalRef} selectedClass={currentClass} fetchData={getClassTimeTables} closeModal={closeModal} />}
        </>
    )
}
import { ClassService, TimeTableService } from "@/services";
import { ConfigureTimeTableComponent, NoResultFound, TimeTableItemComponent, TimeTableItemShimmer } from "@/shared/components";
import { TimeTableHelper } from "@/shared/extensions";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

export default function TimeTableComponent() {

    let modalRef = useRef();

    const [isDataLoading, setIsDataLoading] = useState(true);
    const [classWiseTimeTables, setClassWiseTimeTables] = useState(null);
    const [filteredClassWiseTimeTables, setfilteredClassWiseTimeTables] = useState(null);
    const [selectedClass, setSelectedClass] = useState(null);
    const { data } = useSession();

    const getAllTimeTables = () => {
        console.log(data)
        setIsDataLoading(true);
        Promise.all([ClassService.getAllClasses(), TimeTableService.getAllTimeTables()])
            .then(([classData, timeTableData]) => {
                let classTimeTables = classData.map(cls => {
                    if (cls.sections == 0) {
                        return [TimeTableHelper.buildClassTimeTable(cls, null, timeTableData, [{ id: 1, name: "Pawan" }, { id: 2, name: "Purushotam" }, { id: 3, name: "Aarav" }], data.org.weekends)]
                    } else {
                        return cls.sections.map(section => {
                            return TimeTableHelper.buildClassTimeTable(cls, section, timeTableData, [{ id: 1, name: "Pawan" }, { id: 2, name: "Purushotam" }, { id: 3, name: "Aarav" }], data.org.weekends);
                        })
                    }
                });

                classTimeTables = classTimeTables.flat();

                setClassWiseTimeTables(classTimeTables);
                setfilteredClassWiseTimeTables(classTimeTables);
                setIsDataLoading(false);
            });
    }

    useEffect(() => {
        getAllTimeTables();
    }, []);

    const filterClassWiseTimeTable = (searchKey) => {
        if (searchKey) {
            searchKey = searchKey.toLowerCase();
            setfilteredClassWiseTimeTables(classWiseTimeTables.filter(cls => cls.className.toLowerCase().includes(searchKey)))
        } else {
            setfilteredClassWiseTimeTables(classWiseTimeTables)
        }
    };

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
                    <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 pt-5 pb-6">
                        <div className="w-full md:w-1/2">
                            <form className="flex items-center">
                                <label htmlFor="simple-search" className="sr-only">Search</label>
                                <div className="relative w-full">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                        <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <input type="text" id="simple-search" placeholder="Search" onChange={(e) => filterClassWiseTimeTable(e.target.value)}
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    />
                                </div>
                            </form>
                        </div>
                    </div>
                    <div>
                        {isDataLoading && Array.from(Array(2).keys()).map(key => <TimeTableItemShimmer key={key} />)}
                        {!isDataLoading && filteredClassWiseTimeTables.length > 0 && filteredClassWiseTimeTables.map(cls =>
                            <div key={`${cls.classId}${cls.sectionId}`} className="mb-3">
                                <TimeTableItemComponent selectedClass={cls} openModal={openModal} />
                            </div>
                        )}
                        {!isDataLoading && filteredClassWiseTimeTables.length == 0 && <NoResultFound />}
                    </div>
                </div>
            </section>

            {filteredClassWiseTimeTables && <ConfigureTimeTableComponent ref={modalRef} selectedClass={selectedClass} fetchData={getAllTimeTables} closeModal={closeModal} />}
        </>
    )
}

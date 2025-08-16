import { ClassService, FeesService } from "@/services";
import { FeeStructureItemComponent, FeeStructureItemShimmer, NoResultFoundComponent } from "@/shared/components";
import { FeeStructureHelper } from "@/shared/extensions";
import { AddOrUpdateFeeStructureModal } from "@/shared/modals";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function FeeStructureComponent() {

    let modalRef = useRef();

    const [feeComponents, setFeeComponents] = useState([]);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [classFeeStructures, setClassFeeStructures] = useState([]);
    const [filteredClassFeeStructures, setFilteredClassFeeStructures] = useState([]);
    const [isPopupVisible, setIsPopupVisible] = useState(false);
    const [hasClasses, setHasClasses] = useState(false);

    const [selectedClass, setSelectedClass] = useState();

    const getAllClassFeeStructures = () => {
        setIsDataLoading(true);
        ClassService.getOnlyClasses().then(classesData => {
            setHasClasses(classesData && classesData.length > 0);
            Promise.all([FeesService.getAllFeeComponentsAsync(), FeesService.getAllFeeStructuresAsync()])
                .then(([feeComponentsData, feeStructuresData]) => {
                    setIsDataLoading(false);
                    setFeeComponents(feeComponentsData);
                    classesData = FeeStructureHelper.buildFeeStructures(classesData, feeComponentsData, feeStructuresData);
                    setClassFeeStructures(classesData);
                    setFilteredClassFeeStructures(classesData);
                }).catch(error => { });
        }).catch(error => { });
    }

    const getAllFeeStructures = () => {
        setIsDataLoading(true);
        FeesService.getAllFeeStructuresAsync().then(feeStructuresData => {
            const newClassFeeStructures = FeeStructureHelper.buildFeeStructures(classFeeStructures, feeComponents, feeStructuresData);
            setClassFeeStructures(newClassFeeStructures);
            setFilteredClassFeeStructures(newClassFeeStructures);
            setIsDataLoading(false);
        }).catch(error => { });
    }

    useEffect(() => {
        getAllClassFeeStructures();
    }, []);

    const filterClassFeeStructures = (searchKey) => {
        if (searchKey) {
            searchKey = searchKey.toLowerCase();
            setFilteredClassFeeStructures(classFeeStructures.filter(cls => cls.name.toLowerCase().includes(searchKey)))
        } else {
            setFilteredClassFeeStructures(classFeeStructures)
        }
    };

    const openModal = (id, cls) => {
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
                                    <input type="text" id="simple-search" placeholder="Search" onChange={(e) => filterClassFeeStructures(e.target.value)}
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    />
                                </div>
                            </form>
                        </div>
                    </div>
                    
                    {/* Show message when no classes exist */}
                    {!isDataLoading && !hasClasses && (
                        <div className="text-center flex flex-col items-center justify-center h-64 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                            <svg className="w-16 h-16 mb-4 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                            </svg>
                            <h3 className="mb-2 text-xl font-semibold text-gray-700 dark:text-gray-300">No Classes Found</h3>
                            <p className="mb-6 text-gray-500 dark:text-gray-400 max-w-md">
                                You need to create classes first before you can set up fee structures.
                            </p>
                            <Link 
                                href="/settings/classes" 
                                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-500"
                            >
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                </svg>
                                Create Your First Class
                            </Link>
                        </div>
                    )}

                    {/* Show fee structures when classes exist */}
                    {hasClasses && (
                        <>
                            <div className="grid gap-4 mb-8 sm:grid-cols-2">
                                {isDataLoading && Array.from(Array(2).keys()).map(key => <FeeStructureItemShimmer key={key} />)}
                                {!isDataLoading && filteredClassFeeStructures.length > 0 && filteredClassFeeStructures.map((cls, index) =>
                                    <div key={`${index}`} className="mb-3">
                                        <FeeStructureItemComponent selectedClass={cls} showTitle={true} openModal={openModal} />
                                    </div>
                                )}
                            </div>
                            {!isDataLoading && filteredClassFeeStructures.length == 0 && <NoResultFoundComponent />}
                        </>
                    )}
                </div>
            </section>

            {(filteredClassFeeStructures && filteredClassFeeStructures.length > 0) && <AddOrUpdateFeeStructureModal ref={modalRef} selectedClass={selectedClass} feeComponents={feeComponents} fetchData={getAllFeeStructures} closeModal={closeModal} isVisible={isPopupVisible} />}
        </>
    )
}
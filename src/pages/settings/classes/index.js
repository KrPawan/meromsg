import { ClassService } from "@/services";
import { NoResultFoundComponent } from "@/shared/components";
import { useToaster } from "@/shared/contexts";
import { AddOrUpdateClassModal, AddOrUpdateStudentModal, DeleteConfirmationModal } from "@/shared/modals";
import { Modal } from "flowbite";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function ClassesComponent() {

    const modalRef = useRef(null);
    const [allClasses, setAllClasses] = useState(null);
    const [filteredClasses, setFilteredClasses] = useState(null);
    const [selectedClass, setSelectedClass] = useState();
    const { showToaster } = useToaster();
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchAllClasses = async () => {
        setIsDataLoading(true);
        setSelectedClass(null);
        ClassService.getAllClasses().then(data => {
            setIsDataLoading(false);
            setAllClasses(data);
            setFilteredClasses(data);
        }).catch(error => { });
    }

    useEffect(() => {
        fetchAllClasses();
    }, []);

    const showModal = (id) => {
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            // placement: 'bottom-right',
            // backdrop: 'dynamic',
            // backdropClasses: 'bg-gray-900/50 dark:bg-gray-900/80 fixed inset-0 z-40',
            onHide: () => {
                modalRef.current = null;
                setIsModalOpen(false);
                setSelectedClass(null);
            },
            onShow: () => {
                setIsModalOpen(true);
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
        }
    }

    const deleteClass = async () => {
        ClassService.deleteClassAsync(selectedClass.id).then(() => {
            showToaster("success", "Class deleted successfully");
            closeModal();
            fetchAllClasses();
        }).catch(error => { });
    }

    const filterAllClasses = (searchKey) => {
        if (searchKey) {
            searchKey = searchKey.toLowerCase();
            setFilteredClasses(allClasses.filter(cls => cls.name.toLowerCase().includes(searchKey)));
        } else {
            setFilteredClasses(allClasses);
        }
    }

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="dark:bg-gray-900 relative overflow-hidden">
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
                                        <input type="text" id="simple-search" placeholder="Search" onChange={(e) => filterAllClasses(e.target.value)}
                                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                        />
                                    </div>
                                </form>
                            </div>
                            <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 items-stretch md:items-center justify-end md:space-x-3 flex-shrink-0">
                                <button type="button" onClick={() => showModal("addOrUpdateClassModal")}
                                    className="flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    <svg className="h-3.5 w-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                        <path clipRule="evenodd" fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
                                    </svg>
                                    New
                                </button>
                            </div>
                        </div>

                        {/* Show empty state when no classes exist */}
                        {!isDataLoading && (!allClasses || allClasses.length === 0) && (
                            <div className="text-center flex flex-col items-center justify-center h-80 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                                <svg className="w-20 h-20 mb-4 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                                </svg>
                                <h3 className="mb-2 text-2xl font-semibold text-gray-700 dark:text-gray-300">No Classes Created Yet</h3>
                                
                                <button 
                                    type="button" 
                                    onClick={() => showModal("addOrUpdateClassModal")}
                                    className="inline-flex items-center px-6 py-3 text-base font-medium text-white bg-primary-700 border border-transparent rounded-lg hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-500"
                                >
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                    </svg>
                                    Create Your First Class
                                </button>
                            </div>
                        )}

                        {/* Show classes grid when classes exist */}
                        {allClasses && allClasses.length > 0 && (
                            <>
                                <div className="mb-4 grid gap-4 sm:grid-cols-2 md:mb-8 lg:grid-cols-3 xl:grid-cols-4">
                                    {!isDataLoading && filteredClasses && filteredClasses.length > 0 && allClasses.map((cls, index) => <ClassCardItem key={index} currentClass={cls} setSelectedClass={setSelectedClass} showModal={showModal} />)}
                                    {isDataLoading && Array.from(Array(4).keys()).map(key => <ClassCardItemShimmer key={key} />)}
                                </div>
                                {!isDataLoading && filteredClasses && filteredClasses.length == 0 && <NoResultFoundComponent />}
                            </>
                        )}
                    </div>
                </div>
            </section>
            {filteredClasses && <AddOrUpdateClassModal selectedClass={selectedClass} closeModal={closeModal} fetchData={fetchAllClasses} isModalOpen={isModalOpen} />}
            {filteredClasses && filteredClasses.length > 0 && <DeleteConfirmationModal onYesSelected={deleteClass} onNoSelected={closeModal} closeModal={closeModal} />}
            {filteredClasses && filteredClasses.length > 0 && <AddOrUpdateStudentModal closeModal={closeModal} isModalOpen={isModalOpen} />}
        </>
    )
}

function ClassCardItem({ currentClass, setSelectedClass, showModal }) {

    const formatDateTime = (dateString) => {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
        }).format(new Date());
    };

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-800">
            <div>
                <Link href={`/settings/classes/${currentClass.id}`} className="text-lg font-semibold leading-tight text-gray-900 dark:text-white">{currentClass.name}</Link>

                <ul className="mt-2">
                    <li className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total sections</p>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{currentClass.sections.length}</p>
                    </li>
                    <li className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Created by</p>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{currentClass.createdBy || 'Admin'}</p>
                    </li>
                </ul>

                <div className="mt-5 flex items-center justify-end gap-4">
                    <svg onClick={() => showModal("addOrUpdateStudentModal")} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12h4m-2 2v-4M4 18v-1a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Zm8-10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>

                    <svg onClick={() => { setSelectedClass(currentClass); showModal("addOrUpdateClassModal"); }} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                    </svg>

                    <span className="text-sm text-red-600 dark:hover:text-white">
                        <svg onClick={() => { setSelectedClass(currentClass); showModal("deleteConfimationModal") }} className="w-5 h-5 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                        </svg>
                    </span>
                </div>
            </div>
        </div>
    );
}

function ClassCardItemShimmer() {
    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-800 animate-pulse">
            <div>
                {/* <a className="text-lg font-semibold leading-tight text-gray-900 dark:text-white">Class name</a> */}
                <p className="h-4 bg-gray-200 rounded-full dark:bg-gray-700 w-32"></p>
                <ul className="mt-2">
                    <li className="flex items-center gap-2 my-4">
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-11"></p>
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-8"></p>
                        {/* <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total sections</p>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">2</p> */}
                    </li>
                    <li className="flex items-center gap-2 my-4">
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-11"></p>
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-8"></p>
                        {/* <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Created by</p>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Admin</p> */}
                    </li>
                    <li className="flex items-center gap-2 my-4">
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-11"></p>
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-8"></p>
                        {/* <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Create on</p>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">25 Aug 2025</p> */}
                    </li>
                </ul>
            </div>
        </div>
    );
}
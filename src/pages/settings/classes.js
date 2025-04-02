import { ClassService } from "@/services";
import { AddOrUpdateStudentComponent, DeleteConfirmationComponent, NoResultFound } from "@/shared/components";
import { useToaster } from "@/shared/contexts";
import { Modal } from "flowbite";
import { useEffect, useRef, useState } from "react";

export default function Classes() {

    const modalRef = useRef(null);
    const [allClasses, setAllClasses] = useState(null);
    const [filteredClasses, setFilteredClasses] = useState(null);
    const [selectedClass, setSelectedClass] = useState();
    const { showToaster } = useToaster();
    const [isDataLoading, setIsDataLoading] = useState(false);

    const fetchAllClasses = async () => {
        setIsDataLoading(true);
        setSelectedClass(null);
        ClassService.getAllClasses().then(data => {
            setIsDataLoading(false);
            setAllClasses(data);
            setFilteredClasses(data);
        });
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
                console.log('modal is hidden');
            },
            onShow: () => {
                console.log('modal is shown');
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
        });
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
                        <div className="mb-4 grid gap-4 sm:grid-cols-2 md:mb-8 lg:grid-cols-3 xl:grid-cols-4">
                            {!isDataLoading && filteredClasses && filteredClasses.length > 0 && allClasses.map((cls, index) => <ClassCardItem key={index} currentClass={cls} setSelectedClass={setSelectedClass} showModal={showModal} />)}
                            {isDataLoading && Array.from(Array(4).keys()).map(key => <ClassCardItemShimmer key={key} />)}
                        </div>
                        {!isDataLoading && filteredClasses && filteredClasses.length == 0 && <NoResultFound />}
                    </div>
                </div>
            </section>
            {filteredClasses && <AddOrUpdateClassModal selectedClass={selectedClass} closeModal={closeModal} fetchData={fetchAllClasses} />}
            {filteredClasses && filteredClasses.length > 0 && <DeleteConfirmationComponent onYesSelected={deleteClass} onNoSelected={closeModal} closeModal={closeModal} />}
            {filteredClasses && filteredClasses.length > 0 && <AddOrUpdateStudentComponent closeModal={closeModal} />}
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
                <a className="text-lg font-semibold leading-tight text-gray-900 dark:text-white">{currentClass.name}</a>

                <ul className="mt-2">
                    <li className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total sections</p>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{currentClass.sections.length}</p>
                    </li>
                    <li className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Created by</p>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{currentClass.createdBy || 'Admin'}</p>
                    </li>
                    {/*<li className="flex items-center gap-2">*/}
                    {/*    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Create on</p>*/}
                    {/*    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{formatDateTime(currentClass.createdOn)}</p>*/}
                    {/*</li>*/}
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

function AddOrUpdateClassModal({ selectedClass, closeModal, fetchData }) {

    const classOptions = [{ id: 'KG', name: 'Kindergarden' },
    { id: 'NURSERY', name: 'Nursery' },
    { id: 'LKG', name: 'L.K.G' },
    { id: 'UKG', name: 'U.K.G' },
    { id: 'ONE', name: 'One' },
    { id: 'TWO', name: 'Two' },
    { id: 'THREE', name: 'Three' },
    { id: 'FOUR', name: 'Four' },
    { id: 'FIVE', name: 'Five' },
    { id: 'SIX', name: 'Six' },
    { id: 'SEVEN', name: 'Seven' },
    { id: 'EIGHT', name: 'Eight' },
    { id: 'NINE', name: 'Nine' },
    { id: 'TEN', name: 'Ten' },
    { id: 'ELEVEN', name: 'Eleven' },
    { id: 'TWELVE', name: 'Twelve' },
    ];

    const { showToaster } = useToaster();
    const [classes, setClasses] = useState({ identifier: "KG", name: "Kindergarden", sections: [] });
    useEffect(() => {
        if (selectedClass) {
            selectedClass.sections.forEach((sec, index) => {
                sec.sectionId = index;
            })
            setClasses({
                id: selectedClass.id,
                identifier: selectedClass.identifier,
                name: selectedClass.name,
                sections: selectedClass.sections || [],
            });
        }
    }, [selectedClass]);

    const addSection = () => {
        setClasses((prev) => ({
            ...prev,
            sections: [...prev.sections, { sectionId: prev.sections.length + 1, name: "" }],
        }));
    };

    const removeSection = (sectionId) => {
        setClasses((prev) => ({
            ...prev,
            sections: prev.sections.filter((section) => section.sectionId !== sectionId),
        }));
    };

    const handleClassChange = (e) => {
        const id = e.target.value;
        setClasses((prev) => ({
            ...prev,
            identifier: id,
            name: classOptions.find((c) => c.id === id)?.name,
        }));
    };

    const handleSectionChange = (index, value) => {
        const updatedSections = [...classes.sections];
        updatedSections[index].name = value;
        setClasses((prev) => ({
            ...prev,
            sections: updatedSections,
        }));
    };

    const saveOrUpdateClass = async () => {
        (selectedClass ?
            ClassService.updateClassAsync(classes) :
            ClassService.saveClassAsync(classes)
        ).then(() => {
            closeModal();
            showToaster("success", selectedClass ? "Class updated successfully" : "Class added successfully");
            fetchData();
        })
    }

    return (
        <>
            {/* <!-- Main modal --> */}
            <div id="addOrUpdateClassModal" tabIndex="-1" role="dialog" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
                <div className="relative p-4 w-full max-w-2xl h-full">
                    {/* <!-- Modal content --> */}
                    <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                        {/* <!-- Modal header --> */}
                        <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {selectedClass ? 'Edit class' : 'Add new class'}
                            </h3>
                            <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        {/* <!-- Modal body --> */}
                        <div>
                            <div className="grid gap-4 mb-8 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="category" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Class</label>
                                    <select id="category" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={classes.identifier} onChange={handleClassChange}>
                                        {classOptions.map((opt, index) => <option key={index} value={opt.id}>{opt.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Name</label>
                                    <input type="text" name="name" id="name" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Class nick name" required="" value={classes.name} onChange={(e) => setClasses((prev) => ({ ...prev, name: e.target.value }))} />
                                </div>
                                <div className="sm:col-span-2">
                                    <div className="flex">
                                        <span className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Sections</span>
                                        <a className="text-sm font-medium text-primary-600 dark:text-primary-500 ml-3 cursor-pointer" onClick={addSection}>+ Add new</a>
                                    </div>
                                </div>
                                {classes.sections.map((sec, index) =>
                                    <div key={sec.sectionId} className="sm:col-span-2 flex items-center">
                                        <input type="text" name="brand" id={sec.sectionId} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Section name" required="" value={sec.name} onChange={(e) => handleSectionChange(index, e.target.value)} />
                                        <span className="text-sm text-red-600 dark:hover:text-white">
                                            <svg onClick={() => removeSection(sec.sectionId)} className="me-1.5 h-4 w-4 ml-3 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"></path>
                                            </svg>
                                        </span>
                                    </div>
                                )}

                                {/* <div>
                  <label htmlFor="price" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Price</label>
                  <input type="number" name="price" id="price" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="$2999" required="" />
                </div> */}
                            </div>
                            <button onClick={saveOrUpdateClass} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                {/* <svg className="mr-1 -ml-1 w-6 h-6" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd"></path></svg> */}
                                {selectedClass ? 'Update class' : 'Save class'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
import { AddOrUpdateStudentComponent, FileUploadComponent } from "@/components/shared";
import { ClassService, StudentService } from "@/services";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function StudentsComponent() {
    const modalRef = useRef();

    const [allStudents, setAllStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [allClasses, setAllClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState("");
    const [isDataLoading, setIsDataLoading] = useState(false);

    useEffect(() => {
        const fetchAllClasses = async () => {
            const data = await ClassService.getAllClasses({ classid: selectedClassId });
            setAllClasses(data);
        }

        fetchAllClasses();
    }, []);

    const showModal = () => {
        const modalElement = document.querySelector('#addOrUpdateStudentModal');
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

    const showFileUploadModal = () => {
        const modalElement = document.querySelector('#fileuploadModal');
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

    const fetchAllStudents = async (classid) => {
        setIsDataLoading(true);
        setAllStudents([]);
        setFilteredStudents([]);
        StudentService.getAllStudentsAsync(classid).then(data => {
            data.forEach(st => {
                const cls = allClasses.find(c => c.id == st.classid);
                st.classname = cls.name;
                st.sectionname = cls.sections.find(s => s.id == st.sectionid)?.name ?? "";
            });

            setAllStudents(data);
            setFilteredStudents(data);
            setIsDataLoading(false);
        });
    }

    const filterCandidates = (searchKey) => {
        if (!searchKey) {
            setFilteredStudents(allStudents);
        } else {
            searchKey = searchKey.toLowerCase();
            const data = allStudents.filter(s => s.firstname.toLowerCase().includes(searchKey) || s.lastname.toLowerCase().includes(searchKey));
            setFilteredStudents(data);
        }
    }

    const selectClass = (classid) => {
        setSelectedClassId(classid);
        fetchAllStudents(classid);
    }

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    {/* <!-- Start coding here --> */}
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden">
                        <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 p-4">
                            <select id="classid" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 w-36"
                                onChange={(e) => { selectClass(e.target.value); }} value={selectedClassId}>
                                <option value="" disabled>Select class</option>
                                {allClasses.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                            </select>
                            {/* <button type="button"
                                onClick={showModal}
                                className="flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                Search
                            </button> */}
                        </div>

                        {selectedClassId &&
                            <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 p-4">
                                <div className="w-full md:w-1/2">
                                    <form className="flex items-center">
                                        <label htmlFor="simple-search" className="sr-only">Search</label>
                                        <div className="relative w-full">
                                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                                <svg aria-hidden="true" className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input type="text" id="simple-search" placeholder="Search"
                                                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                onChange={(e) => { filterCandidates(e.target.value) }} />
                                        </div>
                                    </form>
                                </div>
                                <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 items-stretch md:items-center justify-end md:space-x-3 flex-shrink-0">
                                    <button type="button"
                                        onClick={showModal}
                                        className="flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                        <svg className="h-3.5 w-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                            <path clipRule="evenodd" fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
                                        </svg>
                                        New Student
                                    </button>
                                    <div className="flex items-center space-x-3 w-full md:w-auto">
                                        <button id="actionsDropdownButton" data-dropdown-toggle="actionsDropdown" className="w-full md:w-auto flex items-center justify-center py-2 px-4 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-primary-700 focus:z-10 focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700" type="button">
                                            <svg className="-ml-1 mr-1.5 w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                                <path clipRule="evenodd" fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                                            </svg>
                                            Actions
                                        </button>
                                        <div id="actionsDropdown" className="hidden z-10 w-44 bg-white rounded divide-y divide-gray-100 shadow dark:bg-gray-700 dark:divide-gray-600">
                                            <ul className="py-1 text-sm text-gray-700 dark:text-gray-200" aria-labelledby="actionsDropdownButton">
                                                <li>
                                                    <a href="/api/file" target="_blank" className="block py-2 px-4 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white cursor-pointer">Export</a>
                                                </li>
                                            </ul>
                                            <div className="py-1">
                                                <a className="block py-2 px-4 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white cursor-pointer" onClick={showFileUploadModal}>Import</a>
                                            </div>
                                        </div>
                                        {/* <button id="filterDropdownButton" data-dropdown-toggle="filterDropdown" className="w-full md:w-auto flex items-center justify-center py-2 px-4 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 hover:bg-gray-100 hover:text-primary-700 focus:z-10 focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700" type="button">
                                    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-4 w-4 mr-2 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
                                    </svg>
                                    Filter
                                    <svg className="-mr-1 ml-1.5 w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                        <path clipRule="evenodd" fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                                    </svg>
                                </button>
                                <div id="filterDropdown" className="z-10 hidden w-48 p-3 bg-white rounded-lg shadow dark:bg-gray-700">
                                    <h6 className="mb-3 text-sm font-medium text-gray-900 dark:text-white">Choose brand</h6>
                                    <ul className="space-y-2 text-sm" aria-labelledby="filterDropdownButton">
                                        <li className="flex items-center">
                                            <input id="apple" type="checkbox" value="" className="w-4 h-4 bg-gray-100 border-gray-300 rounded text-primary-600 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-700 focus:ring-2 dark:bg-gray-600 dark:border-gray-500" />
                                            <label htmlFor="apple" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-100">Apple (56)</label>
                                        </li>
                                        <li className="flex items-center">
                                            <input id="fitbit" type="checkbox" value="" className="w-4 h-4 bg-gray-100 border-gray-300 rounded text-primary-600 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-700 focus:ring-2 dark:bg-gray-600 dark:border-gray-500" />
                                            <label htmlFor="fitbit" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-100">Microsoft (16)</label>
                                        </li>
                                        <li className="flex items-center">
                                            <input id="razor" type="checkbox" value="" className="w-4 h-4 bg-gray-100 border-gray-300 rounded text-primary-600 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-700 focus:ring-2 dark:bg-gray-600 dark:border-gray-500" />
                                            <label htmlFor="razor" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-100">Razor (49)</label>
                                        </li>
                                        <li className="flex items-center">
                                            <input id="nikon" type="checkbox" value="" className="w-4 h-4 bg-gray-100 border-gray-300 rounded text-primary-600 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-700 focus:ring-2 dark:bg-gray-600 dark:border-gray-500" />
                                            <label htmlFor="nikon" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-100">Nikon (12)</label>
                                        </li>
                                        <li className="flex items-center">
                                            <input id="benq" type="checkbox" value="" className="w-4 h-4 bg-gray-100 border-gray-300 rounded text-primary-600 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-700 focus:ring-2 dark:bg-gray-600 dark:border-gray-500" />
                                            <label htmlFor="benq" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-100">BenQ (74)</label>
                                        </li>
                                    </ul>
                                </div> */}
                                    </div>
                                </div>
                            </div>
                        }

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-4 py-3">Student name</th>
                                        <th scope="col" className="px-4 py-3">Class</th>
                                        <th scope="col" className="px-4 py-3">Roll no</th>
                                        <th scope="col" className="px-4 py-3">Emergency contact</th>
                                        {/* <th scope="col" className="px-4 py-3 flex justify-center">Actions</th> */}
                                    </tr>
                                </thead>
                                <tbody className={selectedClassId && isDataLoading ? "animate-pulse" : ""}>
                                    {selectedClassId && !isDataLoading && (filteredStudents.length > 0) && filteredStudents.map(student => <StudentRow key={student.id} id={student.id} student={student} />)}
                                    {selectedClassId && isDataLoading && Array.from(Array(20).keys()).map(key => <StudentRowShimmer key={key} />)}
                                    {selectedClassId && !isDataLoading && (filteredStudents.length === 0) && <NoResultFound />}
                                    {!selectedClassId && <StartSearching />}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>
            {selectedClassId && <AddOrUpdateStudentComponent modalid="addOrUpdateStudentModal" closeModal={closeModal} classid={selectedClassId} />}
            {selectedClassId && <FileUploadComponent headerTitle="Import Students" modalid="fileuploadModal" closeModal={closeModal} />}
        </>
    )
}

function StudentRow({ student }) {
    return (
        <>
            <tr className="border-b dark:border-gray-700">
                {/* <th scope="row" className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">Apple iMac 27&#34;</th> */}
                <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white cursor-pointer">
                    <Link href={`/students/${student.id}`}>{`${student.firstname} ${student.lastname}`}</Link>
                </td>
                <td className="px-4 py-3">{student.classname + (student.sectionname && ` - ${student.sectionname}`)}</td>
                <td className="px-4 py-3">{student.rollno ?? student.id}</td>
                <td className="px-4 py-3">{student.emergencycontact} ({student.parentname ?? student.guardianname})</td>
                {/* <td className="px-4 py-3 flex items-center justify-center">
                    <button id={`student${student.id}button`} data-dropdown-toggle={`student${student.id}dropdown`} className="inline-flex items-center p-0.5 text-sm font-medium text-center text-gray-500 hover:text-gray-800 rounded-lg focus:outline-none dark:text-gray-400 dark:hover:text-gray-100" type="button">
                        <svg className="w-5 h-5" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
                        </svg>
                    </button>
                    <div id={`student${student.id}dropdown`} className="hidden z-10 w-44 bg-white rounded divide-y divide-gray-100 shadow dark:bg-gray-700 dark:divide-gray-600">
                        <ul className="py-1 text-sm text-gray-700 dark:text-gray-200" aria-labelledby={`student${student.id}button`}>
                            <li>
                                <a href="#" className="block py-2 px-4 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white">Show</a>
                            </li>
                            <li>
                                <a href="#" className="block py-2 px-4 hover:bg-gray-100 dark:hover:bg-gray-600 dark:hover:text-white">Edit</a>
                            </li>
                        </ul>
                        <div className="py-1">
                            <a href="#" className="block py-2 px-4 text-sm text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 dark:text-gray-200 dark:hover:text-white">Delete</a>
                        </div>
                    </div>
                </td> */}
            </tr>
        </>
    );
}

function StudentRowShimmer() {
    return (
        <tr className="border-b dark:border-gray-700">
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-44"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-36"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-36"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-44"></div>
            </td>
        </tr>
    );
}

function NoResultFound() {
    return (
        <tr className="border-b dark:border-gray-700">
            <td colSpan="4" className="px-4 py-8">
                <div className="text-center flex items-center justify-center">
                    {/* <svg className="w-32 h-32 text-gray-400 dark:text-white justify-center my-6" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                    </svg> */}
                    <p className="mb-4 text-3xl font-light text-gray-500 dark:text-gray-400">No Result Found</p>
                </div>
            </td>
        </tr>
    );
}

function StartSearching() {
    return (
        <tr className="border-b dark:border-gray-700">
            <td colSpan="4" className="px-4 py-8">
                <div className="text-center flex items-center justify-center">
                    <svg className="w-32 h-32 text-gray-400 dark:text-white justify-center" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
                    </svg>
                    <p className="mb-4 text-3xl font-light text-gray-500 dark:text-gray-400">Select class to view students</p>
                </div>
            </td>
        </tr>
    );
}

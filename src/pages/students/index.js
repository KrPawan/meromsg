import { ClassService, StudentService } from "@/services";
import { CustomDropdownComponent, NoResultFoundComponent } from "@/shared/components";
import { useRoleGuard, useToaster } from "@/shared/contexts";
import { AddOrUpdateStudentModal, StudentFeePaymentModal, StudentImportModal } from "@/shared/modals";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Modal } from "flowbite";
import { useRouter } from "next/router";

export default function StudentsComponent() {
    const modalRef = useRef();
    const { hasPrivilege } = useRoleGuard();
    const { showToaster } = useToaster();
    const router = useRouter();

    const [allStudents, setAllStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [allClasses, setAllClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState("");
    const [showAllStudents, setShowAllStudents] = useState(false);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showPromoteModal, setShowPromoteModal] = useState(false);
    const [promoteTargetClassId, setPromoteTargetClassId] = useState("");
    const [promoteTargetSectionId, setPromoteTargetSectionId] = useState("");
    const [promoteLoading, setPromoteLoading] = useState(false);
    const [selectedStudentIds, setSelectedStudentIds] = useState([]);
    const [feeModalStudent, setFeeModalStudent] = useState(null);
    
    const fetchAllClasses = async () => {
        setIsDataLoading(true);
        ClassService.getAllClasses().then(data => {
            setIsDataLoading(false);
            setAllClasses(data);
        }).catch(error => { });
    }

    useEffect(() => {
        fetchAllClasses();
    }, []);

    // Handle classId from URL query parameter
    useEffect(() => {
        if (router.query.classId && allClasses.length > 0) {
            const classId = router.query.classId;
            const classExists = allClasses.find(cls => cls.id == classId);
            if (classExists) {
                selectClass(classId);
            }
        }
    }, [router.query.classId, allClasses]);

    const showModal = (id) => {
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            // placement: 'bottom-right',
            // backdrop: 'dynamic',
            // backdropClasses: 'bg-gray-900/50 dark:bg-gray-900/80 fixed inset-0 z-40',
            onHide: () => {
                modalRef.current = null;
                setIsModalOpen(false);
            },
            onShow: () => {
                setIsModalOpen(true);
            },
            onToggle: () => {
                // Modal toggled
            }
        }

        if (!modalRef.current) {
            modalRef.current = new Modal(modalElement, modalOptions);
        }

        modalRef.current.show();
    }

    const showFileUploadModal = () => {
        const modalElement = document.querySelector('#studentImportModal');
        const modalOptions = {
            // placement: 'bottom-right',
            // backdrop: 'dynamic',
            // backdropClasses: 'bg-gray-900/50 dark:bg-gray-900/80 fixed inset-0 z-40',
            onHide: () => {
                modalRef.current = null;
                setIsModalOpen(false);
            },
            onShow: () => {
                setIsModalOpen(true);
            },
            onToggle: () => {
                // Modal toggled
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

    const fetchAllStudents = async (classId) => {
        setIsDataLoading(true);
        setAllStudents([]);
        setFilteredStudents([]);
        
        try {
            let data;
            if (showAllStudents) {
                // Fetch all students without class filtering
                data = await StudentService.getAllStudentsAsync();
            } else {
                // Fetch students for specific class
                data = await StudentService.getAllStudentsAsync(classId);
            }
            
            // Process class and section names
            data.forEach(st => {
                const cls = allClasses.find(c => c.id == st.classId);
                st.classname = cls?.name || 'Unknown Class';
                st.sectionname = cls?.sections?.find(s => s.id == st.sectionId)?.name ?? "";
            });

            setAllStudents(data);
            setFilteredStudents(data);
        } catch (err) {
            showToaster("error", "Error in fetching students");
        } finally {
            setIsDataLoading(false);
        }
    }

    const filterCandidates = (searchKey) => {
        if (!searchKey) {
            setFilteredStudents(allStudents);
        } else {
            searchKey = searchKey.toLowerCase();
            const data = allStudents.filter(s => s.firstName.toLowerCase().includes(searchKey) || s.lastName.toLowerCase().includes(searchKey));
            setFilteredStudents(data);
        }
    }

    const selectClass = (classId) => {
        setSelectedClassId(classId);
        setShowAllStudents(false);
        fetchAllStudents(classId);
    }

    const toggleShowAllStudents = () => {
        setShowAllStudents(!showAllStudents);
        setSelectedClassId("");
        if (!showAllStudents) {
            fetchAllStudents();
        } else {
            setAllStudents([]);
            setFilteredStudents([]);
        }
    }

    const handleStudentCheckbox = (id) => {
        setSelectedStudentIds(prev => prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]);
    };

    const handleSelectAll = (checked) => {
        if (checked) {
            setSelectedStudentIds(filteredStudents.map(s => s.id));
        } else {
            setSelectedStudentIds([]);
        }
    };

    const handlePromoteSelected = () => {
        if (selectedStudentIds.length === 0) return;
        setShowPromoteModal(true);
        setPromoteTargetClassId("");
        setPromoteTargetSectionId("");
    };

    const handlePromoteSingle = (studentId) => {
        setSelectedStudentIds([studentId]);
        setShowPromoteModal(true);
        setPromoteTargetClassId("");
        setPromoteTargetSectionId("");
    };

    const handlePromoteSubmit = async () => {
        setPromoteLoading(true);
        try {
            await StudentService.promoteStudentsAsync(selectedClassId, promoteTargetClassId, promoteTargetSectionId, selectedStudentIds);
            showToaster("success", "Students promoted successfully");
            setShowPromoteModal(false);
            setSelectedStudentIds([]);
            fetchAllStudents(selectedClassId);
        } catch (e) {
            showToaster("error", "Failed to promote students");
        } finally {
            setPromoteLoading(false);
        }
    };

    return (
        <>
            <section className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 py-8 antialiased md:py-12">
                <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
                    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/30 dark:border-white/10 mb-8">
                        <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4 p-6">
                            <CustomDropdownComponent
                                options={allClasses.map(cls => { return { id: cls.id, name: cls.name } })}
                                placeholder="Select class"
                                onSelect={selectClass}
                                width="w-44"
                                disabled={showAllStudents}
                            >
                            </CustomDropdownComponent>
                            
                            {selectedClassId && (
                                <Link href={`/settings/classes/${selectedClassId}`} passHref>
                                    <button className="px-6 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200 font-medium min-w-[180px] flex items-center justify-center gap-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        {allClasses.find(cls => cls.id == selectedClassId)?.name}
                                    </button>
                                </Link>
                            )}
                            
                            {/*<button*/}
                            {/*    onClick={toggleShowAllStudents}*/}
                            {/*    className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-200 min-w-[180px] flex items-center justify-center gap-2 ${*/}
                            {/*        showAllStudents*/}
                            {/*            ? 'bg-indigo-600 text-white shadow-lg'*/}
                            {/*            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'*/}
                            {/*    }`}*/}
                            {/*>*/}
                            {/*    {showAllStudents ? (*/}
                            {/*        <>*/}
                            {/*            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">*/}
                            {/*                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />*/}
                            {/*            </svg>*/}
                            {/*            All Students*/}
                            {/*        </>*/}
                            {/*    ) : (*/}
                            {/*        <>*/}
                            {/*            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">*/}
                            {/*                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />*/}
                            {/*            </svg>*/}
                            {/*            Show All Students*/}
                            {/*        </>*/}
                            {/*    )}*/}
                            {/*</button>*/}
                        </div>

                        {(selectedClassId || showAllStudents) && hasPrivilege(["STUDENTS.MANAGE"]) &&
                            <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 p-6 border-t border-gray-200 dark:border-gray-700">
                                <div className="w-full md:w-1/2">
                                    <form className="flex items-center">
                                        <label htmlFor="simple-search" className="sr-only">Search</label>
                                        <div className="relative w-full">
                                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                                <svg aria-hidden="true" className="w-5 h-5 text-indigo-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input type="text" id="simple-search" placeholder="Search students..." className="bg-white/60 dark:bg-gray-700/60 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 p-3 shadow-md transition-all duration-300" onChange={(e) => { filterCandidates(e.target.value) }} />
                                        </div>
                                    </form>
                                </div>
                                <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 items-stretch md:items-center justify-end md:space-x-3 flex-shrink-0">
                                    <button type="button" onClick={() => showModal('addOrUpdateStudentModal')} className="flex items-center justify-center text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 focus:ring-4 focus:ring-indigo-300 font-semibold rounded-xl text-sm px-5 py-2.5 shadow-lg transition-all duration-300">
                                        {/*<svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">*/}
                                        {/*    <path clipRule="evenodd" fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />*/}
                                        {/*</svg>*/}
                                        New Admission
                                    </button>
                                    <div className="flex justify-end">
                                        <a className="group cursor-pointer mr-3" title="Import students" onClick={showFileUploadModal}>
                                            <svg className="w-7 h-7 text-indigo-400 group-hover:text-indigo-600 transition duration-150" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v9m-5 0H5a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1h-2M8 9l4-5 4 5m1 8h.01" />
                                            </svg>
                                        </a>
                                        <a className="group cursor-pointer" title="Export students" href={`/api/file-upload?classId=${selectedClassId || 'all'}`}>
                                            <svg className="w-7 h-7 text-indigo-400 group-hover:text-indigo-600 transition duration-150" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 13V4M7 14H5a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1h-2m-1-5-4 5-4-5m9 8h.01" />
                                            </svg>
                                        </a>
                                    </div>
                                    <button type="button" onClick={handlePromoteSelected} disabled={selectedStudentIds.length === 0} className="ml-4 flex items-center text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 focus:ring-4 focus:ring-green-300 font-semibold rounded-xl text-sm px-4 py-2 shadow-lg transition-all duration-300 disabled:opacity-50">
                                        {/*<svg className="h-4 w-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">*/}
                                        {/*    <path clipRule="evenodd" fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />*/}
                                        {/*</svg>*/}
                                        Promote Selected
                                    </button>
                                </div>
                            </div>
                        }

                        <div className="overflow-x-auto p-6">
                            <table className="w-full text-sm text-left text-gray-700 dark:text-gray-200 rounded-xl overflow-hidden shadow-md">
                                <thead className="text-xs text-indigo-700 uppercase bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-gray-800 dark:to-gray-900 dark:text-indigo-300">
                                    <tr>
                                        <th className="px-4 py-3"><input type="checkbox" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                            checked={selectedStudentIds.length === filteredStudents.length && filteredStudents.length > 0} onChange={e => handleSelectAll(e.target.checked)} /></th>
                                        <th scope="col" className="px-4 py-3">Student name</th>
                                        <th scope="col" className="px-4 py-3">Class</th>
                                        <th scope="col" className="px-4 py-3">Roll no</th>
                                        <th scope="col" className="px-4 py-3">Emergency contact</th>
                                        <th className="px-2 py-4">Action</th>
                                    </tr>
                                </thead>
                                <tbody className={(selectedClassId || showAllStudents) && isDataLoading ? "animate-pulse" : ""}>
                                    {(selectedClassId || showAllStudents) && !isDataLoading && (filteredStudents.length > 0) && filteredStudents.map(student => (
                                        <tr key={student.id} className="border-b dark:border-gray-700">
                                            <td className="px-4 py-3">
                                                <input type="checkbox" className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                    checked={selectedStudentIds.includes(student.id)} onChange={() => handleStudentCheckbox(student.id)} />
                                            </td>
                                            <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white cursor-pointer">
                                                <Link href={`/students/${student.id}`} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                                                    {`${student.firstName} ${student.lastName}`}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3">{student.classname + (student.sectionname && ` - ${student.sectionname}`)}</td>
                                            <td className="px-4 py-3">{student.regNo}</td>
                                            <td className="px-4 py-3">{student.emergencyContact}</td>
                                            <td className="px-2 py-3 min-w-[140px]">
                                                <div className="flex flex-row flex-wrap md:flex-nowrap gap-2 md:gap-4 items-center">
                                                    <Link href={`/students/${student.id}`} className="text-blue-600 hover:underline text-left whitespace-nowrap">Detail</Link>
                                                    <button
                                                        onClick={() => { setFeeModalStudent(student); showModal('addOrUpdateFeeStructureModal'); }}
                                                        className="text-indigo-600 hover:underline text-left whitespace-nowrap"
                                                    >
                                                        Pay Fee
                                                    </button>
                                                    <button
                                                        onClick={() => handlePromoteSingle(student.id)}
                                                        className="text-green-600 hover:underline text-left whitespace-nowrap"
                                                    >
                                                        Promote
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {(selectedClassId || showAllStudents) && isDataLoading && Array.from(Array(20).keys()).map(key => <StudentRowItemShimmer key={key} />)}
                                </tbody>
                            </table>
                            {!isDataLoading && allClasses.length > 0 && !selectedClassId && !showAllStudents && <StartSearching />}
                            {!isDataLoading && allClasses.length == 0 && !selectedClassId && !showAllStudents && <NoClassFound />}
                            {(selectedClassId || showAllStudents) && !isDataLoading && (filteredStudents.length === 0) && <NoResultFoundComponent />}
                        </div>
                    </div>
                </div>
                {(selectedClassId || showAllStudents) && <AddOrUpdateStudentModal closeModal={closeModal} classId={selectedClassId} fetchData={() => fetchAllStudents(selectedClassId)} isModalOpen={isModalOpen} />}
                {(selectedClassId || showAllStudents) && <StudentImportModal headerTitle="Import Students" closeModal={closeModal} selectedClassId={selectedClassId} fetchData={() => fetchAllStudents(selectedClassId)} allClasses={allClasses} isModalOpen={isModalOpen} />}
                {showPromoteModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-full max-w-md">
                            <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Promote Students to</h2>
                            <div className="mb-4">
                                <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Target Class</label>
                                <select className="w-full p-2 rounded border dark:bg-gray-700 dark:text-white" value={promoteTargetClassId} onChange={e => setPromoteTargetClassId(e.target.value)}>
                                    <option value="" disabled>Select class</option>
                                    {allClasses.filter(cls => cls.id !== selectedClassId).map(cls => (
                                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                                    ))}
                                </select>
                            </div>
                            {promoteTargetClassId && allClasses.find(cls => cls.id == promoteTargetClassId)?.sections?.length > 0 && (
                                <div className="mb-4">
                                    <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Target Section</label>
                                    <select className="w-full p-2 rounded border dark:bg-gray-700 dark:text-white" value={promoteTargetSectionId} onChange={e => setPromoteTargetSectionId(e.target.value)}>
                                        <option value="" disabled>Select section</option>
                                        {allClasses.find(cls => cls.id == promoteTargetClassId)?.sections.map(sec => (
                                            <option key={sec.id} value={sec.id}>{sec.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div className="flex justify-end space-x-2 mt-6">
                                <button className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200" onClick={() => setShowPromoteModal(false)} disabled={promoteLoading}>Cancel</button>
                                <button className="px-4 py-2 rounded bg-green-600 text-white" onClick={handlePromoteSubmit} disabled={!promoteTargetClassId || (allClasses.find(cls => cls.id == promoteTargetClassId)?.sections?.length > 0 && !promoteTargetSectionId) || promoteLoading}>{promoteLoading ? 'Promoting...' : 'Promote'}</button>
                            </div>
                        </div>
                    </div>
                )}
                {(selectedClassId || showAllStudents) && (
                    <StudentFeePaymentModal
                        classId={feeModalStudent?.classId}
                        studentId={feeModalStudent?.id}
                        closeModal={closeModal}
                        isOpen={isModalOpen}
                    />
                )}
            </section>
        </>
    )
}

function StudentRowItem({ student }) {
    return (
        <>
            <tr className="border-b dark:border-gray-700">
                {/* <th scope="row" className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">Apple iMac 27&#34;</th> */}
                <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white cursor-pointer">
                    <Link href={`/students/${student.id}`}>{`${student.firstName} ${student.lastName}`}</Link>
                </td>
                <td className="px-4 py-3">{student.classname + (student.sectionname && ` - ${student.sectionname}`)}</td>
                <td className="px-4 py-3">{student.regNo}</td>
                <td className="px-4 py-3">{student.emergencyContact}</td>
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

function StudentRowItemShimmer() {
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

function StartSearching() {
    return (
        <div className="text-center flex items-center justify-center h-48">
            <svg className="w-11 h-11 text-gray-400 dark:text-white justify-center" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
            </svg>
            <p className="ml-3 text-3xl font-light text-gray-500 dark:text-gray-400">Select class to view students</p>
        </div>
    );
}

function NoClassFound() {
    return (
        <div className="text-center flex items-center justify-center h-48">
            {/*<svg className="w-11 h-11 text-gray-400 dark:text-white justify-center" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">*/}
            {/*    <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />*/}
            {/*</svg>*/}
            <div>
                <p className="ml-3 text-3xl font-light text-gray-500 dark:text-gray-400">No classes found</p>
                <Link href="/settings/classes" className="text-sm font-medium text-primary-600 dark:text-primary-500 ml-3 cursor-pointer">Configure now</Link>
            </div>
        </div>
    );
}
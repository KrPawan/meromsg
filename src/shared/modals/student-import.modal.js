import { useEffect, useState } from "react";
import { StudentService } from "@/services";
import { useLoader, useToaster } from "../contexts";

export default function StudentImportModal({ headerTitle, closeModal, allClasses, selectedClassId, fetchData, isModalOpen }) {

    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    const [fileDetails, setFileDetails] = useState();
    const [classDetails, setClassDetails] = useState({ classId: selectedClassId, sectionId: "" });
    const [allSections, setAllSections] = useState([]);

    useEffect(() => {
        if (selectedClassId && isModalOpen) {
            setClassDetails({ classId: selectedClassId });
            selectSection(selectedClassId);
            setFileDetails(null);
        }
    }, [selectedClassId, isModalOpen]);

    const selectClassDetail = (e) => {
        const { name, value } = e.target;
        if (name == "classId") {
            setClassDetails((prev) => ({ classId: value, sectionId: "" }));
            selectSection(value);
        } else {
            setClassDetails((prev) => ({
                ...prev,
                [name]: value
            }));
        }
    }

    const selectSection = (clsId) => {
        const selectedClass = allClasses.find(cls => cls.id == clsId);
        setAllSections(selectedClass.sections ?? []);
        if (selectedClass.sections && selectedClass.sections.length) {
            setClassDetails((prev) => ({
                ...prev,
                sectionId: selectedClass.sections[0].id
            }));
        }
    }

    const handleFileUpload = async (file) => {
        setFileDetails(file);
    }

    const importStudents = () => {
        const formData = new FormData();
        formData.append('file', fileDetails, fileDetails.name);

        showLoader();
        StudentService.importCandidates(classDetails.classId, classDetails.sectionId, formData).then(data => {
            hideLoader();
            showToaster("success", "Students imported successfully");
            closeModal();
            fetchData();
        }).catch(err => {
            hideLoader();
            showToaster("error", "Unable to import the students");
        })

    }

    return (
        <div id="studentImportModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
            <div className="relative p-4 w-full max-w-2xl h-full">
                {/* <!-- Modal content --> */}
                <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                    {/* <!-- Modal header --> */}
                    <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {headerTitle}
                        </h3>
                        <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                            <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    {/* <!-- Modal body --> */}
                    <div>
                        <div className="flex items-center pb-4">
                            <select id="classId" name="classId" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 w-36"
                                onChange={selectClassDetail} value={classDetails.classId}>
                                <option value="" disabled>Select class</option>
                                {allClasses.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                            </select>
                            {allSections && allSections.length > 0 &&
                                <select id="sectionId" name="sectionId" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 w-36 ml-3"
                                    onChange={selectClassDetail} value={classDetails.sectionId}>
                                    <option value="" disabled>Select section</option>
                                    {allSections.map(sec => <option key={sec.id} value={sec.id}>{sec.name}</option>)}
                                </select>
                            }
                        </div>
                        <div className="flex items-center justify-center w-full">
                            <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-gray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600">
                                {!fileDetails &&
                                    <>
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <svg className="w-8 h-8 mb-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16">
                                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2" />
                                            </svg>
                                            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">XLS or XLSX files only</p>
                                        </div>
                                        <input id="dropzone-file" type="file" accept=".xlsx, .xls" className="hidden" onChange={(e) => { handleFileUpload(e.target.files[0]); }} />
                                    </>
                                }
                                {fileDetails &&
                                    <div className="flex flex-col items-center justify-center dark:text-white">
                                        {fileDetails.name}
                                    </div>
                                }
                            </label>
                        </div>
                        {fileDetails &&
                            <div className="w-full flex items-center justify-center mt-8">
                                <button type="button" onClick={importStudents}
                                    className="flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-semibold rounded-lg text-base px-6 py-2.5 shadow-md transition-all duration-150 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Import now
                                </button>
                            </div>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}

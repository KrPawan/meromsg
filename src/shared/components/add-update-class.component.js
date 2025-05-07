import { ClassService } from "@/services";
import { useEffect, useState } from "react";
import { useLoader, useToaster } from "../contexts";
import { Constants } from "../models";

export default function AddOrUpdateClassComponent({ selectedClass, closeModal, fetchData }) {

    const { showToaster } = useToaster();
    const [currentClass, setCurrentClass] = useState({ identifier: "KG", name: "Kindergarden", noOfPeriods: "7", sections: [], subjects: [] });
    const { showLoader, hideLoader } = useLoader();

    useEffect(() => {
        if (selectedClass) {
            selectedClass.sections.forEach((sec, index) => {
                sec.sectionId = index;
            })
            setCurrentClass({
                id: selectedClass.id ?? 0,
                identifier: selectedClass.identifier ?? "",
                name: selectedClass.name ?? "",
                sections: selectedClass.sections || [],
                subjects: selectedClass.subjects || [],
                noOfPeriods: selectedClass.noOfPeriods || 7,
            });
        }
    }, [selectedClass]);

    const addSection = () => {
        setCurrentClass((prev) => ({
            ...prev,
            sections: [...prev.sections, { sectionId: prev.sections.length + 1, name: "" }],
        }));
    };

    const removeSection = (sectionId) => {
        setCurrentClass((prev) => ({
            ...prev,
            sections: prev.sections.filter((section) => section.sectionId !== sectionId),
        }));
    };

    const addSubject = () => {
        setCurrentClass((prev) => ({
            ...prev,
            subjects: [...prev.subjects, { subjectId: prev.subjects.length + 1, name: "", bookName: "", bookPublication: "" }],
        }));
    };

    const removeSubject = (subjectId) => {
        setCurrentClass((prev) => ({
            ...prev,
            subjects: prev.subjects.filter((subject) => subject.subjectId !== subjectId),
        }));
    };

    const handleClassChange = (e) => {
        const id = e.target.value;
        setCurrentClass((prev) => ({
            ...prev,
            identifier: id,
            name: Constants.ClassOptions.find((c) => c.id === id)?.name,
        }));
    };

    const handleSectionChange = (index, value) => {
        const updatedSections = [...currentClass.sections];
        updatedSections[index].name = value;
        setCurrentClass((prev) => ({
            ...prev,
            sections: updatedSections,
        }));
    };

    const handleSubjectChange = (index, target) => {
        const { name, value } = target;
        const updatedSubjects = [...currentClass.subjects];
        updatedSubjects[index][name] = value;
        setCurrentClass((prev) => ({
            ...prev,
            subjects: updatedSubjects,
        }));
    };

    const saveOrUpdateClass = async () => {
        showLoader();
        (selectedClass ?
            ClassService.updateClassAsync(selectedClass.id, currentClass) :
            ClassService.saveClassAsync(currentClass)
        ).then(() => {
            hideLoader();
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
                                    <label htmlFor="category" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Class</label>
                                    <select id="category" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={currentClass.identifier} onChange={handleClassChange}>
                                        {Constants.ClassOptions.map((opt, index) => <option key={index} value={opt.id}>{opt.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="name" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Name</label>
                                    <input type="text" name="name" id="name" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Class nick name" required="" value={currentClass.name} onChange={(e) => setCurrentClass((prev) => ({ ...prev, name: e.target.value }))} />
                                </div>
                                <div>
                                    <label htmlFor="noOfPeriods" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">No of periods per day</label>
                                    <input type="number" name="noOfPeriods" id="noOfPeriods" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Class nick name" required="" value={currentClass.noOfPeriods} onChange={(e) => setCurrentClass((prev) => ({ ...prev, noOfPeriods: e.target.value }))} />
                                </div>
                                <div className="sm:col-span-2 grid gap-2 mt-2">
                                    <div className="flex">
                                        <span className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Sections</span>
                                        <a className="text-sm font-medium text-primary-600 dark:text-primary-500 ml-3 cursor-pointer" onClick={addSection}>+ Add</a>
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        {currentClass.sections.map((sec, index) =>
                                            <div key={index} className="flex items-center">
                                                <input type="text" name="brand" id={sec.sectionId} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Section name" required="" value={sec.name} onChange={(e) => handleSectionChange(index, e.target.value)} />
                                                <span className="text-sm text-red-600 dark:hover:text-white">
                                                    <svg onClick={() => removeSection(sec.sectionId)} className="me-1.5 h-4 w-4 ml-3 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"></path>
                                                    </svg>
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="sm:col-span-2 grid gap-2 mt-2">
                                    <div className="flex">
                                        <span className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Subjects</span>
                                        <a className="text-sm font-medium text-primary-600 dark:text-primary-500 ml-3 cursor-pointer" onClick={addSubject}>+ Add</a>
                                    </div>
                                    {currentClass.subjects.map((sub, index) =>
                                        <div key={index} className="sm:col-span-2 flex items-center gap-4">
                                            <input type="text" name="name" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Subject name" required="" value={sub.name} onChange={(e) => handleSubjectChange(index, e.target)} />
                                            <input type="text" name="bookName" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Book name" required="" value={sub.bookName} onChange={(e) => handleSubjectChange(index, e.target)} />
                                            <input type="text" name="bookPublication" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Publication" required="" value={sub.bookPublication} onChange={(e) => handleSubjectChange(index, e.target)} />
                                            <span className="text-sm text-red-600 dark:hover:text-white">
                                                <svg onClick={() => removeSubject(sub.subjectId)} className="me-1.5 h-4 w-4 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"></path>
                                                </svg>
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button onClick={saveOrUpdateClass} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    {selectedClass ? 'Update class' : 'Save class'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
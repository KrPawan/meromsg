import { ClassService, StudentService } from "@/services";
import { useEffect, useState } from "react";
import { useLoader, useToaster } from "../contexts";

export default function AddOrUpdateStudentModal({ closeModal, classId, selectedStudent, fetchData }) {

    const [student, setStudent] = useState({ firstName: "", lastName: "", classId: classId ?? "", sectionId: "", dateOfBirth: "", parentName: "", localGuardian: "", emergencyContact: "", currentAddress: "", permanentAddress: "" });
    const [allClasses, setAllClasses] = useState([]);
    const [allSections, setAllSections] = useState([]);
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    useEffect(() => {
        if (selectedStudent) {
            setStudent(selectedStudent);
        }

        if (allClasses && classId) {
            const cls = allClasses.find(c => c.id == classId);
            if (cls) {
                const sections = cls.sections;
                setAllSections(sections);
                setStudent((prev) => ({ ...prev, classId: cls.id, sectionId: sections[0]?.id ?? "" }))
            }
        }

    }, [classId, selectedStudent]);

    const fetchAllClasses = async () => {
        ClassService.getAllClasses().then(classData => {
            setAllClasses(classData);
            let sectionData = [];
            if (classId) {
                sectionData = classData.find(_ => _.id == classId).sections;
                setAllSections(sectionData);
            } else {
                sectionData = classData.find(_ => _.id == classData[0].id).sections;
                setAllSections(sectionData);
            }

            if (!selectedStudent && classId) {
                setStudent((prev) => ({ ...prev, classId: classId, sectionId: sectionData[0]?.id ?? "" }))
            }
        }).catch(error => { });
    }

    useEffect(() => {
        fetchAllClasses();
    }, []);

    const onClassChange = (classId) => {
        const sectionData = allClasses.find(_ => _.id == classId).sections;
        setAllSections(sectionData);
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setStudent((prev) => ({
            ...prev,
            [name]: value, // Dynamically update the matching key in student state
        }));
    };

    const isFormValid = () => {
        if (!student.firstName || !student.lastName || !student.classId || (allSections.length > 0 && !student.sectionId)) return false;

        return true;
    }

    const saveStudent = async () => {
        setIsFormSubmitted(true);
        if (!isFormValid()) return;

        showLoader();
        (selectedStudent ?
            StudentService.updateStudentAsync(student.id, student) :
            StudentService.saveStudentAsync(student)
        ).then(data => {
            showToaster("success", selectedStudent ? "Student updated successfully" : "Student added successfully");
            hideLoader();
            closeModal();
            fetchData();
        }).catch(err => {
            hideLoader();
            showToaster("error", selectedStudent ? "Error in updating student" : "Error in adding student");
        });
    }

    return (
        <div id="addOrUpdateStudentModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
            <div className="relative p-4 w-full max-w-2xl h-full">
                {/* <!-- Modal content --> */}
                <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                    {/* <!-- Modal header --> */}
                    <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Add Student
                        </h3>
                        <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                            <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    {/* <!-- Modal body --> */}
                    <div>
                        <div className="grid gap-4 mb-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="firstName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">First name</label>
                                <input type="text" name="firstName" id="firstName" value={student.firstName}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !student.firstName ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'}`}
                                    placeholder="First name" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="lastName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Last name</label>
                                <input type="text" name="lastName" id="lastName" value={student.lastName}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !student.lastName ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'}`}
                                    placeholder="Last name" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="classId" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Class</label>
                                <select id="classId" name="classId" className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !student.classId ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'}`}
                                    onChange={(e) => { handleInputChange(e); onClassChange(e.target.value); }} value={student.classId}>
                                    <option value="" disabled>Select class</option>
                                    {allClasses.map(cls => <option key={cls.id} value={cls.id}>{cls.name}</option>)}
                                </select>
                            </div>
                            {allSections.length > 0 &&
                                <div>
                                    <label htmlFor="sectionId" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Section</label>
                                    <select id="sectionId" name="sectionId" className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !student.sectionId ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'}`}
                                        onChange={handleInputChange} value={student.sectionId}>
                                        <option value="" disabled>Select section</option>
                                        {allSections.map(sec => <option key={sec.id} value={sec.id}>{sec.name}</option>)}
                                    </select>
                                </div>
                            }
                            <div>
                                <label htmlFor="dateOfBirth" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Date of birth</label>
                                <input type="text" name="dateOfBirth" id="dateOfBirth" value={student.dateOfBirth}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="25 Mar 1999" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="parentName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Parent name</label>
                                <input type="text" name="parentName" id="parentName" value={student.parentName}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Father/Mother name" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="localGuardian" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Local guardian</label>
                                <input type="text" name="localGuardian" id="localGuardian" value={student.localGuardian}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Care taker name" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="emergencyContact" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Emergency contact</label>
                                <input type="text" name="emergencyContact" id="emergencyContact" value={student.emergencyContact}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Father/Mother/Care taker contact" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="currentAddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Current address</label>
                                <input type="text" name="currentAddress" id="currentAddress" value={student.currentAddress}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Current address" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="permanentAddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Permanent address</label>
                                <input type="text" name="permanentAddress" id="permanentAddress" value={student.permanentAddress}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Permanent address" required=""
                                    onChange={handleInputChange} />
                            </div>
                        </div>
                        <button type="button"
                            className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                            onClick={saveStudent}>
                            Save
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
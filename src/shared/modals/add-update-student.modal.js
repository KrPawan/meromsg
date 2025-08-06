import { ClassService, StudentService } from "@/services";
import { useEffect, useRef, useState } from "react";
import { useLoader, useToaster } from "../contexts";
import { Constants } from "../models";
import { SmartDatePickerComponent } from "../components";

export default function AddOrUpdateStudentModal({ closeModal, classId, selectedStudent, fetchData, isModalOpen }) {

    const modalRef = useRef();

    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    const [student, setStudent] = useState({ firstName: "", lastName: "", classId: classId ?? "", sectionId: "", dateOfBirth: "", emergencyContact: "", currentAddress: "", permanentAddress: "", billingStartDate: "" });
    const [allClasses, setAllClasses] = useState([]);
    const [allSections, setAllSections] = useState([]);
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);
    const [showParentDetails, setShowParentDetails] = useState(false);
    const [parentList, setParentList] = useState([]);
    const [selectedParent, setSelectedParent] = useState({});

    useEffect(() => {
        if (isModalOpen) {
            setIsFormSubmitted(false);
            if (selectedStudent) {
                setStudent(selectedStudent);
                if (student.parentId && student.parent) {
                    setShowParentDetails(true)
                }
            } else {
                setStudent({ firstName: "", lastName: "", classId: classId ?? "", sectionId: "", dateOfBirth: "", emergencyContact: "", currentAddress: "", permanentAddress: "", billingStartDate: "" })
                setShowParentDetails(false)
            }
        }
    }, [classId, selectedStudent, isModalOpen]);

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

    const addParentDetails = () => {
        setShowParentDetails(true);
        setStudent((prev) => ({
            ...prev,
            parent: { firstName: "", lastName: "", email: "", phoneNumber: "", currentAddress: "", permanentAddress: "", invitationStatus: 0 }
        }))
    }

    const removeParentDetails = () => {
        setShowParentDetails(false);
        let updatedStudent = { ...student };
        delete (updatedStudent.parent);
        setStudent(updatedStudent);
    }

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setStudent((prev) => ({
            ...prev,
            [id]: value,
        }));
    };

    const handleParentInputChange = (e) => {
        let { name, value, checked } = e.target;
        if (name == 'invitationStatus') {
            value = checked ? 1 : 0;
        }

        setStudent((prev) => ({
            ...prev,
            parent: {
                ...prev.parent,
                [name]: value,
            }
        }));

        if (name == 'email' && !value) {
            handleParentInputChange({ target: { name: 'invitationStatus', value: '', checked: false } });
        }
    };

    const searchParent = (email) => {
        setStudent((prev) => ({
            ...prev,
            parentId: "",
        }));

        if (email && Constants.EmailPattern.test(email)) {
            StudentService.getParentDetailsByEmail(email).then(data => {
                if (data && data.length > 0) {
    
                    setParentList(data)
                    showParentListPopup();
                }
            }).catch(error => {

            })
        }
    }

    const isFormValid = () => {
        if (!student.firstName || !student.lastName || !student.classId || (allSections.length > 0 && !student.sectionId) || (student.parent && (!student.parent.firstName))) return false;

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
            if (fetchData) {
                fetchData();
            }
        }).catch(err => {
            
            hideLoader();
            showToaster("error", selectedStudent ? "Error in updating student" : "Error in adding student");
        });
    }

    const showParentListPopup = () => {
        const modalElement = document.querySelector('#parentListModal');
        const modalOptions = {
            backdrop: 'dynamic',
            onHide: () => {
                modalRef.current = null;
                setSelectedParent({});
            },
            onShow: () => {

            },
            onToggle: () => {

            }
        }

        if (!modalRef.current) {
            modalRef.current = new Modal(modalElement, modalOptions);
        }

        modalRef.current.show();
    }

    const closeParentListPopup = () => {
        if (modalRef.current) {
            modalRef.current.hide();
            modalRef.current = null;
        }
    }

    const setParentDetails = () => {
        closeParentListPopup();
        setStudent((prev) => ({
            ...prev,
            parentId: selectedParent.id,
            parent: selectedParent
        }));
    }

    return (
        <>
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
                                    <SmartDatePickerComponent name="dateOfBirth" id="dateOfBirth" placeholder="Select date" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                        onChange={handleInputChange} value={student.dateOfBirth} />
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
                                <div>
                                    <label htmlFor="billingStartDate" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Billing start date</label>
                                    <SmartDatePickerComponent name="billingStartDate" id="billingStartDate" placeholder="Select billing start date" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                        onChange={handleInputChange} value={student.billingStartDate} />
                                </div>
                                <div className="col-span-2">
                                    <div className="flex items-center">
                                        {!showParentDetails && <a className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={addParentDetails}>Add Parent details</a>}
                                        {showParentDetails && <span className="block text-lg font-bold text-gray-900 dark:text-white">Parent Details</span>}
                                        {showParentDetails &&
                                            <span className="text-sm text-red-600 dark:hover:text-white">
                                                <svg onClick={removeParentDetails} className="me-1.5 h-4 w-4 ml-3 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"></path>
                                                </svg>
                                            </span>
                                        }
                                    </div>
                                </div>
                                {(showParentDetails && student.parent) &&
                                    <>
                                        <div>
                                            <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Parent email</label>
                                            <input type="text" name="email" id="email" value={student.parent.email}
                                                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                placeholder="Search parent by email" required=""
                                                onChange={(e) => { handleParentInputChange(e); searchParent(e.target.value); }} />
                                        </div>
                                        <div>
                                            <label htmlFor="phoneNumber" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Parent phone number</label>
                                            <input type="text" name="phoneNumber" id="phoneNumber" value={student.parent.phoneNumber}
                                                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                placeholder="Father/Mother phone number" required=""
                                                onChange={handleParentInputChange} />
                                        </div>
                                        <div>
                                            <label htmlFor="firstName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Parent first name</label>
                                            <input type="text" name="firstName" id="firstName" value={student.parent.firstName}
                                                className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !student.parent.firstName ? 'border-red-300' : 'border-gray-300 dark:border-gray-600'}`}
                                                placeholder="Father/Mother first name" required=""
                                                onChange={handleParentInputChange} />
                                        </div>
                                        <div>
                                            <label htmlFor="lastName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Parent last guardian</label>
                                            <input type="text" name="lastName" id="lastName" value={student.parent.lastName}
                                                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                placeholder="Father/Mother last name" required=""
                                                onChange={handleParentInputChange} />
                                        </div>
                                        <div>
                                            <label htmlFor="currentAddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Parent current address</label>
                                            <input type="text" name="currentAddress" id="currentAddress" value={student.parent.currentAddress}
                                                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                placeholder="Father/Mother current address" required=""
                                                onChange={handleParentInputChange} />
                                        </div>
                                        <div>
                                            <label htmlFor="permanentAddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Parent permanent address</label>
                                            <input type="text" name="permanentAddress" id="permanentAddress" value={student.parent.permanentAddress}
                                                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                placeholder="Father/Mother permanent name" required=""
                                                onChange={handleParentInputChange} />
                                        </div>
                                        {student.parent.accountStatus != 1 &&
                                            <div>
                                                <div className="flex items-center">
                                                    <input id="invitationStatus" name="invitationStatus" type="checkbox" disabled={!student.parent.email} checked={student.parent.invitationStatus == 1}
                                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                        onChange={handleParentInputChange} />
                                                    <label htmlFor="invitationStatus" className="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Send invitation</label>
                                                    {!student.parent.email && <span className="ms-2 text-xs text-red-600 dark:text-red-300">(Email is required))</span>}
                                                </div>
                                            </div>
                                        }
                                    </>
                                }
                            </div>
                            <div className="flex justify-end mt-8">
                                <button type="button"
                                    className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-semibold rounded-lg text-base px-6 py-2.5 shadow-md transition-all duration-150 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800"
                                    onClick={saveStudent}>
                                    {selectedStudent ? 'Update student' : 'Save student'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div id="parentListModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
                <div className="relative p-4 w-full max-w-3xl h-full md:h-auto">
                    <div className="relative p-4 text-center bg-gray-200 rounded-lg shadow-lg dark:bg-gray-800 sm:p-5">
                        <button type="button" className="text-gray-400 absolute top-2.5 right-2.5 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeParentListPopup}>
                            <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path>
                            </svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                        {parentList && parentList.length > 0 && <p className="font-bold mb-4 text-gray-500 dark:text-gray-300">We found some guardians with <span className="font-extrabold text-gray-600 dark:text-gray-200">{parentList[0].email}</span></p>}
                        <div className="p-4 mb-4 text-sm text-yellow-800 rounded-lg bg-yellow-50 dark:bg-gray-800 dark:text-yellow-300" role="alert">
                            Details will be overwritten by selected details
                        </div>
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-100 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="px-4 py-3">First name</th>
                                    <th scope="col" className="px-4 py-3">Last name</th>
                                    <th scope="col" className="px-4 py-3">Phone number</th>
                                    <th scope="col" className="px-4 py-3">Current address</th>
                                    <th scope="col" className="px-4 py-3">Permanent address</th>
                                </tr>
                            </thead>
                            <tbody>
                                {parentList && parentList.map((parent, index) =>
                                    <tr key={index} className={`cursor-pointer hover:bg-white dark:hover:bg-primary-600 ${index % 2 == 0 ? 'bg-gray-50 dark:bg-gray-600' : 'bg-gray-100 dark:bg-gray-700'} ${parent.id == selectedParent?.id ? 'bg-white dark:bg-primary-600' : ''}`} onClick={() => setSelectedParent(parent)}>
                                        <td className="px-4 py-3">{parent.firstName}</td>
                                        <td className="px-4 py-3">{parent.lastName}</td>
                                        <td className="px-4 py-3">{parent.phoneNumber}</td>
                                        <td className="px-4 py-3">{parent.currentAddress}</td>
                                        <td className="px-4 py-3">{parent.permanentAddress}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                        <div className="flex justify-end items-center space-x-4 mt-6">
                            {selectedParent.id &&
                                <button type="button" className="py-2 px-3 text-sm font-medium text-center text-white bg-red-600 rounded-lg hover:bg-red-700 focus:ring-4 focus:outline-none focus:ring-red-300 dark:bg-red-500 dark:hover:bg-red-600 dark:focus:ring-red-900" onClick={setParentDetails}>
                                    Confirm
                                </button>
                            }
                            {/*<button type="button" className="py-2 px-3 text-sm font-medium text-gray-500 bg-white rounded-lg border border-gray-200 hover:bg-gray-100 focus:ring-4 focus:outline-none focus:ring-primary-300 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600">*/}
                            {/*    Cancel*/}
                            {/*</button>*/}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
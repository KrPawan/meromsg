import { useState } from "react";

export default function AddOrUpdateStudentComponent({ modalid, closeModal }) {

    const [student, setStudent] = useState({});
    const saveStudent = () => {
        console.log(student);
    }

    return (<>
        {/* <!-- Main modal --> */}
        <div id={modalid} tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
            <div className="relative p-4 w-full max-w-2xl h-full md:h-auto">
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
                                <label htmlFor="firstname" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">First name</label>
                                <input type="text" name="firstname" id="firstname"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="First name" required=""
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, firstname: e.target.value })) }} />
                            </div>
                            <div>
                                <label htmlFor="lastname" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Last name</label>
                                <input type="text" name="lastname" id="lastname"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Last name" required=""
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, lastname: e.target.value })) }} />
                            </div>
                            <div>
                                <label htmlFor="classid" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Class</label>
                                <select id="classid" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, clssid: e.target.value })) }}>
                                    <option defaultValue="">Select class</option>
                                    <option value="ONE">One</option>
                                    <option value="TWO">Two</option>
                                    <option value="THREE">Three</option>
                                    <option value="FOUR">Four</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="sectionid" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Section</label>
                                <select id="sectionid" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, sectionid: e.target.value })) }}>
                                    <option defaultValue="">None</option>
                                    <option value="sec1">Sec 1</option>
                                    <option value="sec2">Sec 2</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="dateofbirth" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Date of birth</label>
                                <input type="text" name="dateofbirth" id="dateofbirth"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="25 Mar 1999" required=""
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, dateofbirth: e.target.value })) }} />
                            </div>
                            <div>
                                <label htmlFor="parent" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Parent name</label>
                                <input type="text" name="parent" id="parent"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Father/Mother name" required=""
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, parent: e.target.value })) }} />
                            </div>
                            <div>
                                <label htmlFor="localguardian" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Local guardian</label>
                                <input type="text" name="localguardian" id="localguardian"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Care taker name" required=""
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, localguardian: e.target.value })) }} />
                            </div>
                            <div>
                                <label htmlFor="emergencycontact" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Emergency contact</label>
                                <input type="text" name="emergencycontact" id="emergencycontact"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Father/Mother/Care taker contact" required=""
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, emergencycontact: e.target.value })) }} />
                            </div>
                            <div>
                                <label htmlFor="currentaddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Current address</label>
                                <input type="text" name="currentaddress" id="currentaddress"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Current address" required=""
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, currentaddress: e.target.value })) }} />
                            </div>
                            <div>
                                <label htmlFor="permanentaddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Permanent address</label>
                                <input type="text" name="permanentaddress" id="permanentaddress"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Permanent address" required=""
                                    onChange={(e) => { setStudent((prev) => ({ ...prev, permanentaddress: e.target.value })) }} />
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
    </>)
}
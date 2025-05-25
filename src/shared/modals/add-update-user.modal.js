import { UserRoleService, UserService } from "@/services";
import { useEffect, useState } from "react";
import { useToaster } from "../contexts/toaster.context";
import { DatePickerComponent } from "../components";

export default function AddOrUpdateUserModal({ closeModal, selectedUser, fetchData, isModalOpen }) {

    const [userDetails, setUserDetails] = useState(selectedUser ?? { firstName: "", lastName: "", email: "", phoneNumber: "", dateOfBirth: "", qualification: "", experience: "", dateOfJoining: "", specilization: "", emergencyContact: "", currentAddress: "", permanentAddress: "" });
    const [errors, setErrors] = useState({});
    const { showToaster } = useToaster();
    const [allUserRoles, setAllUserRoles] = useState([]);

    useEffect(() => {
        if (isModalOpen) {
            UserRoleService.getAllUserRolesAsync().then(data => {
                setAllUserRoles(data);
            }).catch(error => { });

            if (selectedUser) {
                setUserDetails(selectedUser);
            } else {
                setUserDetails({ firstName: "", lastName: "", email: "", phoneNumber: "", dateOfBirth: "", qualification: "", experience: "", dateOfJoining: "", specilization: "", emergencyContact: "", currentAddress: "", permanentAddress: "" });
            }
        }
    }, [isModalOpen]);

    const handleInputChange = (e) => {
        let { id, value, checked } = e.target;
        if (id == 'invitationStatus') {
            value = checked ? 1 : 0;
        }

        setUserDetails((prev) => ({
            ...prev,
            [id]: value
        }))
    }

    const isUserValid = () => {
        let tempErrors = {};
        if (!userDetails.firstName) tempErrors.firstName = "First name is required";
        if (!userDetails.lastName) tempErrors.lastName = "Last name is required";
        setErrors(tempErrors);
        return Object.keys(tempErrors) == 0;
    }

    const saveOrUpdateUser = () => {
        if (!isUserValid()) return;

        (selectedUser ?
            UserService.updateUserAsync(selectedUser.id, userDetails) :
            UserService.saveUserAsync(userDetails)
        ).then((data) => {
            showToaster("success", selectedUser ? "User updated successfully" : "User added successfully");
            closeModal();
            fetchData();
        }).catch(err => {
            showToaster("error", err);
        });
    }

    return (<>
        {/* <!-- Main modal --> */}
        <div id="addOrUpdateUserModal" tabIndex="-1" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
            <div className="relative p-4 w-full max-w-2xl h-full">
                {/* <!-- Modal content --> */}
                <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                    {/* <!-- Modal header --> */}
                    <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {selectedUser ? "Update staff" : "Add new staff"}
                        </h3>
                        <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    {/* <!-- Modal body --> */}
                    <div>
                        <div className="grid gap-4 mb-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="firstName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">First name</label>
                                <input type="text" name="firstName" id="firstName" value={userDetails.firstName}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="First name" required="" onChange={handleInputChange} />
                                {errors.firstName && <p className="text-red-500 text-xs">{errors.firstName}</p>}
                            </div>
                            <div>
                                <label htmlFor="lastName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Last name</label>
                                <input type="text" name="lastName" id="lastName" value={userDetails.lastName}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Last name" required="" onChange={handleInputChange} />
                                {errors.lastName && <p className="text-red-500 text-xs">{errors.lastName}</p>}
                            </div>
                            <div>
                                <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Email</label>
                                <input type="text" name="email" id="email" value={userDetails.email}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Email" required="" onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="phoneNumber" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Phone number</label>
                                <input type="text" name="phoneNumber" id="phoneNumber" value={userDetails.phoneNumber}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Phone number" required="" onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="dateOfBirth" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Date of birth</label>
                                <DatePickerComponent name="dateOfBirth" id="dateOfBirth" placeholder="Date of birth" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={handleInputChange} value={userDetails.dateOfBirth} />
                            </div>
                            <div>
                                <label htmlFor="qualification" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Qualification</label>
                                <input type="text" name="qualification" id="qualification" value={userDetails.qualification}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Qualification" required="" onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="experience" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Experience</label>
                                <input type="text" name="experience" id="experience" value={userDetails.experience}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Experience" required="" onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="dateOfJoining" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Date of joining</label>
                                <DatePickerComponent name="dateOfJoining" id="dateOfJoining" placeholder="Date of joining" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={handleInputChange} value={userDetails.dateOfJoining} />
                            </div>
                            <div>
                                <label htmlFor="specilization" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Specilization</label>
                                <input type="text" name="specilization" id="specilization" value={userDetails.specilization}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Specilization" required="" onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="emergencyContact" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Emergency contact</label>
                                <input type="text" name="emergencyContact" id="emergencyContact" value={userDetails.emergencyContact}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Emergency contact" required="" onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="currentAddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Current address</label>
                                <input type="text" name="currentAddress" id="currentAddress" value={userDetails.currentAddress}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Current address" required="" onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="permanentAddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Permanent address</label>
                                <input type="text" name="permanentAddress" id="permanentAddress" value={userDetails.permanentAddress}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Permanent address" required="" onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="userRoleId" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">User role</label>
                                <select id="userRoleId" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={(e) => { handleInputChange(e); }} value={userDetails.userRoleId || ""}>
                                    <option value="" disabled>Select user role</option>
                                    {allUserRoles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
                                </select>
                            </div>
                            <div className="flex items-end mb-2">
                                <div className="flex items-center">
                                    <input id="invitationStatus" type="checkbox"
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                        onChange={handleInputChange} />
                                    <label htmlFor="invitationStatus" className="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Send invitation</label>
                                </div>
                            </div>
                        </div>
                        <button type="button" onClick={saveOrUpdateUser}
                            className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                            {/* <svg className="mr-1 -ml-1 w-6 h-6" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd"></path></svg> */}
                            {selectedUser ? "Update" : "Save"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </>)
}
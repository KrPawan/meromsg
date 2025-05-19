import { useEffect, useState } from "react";
import { OrgService } from "@/services";
import { useLoader, useToaster } from "@/shared/contexts";

export default function OrgDetailsComponent() {

    const [errors, setErrors] = useState({});
    const [orgDetails, setOrgDetails] = useState({ fullName: "", shortName: "", establishedOn: "", registrationNumber: "", contactNumber: "", fullAddress: "" });
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    const getOrg = () => {
        OrgService.getOrgAsync().then(data => {
            hideLoader();
            setOrgDetails(data);
        }).catch(error => { })
    }

    useEffect(() => {
        showLoader();
        getOrg();
    }, [])


    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setOrgDetails((prev) => ({ ...prev, [id]: value }));
    }

    const updateOrgDetails = () => {
        showLoader();
        OrgService.updateOrgAsync(orgDetails).then(data => {
            showToaster("success", "Details updated successfully");
            hideLoader();
        }).catch(error => { })
    }

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden sm:p-8 p-6">
                        <h1 className="text-xl font-bold text-gray-900 md:text-2xl dark:text-white text-center mb-6">
                            Org details
                        </h1>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label htmlFor="fullName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Full name</label>
                                <input type="text" name="fullName" id="fullName" value={orgDetails.fullName}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Org full name" required=""
                                    onChange={handleInputChange} />
                                {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName}</p>}
                            </div>
                            <div>
                                <label htmlFor="shortName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Short name</label>
                                <input type="text" name="shortName" id="shortName" value={orgDetails.shortName}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Org short name" required=""
                                    onChange={handleInputChange} />
                                {errors.shortName && <p className="text-red-500 text-xs">{errors.shortName}</p>}
                            </div>
                            <div>
                                <label htmlFor="establishedOn" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Established date</label>
                                <input type="text" name="establishedOn" id="establishedOn" value={orgDetails.establishedOn}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="25 Mar 1999" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="registrationNumber" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Registration Number</label>
                                <input type="text" name="registrationNumber" id="registrationNumber" value={orgDetails.registrationNumber}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="xxx-xxx-xxxx" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="contactNumber" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Contact Number</label>
                                <input type="text" name="contactNumber" id="contactNumber" value={orgDetails.contactNumber}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="000-000-0000" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div className="sm:col-span-2">
                                <label htmlFor="fullAddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Full address</label>
                                <textarea type="text" name="fullAddress" id="fullAddress" value={orgDetails.fullAddress}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Full address" required=""
                                    onChange={handleInputChange} >
                                </textarea>
                            </div>
                            <div className="sm:col-span-2 flex justify-end mt-6">
                                <button onClick={updateOrgDetails} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Save changes
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}
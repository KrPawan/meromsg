import { FileUploadService, OrgService } from "@/services";
import { SmartDatePickerComponent } from "@/shared/components";
import { useLoader, useToaster } from "@/shared/contexts";
import { Constants } from "@/shared/models";
import { useEffect, useState } from "react";

export default function OrgDetailsComponent() {

    const [errors, setErrors] = useState({});
    const [orgDetails, setOrgDetails] = useState({ 
        fullName: "", 
        shortName: "", 
        establishedOn: "", 
        registrationNumber: "", 
        contactNumber: "", 
        fullAddress: "", 
        logoUrl: "", 
        currency: "INR",
        calendarType: "BOTH"
    });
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

    const handleCalendarTypeChange = (type) => {
        setOrgDetails((prev) => ({ ...prev, calendarType: type }));
    }

    const handleLogoUpload = async (e) => {
        e.preventDefault();
        if (!e.target.files[0]) return;

        const formData = new FormData();
        formData.append('file', e.target.files[0]);

        showLoader();
        FileUploadService.uploadFile(`action=orglogo`, formData).then(data => {
            setOrgDetails((prev) => ({ ...prev, logoUrl: data.imageUrl }));
            showToaster("success", "Logo uploaded successfully");
            hideLoader();
        }).catch(error => {
            showToaster("error", "Failed to upload logo");
            hideLoader();
        });
    };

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
                                <SmartDatePickerComponent name="establishedOn" id="establishedOn" placeholder="Select date" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={handleInputChange} value={orgDetails.establishedOn} />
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
                            <div>
                                <label htmlFor="currency" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Currency</label>
                                <select name="currency" id="currency" value={orgDetails.currency}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={handleInputChange}>
                                    {Constants.Currency.map(cur => <option key={cur.id} value={cur.id}>{cur.name}</option>)}
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <label htmlFor="fullAddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Full address</label>
                                <textarea type="text" name="fullAddress" id="fullAddress" value={orgDetails.fullAddress}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Full address" required=""
                                    onChange={handleInputChange} >
                                </textarea>
                            </div>

                            {/* Calendar Type Selection */}
                            <div className="sm:col-span-2">
                                <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Calendar Type</label>
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                                    Choose how dates should be displayed throughout the application
                                </p>
                                <div className="grid gap-4 md:grid-cols-3">
                                    {[
                                        { value: 'AD', label: 'English Calendar', description: 'Show only English (Gregorian) dates' },
                                        { value: 'BS', label: 'Nepali Calendar', description: 'Show only Nepali (Bikram Sambat) dates' },
                                        { value: 'BOTH', label: 'Both Calendars', description: 'Show both English and Nepali dates' }
                                    ].map((option) => (
                                        <div
                                            key={option.value}
                                            className={`relative border-2 rounded-lg p-4 cursor-pointer transition-all ${
                                                orgDetails.calendarType === option.value
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                                            }`}
                                            onClick={() => handleCalendarTypeChange(option.value)}
                                        >
                                            <div className="flex items-center mb-2">
                                                <input
                                                    type="radio"
                                                    name="calendarType"
                                                    value={option.value}
                                                    checked={orgDetails.calendarType === option.value}
                                                    onChange={() => handleCalendarTypeChange(option.value)}
                                                    className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                />
                                                <label className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                    {option.label}
                                                </label>
                                            </div>
                                            <p className="text-xs text-gray-600 dark:text-gray-300">
                                                {option.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Organization Logo</label>
                                <div className="flex items-center space-x-4">
                                    <div className="flex-shrink-0">
                                        {orgDetails.logoUrl ? (
                                            <img src={orgDetails.logoUrl} alt="Organization Logo" className="w-16 h-16 rounded-lg object-cover border border-gray-300" />
                                        ) : (
                                            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center border border-gray-300">
                                                <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.28.282a.75.75 0 1 1-1.06-1.06l.282-.282-1.94-1.939a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <label htmlFor="logo-upload" className="cursor-pointer inline-flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors duration-200">
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                            </svg>
                                            Upload Logo
                                        </label>
                                        <input id="logo-upload" type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                                        <p className="text-xs text-gray-500 mt-1">Recommended size: 200x200 pixels, Max size: 2MB</p>
                                    </div>
                                </div>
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
import { AcademicDetailsService } from "@/services";
import { SmartDatePickerComponent } from '@/shared/components';
import { useLoader, useToaster } from "@/shared/contexts";
import { Constants } from "@/shared/models";
import { useEffect, useState } from "react";

export default function AcademicDetailsComponent() {
    const [errors, setErrors] = useState({});
    const [academicDetails, setAcademicDetails] = useState({ 
        noOfPeriods: "", 
        classCapacity: "", 
        academicYearName: "", 
        startDate: "", 
        endDate: "", 
        weekends: [], 
        attendance: "",
        startDateNepali: "",
        endDateNepali: ""
    });
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();
    const [weekends, setWeekends] = useState([]);
    const [showSelectOption, setShowSelectOption] = useState(false);

    const getAcademicDetails = () => {
        AcademicDetailsService.getAcademicDetailsAsync().then(data => {
            hideLoader();
            if (data) {
                setAcademicDetails(data);
                setWeekends(Constants.DaysOfWeek.filter(day => data.weekends.some(d => d == day.id)));
            }
        }).catch(error => { })
    }

    useEffect(() => {
        showLoader();
        getAcademicDetails();
    }, [])

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setAcademicDetails((prev) => ({ ...prev, [id]: value }));
    }

    const handleDateChange = (name, value, nepaliValue) => {
        setAcademicDetails(prev => ({
            ...prev,
            [name]: value,
            [`${name}Nepali`]: nepaliValue
        }));
    }

    const handleWeekendChange = (e) => {
        const { value } = e.target;
        const newWeekends = [...academicDetails.weekends, value]
        setAcademicDetails((prev) => ({ ...prev, weekends: newWeekends }));
        setShowSelectOption(false);
        setWeekends(Constants.DaysOfWeek.filter(day => newWeekends.some(d => d == day.id)));
    }

    const removeWeekend = (id) => {
        const newWeekends = academicDetails.weekends.filter(day => day != id);
        setAcademicDetails((prev) => ({ ...prev, weekends: newWeekends }));
        setShowSelectOption(false);
        setWeekends(Constants.DaysOfWeek.filter(day => newWeekends.some(d => d == day.id)));
    }

    const updateAcademicDetails = () => {
        showLoader();
        if (academicDetails.id) {
            AcademicDetailsService.updateAcademicDetailsAsync(academicDetails.id, academicDetails).then(data => {
                showToaster("success", "Details updated successfully");
                hideLoader();
            }).catch(error => { })
        } else {
            AcademicDetailsService.saveAcademicDetailsAsync(academicDetails).then(data => {
                showToaster("success", "Details saved successfully");
                hideLoader();
            }).catch(error => { })
        }
    }

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden sm:p-8 p-6">
                        <h1 className="text-xl font-bold text-gray-900 md:text-2xl dark:text-white text-center mb-6">
                            Academic details
                        </h1>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="noOfPeriods" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">No. of periods per day</label>
                                <input type="number" name="noOfPeriods" id="noOfPeriods" value={academicDetails.noOfPeriods}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="7" required=""
                                    onChange={handleInputChange} />
                                {errors.noOfPeriods && <p className="text-red-500 text-xs">{errors.noOfPeriods}</p>}
                            </div>
                            <div>
                                <label htmlFor="classCapacity" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Class capacity</label>
                                <input type="number" name="classCapacity" id="classCapacity" value={academicDetails.classCapacity}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="100" required=""
                                    onChange={handleInputChange} />
                                {errors.classCapacity && <p className="text-red-500 text-xs">{errors.classCapacity}</p>}
                            </div>
                            <div>
                                <label htmlFor="academicYearName" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Current academic year</label>
                                <input type="text" name="academicYearName" id="academicYearName" value={academicDetails.academicYearName}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="2080-81" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="attendance" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Attendance</label>
                                <div className="flex mt-5">
                                    <div className="flex items-center mr-4">
                                        <input id="manual" type="radio" value="manual" name="attendance" checked={academicDetails.attendance == 'manual'} className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" onChange={(e) => setAcademicDetails((prev) => ({ ...prev, attendance: e.target.value }))} />
                                        <label htmlFor="manual" className="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Manual</label>
                                    </div>
                                    <div className="flex items-center">
                                        <input id="biometric" type="radio" value="biometric" name="attendance" checked={academicDetails.attendance == 'biometric'} className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600" onChange={(e) => setAcademicDetails((prev) => ({ ...prev, attendance: e.target.value }))} />
                                        <label htmlFor="biometric" className="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Biometric</label>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="startDate" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Academic Year Start Date</label>
                                <SmartDatePickerComponent
                                    name="startDate"
                                    id="startDate"
                                    value={academicDetails.startDate || ""}
                                    nepaliValue={academicDetails.startDateNepali || ""}
                                    onChange={(engDate, nepaliDate) => handleDateChange("startDate", engDate, nepaliDate)}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Select date"
                                />
                            </div>
                            <div>
                                <label htmlFor="endDate" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Academic Year End Date</label>
                                <SmartDatePickerComponent
                                    name="endDate"
                                    id="endDate"
                                    value={academicDetails.endDate || ""}
                                    nepaliValue={academicDetails.endDateNepali || ""}
                                    onChange={(engDate, nepaliDate) => handleDateChange("endDate", engDate, nepaliDate)}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Select date"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label htmlFor="weekends" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Weekends</label>
                                <div className="flex">
                                    {weekends.map(weekend =>
                                        <span key={weekend.id} id="badge-dismiss-dark" className="inline-flex items-center px-2 py-1 mr-4 text-sm font-medium text-gray-800 bg-gray-100 rounded-lg dark:bg-gray-700 dark:text-gray-300">
                                            {weekend.name}
                                            <button type="button" className="inline-flex items-center p-1 ms-2 text-sm text-gray-400 bg-transparent rounded-xs hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-gray-600 dark:hover:text-gray-300" data-dismiss-target="#badge-dismiss-dark" aria-label="Remove" onClick={() => removeWeekend(weekend.id)}>
                                                <svg className="w-2 h-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
                                                </svg>
                                                <span className="sr-only">Remove badge</span>
                                            </button>
                                        </span>
                                    )}

                                    {!showSelectOption &&
                                        <a className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={() => setShowSelectOption(true)}>+ Add</a>}
                                    {showSelectOption &&
                                        <select id="category" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value="0" onChange={handleWeekendChange}>
                                            <option value="0" disabled>Select day</option>
                                            {Constants.DaysOfWeek.filter(day => !academicDetails.weekends.some(d => d == day.id)).map((opt, index) => <option key={index} value={opt.id}>{opt.name}</option>)}
                                        </select>
                                    }
                                </div>
                            </div>
                            <div className="sm:col-span-2 flex justify-end mt-6">
                                <button onClick={updateAcademicDetails} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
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
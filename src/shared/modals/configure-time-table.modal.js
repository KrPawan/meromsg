import { TimeTableService } from "@/services";
import { useEffect, useState } from "react";
import { useToaster } from "../contexts";
import { Constants } from "../models";

export default function ConfigureTimeTableModal({ selectedClass, fetchData, closeModal }) {
    const { showToaster } = useToaster();
    const [currentClass, setCurrentClass] = useState({ id: "", noOfPeriods: 7, subjects: [], faculties: [], timeTables: [] });
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);

    useEffect(() => {
        if (selectedClass) {
            setCurrentClass(selectedClass);
        }
    }, [selectedClass])

    const handleTimeTableChange = (dayId, periodId, target) => {
        const { id, value } = target;
        const updatedTimeTables = currentClass.timeTables.map(day => {
            if (day.id === dayId) {
                return {
                    ...day,
                    periods: day.periods.map(period => {
                        if (period.id === periodId) {
                            return {
                                ...period,
                                day: dayId,
                                periodId: periodId,
                                [id]: value
                            };
                        }
                        return period;
                    })
                };
            }
            return day;
        });

        setCurrentClass((prev) => ({ ...prev, timeTables: updatedTimeTables }));
    }


    const saveOrUpdateTimeTable = () => {
        setIsFormSubmitted(true);
        const timeTables = currentClass.timeTables.filter(day => !day.isWeekend).flatMap(day => day.periods);

        if (timeTables.every(day => day.subjectId && day.facultyId)) {
            (currentClass.isTimeTableConfigured ?
                TimeTableService.updateTimeTablesAsync(currentClass.classId, timeTables) :
                TimeTableService.saveTimeTablesAsync(currentClass.classId, currentClass.sectionId, timeTables)
            ).then(data => {
                showToaster("success", "Time table configured successfully");
                fetchData();
                closeModal(true);
            }).catch(err => {
                showToaster("erro", "Error in configuring time table");
            });
        }
    }

    return (
        <>
            <div id="configureTimeTableModal" tabIndex="-1" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
                <div className="relative p-4 h-full">
                    {/* <!-- Modal content --> */}
                    <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                        {/* <!-- Modal header --> */}
                        <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Configure time table for {currentClass.className}
                            </h3>
                            <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        {/* <!-- Modal body --> */}
                        <div>
                            <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">

                                        </th>
                                        {Constants.Periods.filter(p => p.id <= currentClass.noOfPeriods).map(period => (
                                            <th key={period.id} scope="col" className="px-6 py-3">
                                                {period.name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentClass.timeTables.map(day => (
                                        <tr key={day.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200">
                                            <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                                {day.name}
                                            </th>
                                            {!day.isWeekend && day.periods.map(period => (
                                                <td key={period.id} className="px-6 py-4">
                                                    <div>
                                                        <select id="subjectId" className={`bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 mb-2 ${isFormSubmitted && !period.subjectId ? 'border-red-300' : ''}`} value={period.subjectId} onChange={(e) => handleTimeTableChange(day.id, period.id, e.target)}>
                                                            <option value="" disabled>Subject</option>
                                                            {currentClass.subjects.map(sub => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
                                                        </select>
                                                        <select id="facultyId" className={`bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !period.facultyId ? 'border-red-300' : ''}`} value={period.facultyId} onChange={(e) => handleTimeTableChange(day.id, period.id, e.target)}>
                                                            <option value="" disabled>Teacher</option>
                                                            {currentClass.faculties.map(fac => <option key={fac.id} value={fac.id}>{fac.name}</option>)}
                                                        </select>
                                                    </div>
                                                </td>
                                            ))}
                                            {day.isWeekend &&
                                                <td colSpan={currentClass.noOfPeriods} className="text-center bg-gray-100 dark:bg-gray-900">W e e k e n d</td>
                                            }
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="flex items-center justify-end mt-8">
                                <button type="button" onClick={saveOrUpdateTimeTable} className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-semibold rounded-lg text-base px-6 py-2.5 shadow-md transition-all duration-150 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                                    Save changes
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
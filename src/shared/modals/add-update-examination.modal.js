import { ExaminationService } from '@/services';
import { SmartDatePickerComponent } from '@/shared/components';
import { useEffect, useState } from 'react';
import { useToaster } from '../contexts';

export default function AddOrUpdateExaminationModal({ closeModal, selectedExamination, academicYears, selectedAcademicYearId, fetchData, isModalOpen }) {
    const [examination, setExamination] = useState({
        name: '',
        academicYearId: '',
        startDate: '',
        endDate: '',
        isFinal: false,
        isUsedInFinalGrade: false,
        weightage: 0
    });
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);
    const { showToaster } = useToaster();

    useEffect(() => {
        if (selectedExamination && isModalOpen) {
            setExamination({
                name: selectedExamination.name || '',
                academicYearId: selectedExamination.academicYearId || selectedAcademicYearId || '',
                startDate: selectedExamination.startDate ? selectedExamination.startDate.split('T')[0] : '',
                endDate: selectedExamination.endDate ? selectedExamination.endDate.split('T')[0] : '',
                isFinal: selectedExamination.isFinal || false,
                isUsedInFinalGrade: selectedExamination.isUsedInFinalGrade || false,
                weightage: selectedExamination.weightage || 0
            });
        } else if (isModalOpen) {
            setExamination({
                name: '',
                academicYearId: selectedAcademicYearId || '',
                startDate: '',
                endDate: '',
                isFinal: false,
                isUsedInFinalGrade: false,
                weightage: 0
            });
        }
        setIsFormSubmitted(false);
    }, [selectedExamination, isModalOpen, selectedAcademicYearId]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setExamination(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const saveOrUpdateExamination = async () => {
        setIsFormSubmitted(true);
        if (!examination.name || !examination.academicYearId || !examination.startDate || !examination.endDate) {
            showToaster("warning", "Please fill in all required fields");
            return;
        }
        if (new Date(examination.startDate) >= new Date(examination.endDate)) {
            showToaster("warning", "End date must be after start date");
            return;
        }
        if (examination.weightage < 0 || examination.weightage > 100) {
            showToaster("warning", "Weightage must be between 0 and 100");
            return;
        }

        (selectedExamination?.id ?
            ExaminationService.updateExaminationAsync(selectedExamination.id, examination)
            : ExaminationService.saveExaminationAsync(examination))
            .then(response => {
                showToaster("success", selectedExamination?.id ? "Examination updated successfully" : "Examination added successfully");
                closeModal();
                fetchData();
            }).catch(error => {
                showToaster("error", "Failed to save examination");
            })
    };

    return (
        <div id="addOrUpdateExaminationModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
            <div className="relative p-4 w-full max-w-2xl h-full md:h-auto">
                <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                    <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {selectedExamination ? 'Update Examination' : 'Add New Examination'}
                        </h3>
                        <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                            <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path>
                            </svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    <form>
                        <div className="grid gap-4 mb-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Examination Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    id="name"
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !examination.name ? 'border-red-300' : ''}`}
                                    placeholder="Enter examination name"
                                    value={examination.name}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="academicYearId" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Academic Year *</label>
                                <select
                                    name="academicYearId"
                                    id="academicYearId"
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !examination.academicYearId ? 'border-red-300' : ''}`}
                                    value={examination.academicYearId}
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="">Select academic year</option>
                                    {academicYears.map(year => (
                                        <option key={year.id} value={year.id}>{year.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="weightage" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Weightage (%)</label>
                                <input
                                    type="number"
                                    name="weightage"
                                    id="weightage"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    className="bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="0.00"
                                    value={examination.weightage}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div>
                                <label htmlFor="startDate" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Start Date *</label>
                                <SmartDatePickerComponent
                                    id="startDate"
                                    name="startDate"
                                    value={examination.startDate}
                                    onChange={handleInputChange}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !examination.startDate ? 'border-red-300' : ''}`}
                                    placeholder="Select date"
                                />
                            </div>
                            <div>
                                <label htmlFor="endDate" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">End Date *</label>
                                <SmartDatePickerComponent
                                    id="endDate"
                                    name="endDate"
                                    value={examination.endDate}
                                    onChange={handleInputChange}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !examination.endDate ? 'border-red-300' : ''}`}
                                    placeholder="Select date"
                                />
                            </div>
                            <div className="flex items-center">
                                <input
                                    id="isFinal"
                                    name="isFinal"
                                    type="checkbox"
                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    checked={examination.isFinal}
                                    onChange={handleInputChange}
                                />
                                <label htmlFor="isFinal" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                                    Is Final Examination
                                </label>
                            </div>
                            <div className="flex items-center">
                                <input
                                    id="isUsedInFinalGrade"
                                    name="isUsedInFinalGrade"
                                    type="checkbox"
                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    checked={examination.isUsedInFinalGrade}
                                    onChange={handleInputChange}
                                />
                                <label htmlFor="isUsedInFinalGrade" className="ml-2 text-sm font-medium text-gray-900 dark:text-gray-300">
                                    Used in Final Grade Calculation
                                </label>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4 mt-8 justify-end">
                            <button
                                type="button"
                                onClick={saveOrUpdateExamination}
                                className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-semibold rounded-lg text-base px-6 py-2.5 shadow-md transition-all duration-150 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                            >
                                {selectedExamination ? 'Update' : 'Save'} Examination
                            </button>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="ml-2 inline-flex items-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 focus:ring-4 focus:ring-primary-200 font-medium text-base px-6 py-2.5 transition-all duration-150 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-500 dark:hover:bg-gray-600 dark:focus:ring-primary-800"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
} 
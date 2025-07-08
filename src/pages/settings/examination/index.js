import { AcademicDetailsService, ClassService, ExaminationService } from '@/services';
import { useToaster } from '@/shared/contexts';
import { AddOrUpdateExaminationModal, DeleteConfirmationModal } from '@/shared/modals';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export default function ExaminationComponent() {
    const router = useRouter();
    const [examinations, setExaminations] = useState([]);
    const [academicYears, setAcademicYears] = useState([]);
    const [currentAcademicYearId, setCurrentAcademicYearId] = useState('');
    const [selectedAcademicYearId, setSelectedAcademicYearId] = useState('');
    const [classes, setClasses] = useState([]);
    const [selectedExamination, setSelectedExamination] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteItem, setDeleteItem] = useState(null);
    const { showToaster } = useToaster();

    useEffect(() => {
        fetchAcademicYears();
        ClassService.getOnlyClasses().then(setClasses);
    }, []);

    useEffect(() => {
        if (selectedAcademicYearId) {
            fetchExaminations(selectedAcademicYearId);
        }
    }, [selectedAcademicYearId]);

    const fetchAcademicYears = async () => {
        try {
            const years = await AcademicDetailsService.getAllAcademicYearsAsync();
            setAcademicYears(years || []);
            const current = years.find(y => y.status === 'current');
            if (current) {
                setCurrentAcademicYearId(current.id);
                setSelectedAcademicYearId(current.id);
            } else if (years.length > 0) {
                setSelectedAcademicYearId(years[0].id);
            }
        } catch (error) {
            showToaster('error', 'Failed to load academic years');
        }
    };

    const fetchExaminations = async (academicYearId) => {
        try {
            const exams = await ExaminationService.getExaminationsByAcademicYearIdAsync(academicYearId);
            setExaminations(exams || []);
        } catch (error) {
            showToaster('error', 'Failed to load examinations');
        }
    };

    const showModal = () => {
        setIsModalOpen(true);
        const modalElement = document.querySelector(`#addOrUpdateExaminationModal`);
        if (modalElement) modalElement.classList.remove('hidden');
    };
    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedExamination(null);
        const modalElement = document.querySelector(`#addOrUpdateExaminationModal`);
        if (modalElement) modalElement.classList.add('hidden');
    };
    const showDeleteModal = (item) => {
        setDeleteItem(item);
        setIsDeleteModalOpen(true);
        const modalElement = document.querySelector('#deleteConfirmationModal');
        if (modalElement) modalElement.classList.remove('hidden');
    };
    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setDeleteItem(null);
        const modalElement = document.querySelector('#deleteConfirmationModal');
        if (modalElement) modalElement.classList.add('hidden');
    };
    const handleDelete = async () => {
        try {
            await ExaminationService.deleteExaminationAsync(deleteItem.id);
            showToaster('success', 'Examination deleted successfully');
            closeDeleteModal();
            fetchExaminations(selectedAcademicYearId);
        } catch (error) {
            showToaster('error', 'Failed to delete examination');
        }
    };
    const editExamination = (examination) => {
        setSelectedExamination(examination);
        showModal();
    };
    const formatDate = (dateString) => new Date(dateString).toLocaleDateString();
    const getAcademicYearName = (id) => {
        const year = academicYears.find(y => y.id === id);
        return year ? year.name : '';
    };
    return (
        <section>
            <div className="p-4 bg-white block sm:flex items-center justify-between border-b border-gray-200 lg:mt-1.5 dark:bg-gray-800 dark:border-gray-700">
                <div className="w-full mb-1">
                    <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">Examination Management</h1>
                        <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                            <label htmlFor="academicYearFilter" className="mr-2 text-sm font-medium text-gray-700 dark:text-gray-300">Academic Year:</label>
                            <select
                                id="academicYearFilter"
                                value={selectedAcademicYearId}
                                onChange={e => setSelectedAcademicYearId(e.target.value)}
                                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                            >
                                {academicYears.map(year => (
                                    <option key={year.id} value={year.id}>{year.name}</option>
                                ))}
                            </select>
                            <button
                                onClick={showModal}
                                className="inline-flex items-center justify-center px-3 py-2 text-sm font-medium text-center text-white rounded-lg bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                            >
                                <svg className="w-5 h-5 mr-2 -ml-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd"></path>
                                </svg>
                                Add Examination
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Academic Year</th>
                            <th scope="col" className="px-6 py-3">Start Date</th>
                            <th scope="col" className="px-6 py-3">End Date</th>
                            <th scope="col" className="px-6 py-3">Final Exam</th>
                            <th scope="col" className="px-6 py-3">Used in Final Grade</th>
                            <th scope="col" className="px-6 py-3">Weightage</th>
                            <th scope="col" className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {examinations.map((examination) => (
                            <tr key={examination.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    {examination.name}
                                </td>
                                <td className="px-6 py-4">{getAcademicYearName(examination.academicYearId)}</td>
                                <td className="px-6 py-4">{formatDate(examination.startDate)}</td>
                                <td className="px-6 py-4">{formatDate(examination.endDate)}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${examination.isFinal ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}>
                                        {examination.isFinal ? 'Yes' : 'No'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${examination.isUsedInFinalGrade ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}>
                                        {examination.isUsedInFinalGrade ? 'Yes' : 'No'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">{examination.weightage}%</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={() => editExamination(examination)}
                                            className="font-medium text-blue-600 dark:text-blue-500 hover:underline"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => showDeleteModal(examination)}
                                            className="font-medium text-red-600 dark:text-red-500 hover:underline"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {/* Modals */}
            <AddOrUpdateExaminationModal
                closeModal={closeModal}
                selectedExamination={selectedExamination}
                academicYears={academicYears}
                selectedAcademicYearId={selectedAcademicYearId}
                fetchData={() => fetchExaminations(selectedAcademicYearId)}
                isModalOpen={isModalOpen}
            />
            <DeleteConfirmationModal
                closeModal={closeDeleteModal}
                handleDelete={handleDelete}
                itemName={deleteItem?.name}
                itemType={'examination'}
                isModalOpen={isDeleteModalOpen}
            />
        </section>
    );
} 
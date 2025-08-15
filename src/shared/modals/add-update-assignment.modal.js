import { AssignmentService } from '@/services';
import { SmartDatePickerComponent } from '@/shared/components';
import { useToaster } from '@/shared/contexts';
import { useEffect, useState } from 'react';

export default function AddUpdateAssignmentModal({ allClasses, isOpen, onClose, assignment = null, onSuccess }) {
    const { showToaster } = useToaster();
    const [formData, setFormData] = useState({
        classId: '',
        sectionId: '',
        subjectId: '',
        title: '',
        description: '',
        dueDate: '',
        dueTime: '',
        attachmentUrl: '',
        status: 'active',
    });
    const [loading, setLoading] = useState(false);
    const [classes, setClasses] = useState([]);
    const [sections, setSections] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loadingClasses] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setClasses(allClasses);
            if (assignment && assignment.classId) {
                setSectionsAndSubjects(assignment.classId);
            }
        }
    }, [isOpen]);

    useEffect(() => {
        if (assignment) {
            setFormData({
                id: assignment.id,
                classId: assignment.classId,
                sectionId: assignment.sectionId || '',
                subjectId: assignment.subjectId,
                title: assignment.title,
                description: assignment.description || '',
                dueDate: assignment.dueDate,
                dueTime: assignment.dueTime || '',
                attachmentUrl: assignment.attachmentUrl || '',
                status: assignment.status,
            });
            if (assignment.classId) {
                setSectionsAndSubjects(assignment.classId);
            }
        } else {
            setFormData({
                classId: '',
                sectionId: '',
                subjectId: '',
                title: '',
                description: '',
                dueDate: '',
                dueTime: '',
                attachmentUrl: '',
                status: 'active',
            });
        }
    }, [assignment]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (assignment) {
                await AssignmentService.updateAssignment(assignment.id, formData);
                showToaster('success', 'Assignment updated successfully');
            } else {
                await AssignmentService.saveAssignment(formData);
                showToaster('success', 'Assignment added successfully');
            }
            onSuccess();
            onClose();
        } catch (error) {
            showToaster('error', 'Failed to save assignment');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Load sections and subjects when class changes
        if (name === 'classId' && value) {
            setSectionsAndSubjects(value);
            setFormData(prev => ({
                ...prev,
                sectionId: '',
                subjectId: ''
            }));
        }
    };

    const setSectionsAndSubjects = (classId) => {
        const selectedClass = classes.find(cls => cls.id == classId);
        if (selectedClass) {
            setSections(selectedClass.sections);
            setSubjects(selectedClass.subjects);
        } else {
            setSections([]);
            setSubjects([]);
        }
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {assignment ? 'Update Assignment' : 'Add New Assignment'}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Class *
                            </label>
                            <select
                                name="classId"
                                value={formData.classId}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                                required
                                disabled={loadingClasses}
                            >
                                <option value="">Select Class</option>
                                {classes.map((cls) => (
                                    <option key={cls.id} value={cls.id}>
                                        {cls.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Section
                            </label>
                            <select
                                name="sectionId"
                                value={formData.sectionId}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="">All Sections</option>
                                {sections.map((section) => (
                                    <option key={section.id} value={section.id}>
                                        {section.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Subject *
                        </label>
                        <select
                            name="subjectId"
                            value={formData.subjectId}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            required
                        >
                            <option value="">Select Subject</option>
                            {subjects.map((subject) => (
                                <option key={subject.id} value={subject.id}>
                                    {subject.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Title *
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Enter assignment title"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows="4"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Enter assignment description"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Due Date *
                            </label>
                            <SmartDatePickerComponent
                                id="dueDate"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleInputChange}
                                className="w-full"
                                placeholder="Select due date"
                                required
                            />
                        </div>

                        {/*<div>*/}
                        {/*    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">*/}
                        {/*        Due Time*/}
                        {/*    </label>*/}
                        {/*    <input*/}
                        {/*        type="time"*/}
                        {/*        name="dueTime"*/}
                        {/*        value={formData.dueTime}*/}
                        {/*        onChange={handleInputChange}*/}
                        {/*        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"*/}
                        {/*    />*/}
                        {/*</div>*/}
                        <div>
                            <label for="time" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Start Time</label>
                            <div class="relative">
                                <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                                    <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                        <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <input type="time" name="dueTime" value={formData.dueTime} onChange={handleInputChange} className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Attachment URL
                        </label>
                        <input
                            type="url"
                            name="attachmentUrl"
                            value={formData.attachmentUrl}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Enter attachment URL (optional)"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Status
                        </label>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : (assignment ? 'Update' : 'Add')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
} 
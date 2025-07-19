import { ClassService, AssignmentService, UserService } from '@/services';
import { useToaster } from '@/shared/contexts';
import { AddUpdateAssignmentModal, DeleteConfirmationModal } from '@/shared/modals';
import { useEffect, useState } from 'react';

export default function AssignmentManagement() {
    const { showToaster } = useToaster();
    const [assignmentList, setAssignmentList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [assignmentToDelete, setAssignmentToDelete] = useState(null);
    const [classes, setClasses] = useState([]);
    const [sections, setSections] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [facultyList, setFacultyList] = useState([]);
    const [filters, setFilters] = useState({
        classId: '',
        sectionId: '',
        subjectId: '',
        facultyId: '',
        status: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [assignmentData, classesData, facultyData] = await Promise.all([
                AssignmentService.getAllAssignment(),
                ClassService.getAllClasses(),
                UserService.getAllUsersAsync()
            ]);

            setAssignmentList(assignmentData || []);
            setClasses(classesData || []);
            setFacultyList(facultyData || []);
        } catch (error) {
            console.log(error)
            showToaster('error', 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (name, value) => {
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAddAssignment = () => {
        setSelectedAssignment(null);
        setIsModalOpen(true);
    };

    const handleEditAssignment = (assignment) => {
        setSelectedAssignment(assignment);
        setIsModalOpen(true);
    };

    const handleDeleteAssignment = (assignment) => {
        setAssignmentToDelete(assignment);
        setIsDeleteModalOpen(true);
    };

    const confirmDeleteAssignment = async () => {
        try {
            await AssignmentService.deleteAssignment(assignmentToDelete.id);
            showToaster('success', 'Assignment deleted successfully');
            loadData();
        } catch (error) {
            showToaster('error', 'Failed to delete assignment');
        } finally {
            setIsDeleteModalOpen(false);
            setAssignmentToDelete(null);
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            active: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', text: 'Active' },
            completed: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', text: 'Completed' },
            cancelled: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', text: 'Cancelled' }
        };
        const config = statusConfig[status] || statusConfig.active;
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
                {config.text}
            </span>
        );
    };

    const getClassName = (classId) => {
        const cls = classes.find(c => c.id === classId);
        return cls ? cls.name : 'Unknown';
    };

    const getSubjectName = (subjectId) => {
        const subject = classes.flat(cls => cls.subjects).find(s => s.id === subjectId);
        return subject ? subject.name : 'Unknown';
    };

    const getFacultyName = (facultyId) => {
        const faculty = facultyList.find(f => f.id === facultyId);
        return faculty ? `${faculty.firstName} ${faculty.lastName}` : 'Unknown';
    };

    const filteredAssignment = assignmentList.filter(assignment => {
        if (filters.classId && assignment.classId !== parseInt(filters.classId)) return false;
        if (filters.sectionId && assignment.sectionId !== parseInt(filters.sectionId)) return false;
        if (filters.subjectId && assignment.subjectId !== parseInt(filters.subjectId)) return false;
        if (filters.facultyId && assignment.facultyId !== parseInt(filters.facultyId)) return false;
        if (filters.status && assignment.status !== filters.status) return false;
        return true;
    });

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Assignment Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Manage assignment assignments for all classes and subjects
                </p>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Filters</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Class
                        </label>
                        <select
                            value={filters.classId}
                            onChange={(e) => {
                                handleFilterChange('classId', e.target.value);
                                const selectedClass = classes.find(cls => cls.id == e.target.value)
                                if (selectedClass) {
                                    setSections(selectedClass.sections);
                                    setSubjects(selectedClass.subjects);
                                } else {
                                    setSections([]);
                                    setSubjects([]);
                                }
                            }}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">All Classes</option>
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
                            value={filters.sectionId}
                            onChange={(e) => handleFilterChange('sectionId', e.target.value)}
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

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Subject
                        </label>
                        <select
                            value={filters.subjectId}
                            onChange={(e) => handleFilterChange('subjectId', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">All Subjects</option>
                            {subjects.map((subject) => (
                                <option key={subject.id} value={subject.id}>
                                    {subject.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Faculty
                        </label>
                        <select
                            value={filters.facultyId}
                            onChange={(e) => handleFilterChange('facultyId', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">All Faculty</option>
                            {facultyList.map((faculty) => (
                                <option key={faculty.id} value={faculty.id}>
                                    {faculty.firstName} {faculty.lastName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Status
                        </label>
                        <select
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={() => setFilters({
                                classId: '',
                                sectionId: '',
                                subjectId: '',
                                facultyId: '',
                                status: ''
                            })}
                            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Assignment Assignments
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        {filteredAssignment.length} assignment{filteredAssignment.length !== 1 ? 's' : ''} found
                    </p>
                </div>
                <button
                    onClick={handleAddAssignment}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Add Assignment
                </button>
            </div>

            {/* Assignment List */}
            {loading ? (
                <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-2 text-gray-500 dark:text-gray-400">Loading assignment assignments...</p>
                </div>
            ) : filteredAssignment.length === 0 ? (
                <div className="text-center py-8">
                    <div className="text-gray-400 dark:text-gray-500 mb-4">
                        <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <p className="text-gray-500 dark:text-gray-400">No assignment assignments found.</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Click "Add Assignment" to create the first assignment.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredAssignment.map((assignment) => (
                        <div
                            key={assignment.id}
                            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                            {getClassName(assignment.classId)}
                                        </span>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                            {getSubjectName(assignment.subjectId)}
                                        </span>
                                        {getStatusBadge(assignment.status)}
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                        {assignment.title}
                                    </h3>
                                    {assignment.description && (
                                        <p className="text-gray-600 dark:text-gray-400 mb-3">
                                            {assignment.description}
                                        </p>
                                    )}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                        <div>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Due Date:</span>
                                            <span className="ml-2 text-gray-600 dark:text-gray-400">
                                                {new Date(assignment.dueDate).toLocaleDateString()}
                                            </span>
                                        </div>
                                        {assignment.dueTime && (
                                            <div>
                                                <span className="font-medium text-gray-700 dark:text-gray-300">Due Time:</span>
                                                <span className="ml-2 text-gray-600 dark:text-gray-400">
                                                    {assignment.dueTime}
                                                </span>
                                            </div>
                                        )}
                                        <div>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">Faculty:</span>
                                            <span className="ml-2 text-gray-600 dark:text-gray-400">
                                                {getFacultyName(assignment.facultyId)}
                                            </span>
                                        </div>
                                    </div>
                                    {assignment.attachmentUrl && (
                                        <div className="mt-3">
                                            <a
                                                href={assignment.attachmentUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                                            >
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                                View Attachment
                                            </a>
                                        </div>
                                    )}
                                </div>
                                <div className="flex gap-2 ml-4">
                                    <button
                                        onClick={() => handleEditAssignment(assignment)}
                                        className="p-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                                        title="Edit assignment"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => handleDeleteAssignment(assignment)}
                                        className="p-2 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                        title="Delete assignment"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modals */}
            <AddUpdateAssignmentModal
                allClasses={classes}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                assignment={selectedAssignment}
                onSuccess={loadData}
            />

            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDeleteAssignment}
                title="Delete Assignment"
                message={`Are you sure you want to delete the assignment "${assignmentToDelete?.title}"?`}
            />
        </div>
    );
} 
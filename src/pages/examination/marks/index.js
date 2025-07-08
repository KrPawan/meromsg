import { ClassService, ExaminationService, StudentService } from '@/services';
import { useToaster } from '@/shared/contexts';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export default function StudentMarksComponent() {
    const router = useRouter();
    const [examinations, setExaminations] = useState([]);
    const [unitTests, setUnitTests] = useState([]);
    const [classes, setClasses] = useState([]);
    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedExam, setSelectedExam] = useState('');
    const [selectedExamType, setSelectedExamType] = useState('examination');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [studentMarks, setStudentMarks] = useState([]);
    const [existingMarks, setExistingMarks] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const { showToaster } = useToaster();

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        if (selectedClass) {
            fetchStudents();
            fetchSubjects();
        }
    }, [selectedClass]);

    useEffect(() => {
        if (selectedExam && selectedSubject) {
            fetchExistingMarks();
        }
    }, [selectedExam, selectedSubject]);

    const fetchInitialData = () => {
        Promise.all([
            ExaminationService.getAllExaminationsAsync(),
            ClassService.getOnlyClasses()
        ]).then(([examsData, classesData]) => {
            setExaminations(examsData || []);
            setClasses(classesData || []);
        }).catch(error => {
            showToaster("error", "Failed to load data");
        });
    };

    const fetchStudents = () => {
        StudentService.getAllStudentsAsync(selectedClass).then(response => {
            setStudents(response || []);
            setStudentMarks([]);
        }).catch(error => {
            showToaster("error", "Failed to load students");
        });
    };

    const fetchSubjects = () => {
        ClassService.getSubjectsAsync(selectedClass).then(response => {
            setSubjects(response || []);
        }).catch(error => {
            showToaster("error", "Failed to load subjects");
        })
    };

    const fetchExistingMarks = () => {
        ExaminationService.getStudentExamMarksByExamAndSubjectAsync(
            selectedExam,
            selectedExamType,
            selectedSubject
        ).then(response => {
            setExistingMarks(response || []);
            // Initialize student marks with existing data
            const marksMap = {};
            response.forEach(mark => {
                marksMap[mark.studentId] = mark;
            });

            const initializedMarks = students.map(student => ({
                studentId: student.id,
                studentName: `${student.firstName} ${student.lastName}`,
                regNo: student.regNo,
                marksObtained: marksMap[student.id]?.marksObtained || '',
                maxMarks: marksMap[student.id]?.maxMarks || 100,
                remarks: marksMap[student.id]?.remarks || ''
            }));

            setStudentMarks(initializedMarks);
        }).catch(error => {
            showToaster("error", "Failed to load existing marks");
        });
    };

    const handleMarkChange = (studentId, field, value) => {
        setStudentMarks(prev => prev.map(mark => 
            mark.studentId === studentId 
                ? { ...mark, [field]: value }
                : mark
        ));
    };

    const saveMarks = async () => {
        setIsLoading(true);
        try {
            const marksToSave = studentMarks
                .filter(mark => mark.marksObtained !== '' && mark.marksObtained !== null)
                .map(mark => ({
                    studentId: mark.studentId,
                    examId: parseInt(selectedExam),
                    examType: selectedExamType,
                    subjectId: parseInt(selectedSubject),
                    marksObtained: parseFloat(mark.marksObtained),
                    maxMarks: parseFloat(mark.maxMarks),
                    remarks: mark.remarks
                }));

            if (marksToSave.length === 0) {
                showToaster("warning", "Please enter marks for at least one student");
                setIsLoading(false);
                return;
            }

            // Check if marks already exist
            const existingMarkIds = existingMarks.map(mark => mark.studentId);
            const newMarks = marksToSave.filter(mark => !existingMarkIds.includes(mark.studentId));
            const updateMarks = marksToSave.filter(mark => existingMarkIds.includes(mark.studentId));

            // Save new marks
            if (newMarks.length > 0) {
                await ExaminationService.saveBulkStudentExamMarksAsync(newMarks);
            }

            // Update existing marks
            if (updateMarks.length > 0) {
                const marksToUpdate = updateMarks.map(mark => {
                    const existingMark = existingMarks.find(em => em.studentId === mark.studentId);
                    return { ...mark, id: existingMark.id };
                });
                await ExaminationService.updateBulkStudentExamMarksAsync(marksToUpdate);
            }

            showToaster("success", "Marks saved successfully");
            fetchExistingMarks();
        } catch (error) {
            console.error('Error saving marks:', error);
            showToaster("error", "Failed to save marks");
        } finally {
            setIsLoading(false);
        }
    };

    const getExamName = (examId) => {
        if (selectedExamType === 'examination') {
            const exam = examinations.find(e => e.id === parseInt(examId));
            return exam ? exam.name : 'Unknown Exam';
        } else {
            const unitTest = unitTests.find(ut => ut.id === parseInt(examId));
            return unitTest ? unitTest.name : 'Unknown Unit Test';
        }
    };

    const getSubjectName = (subjectId) => {
        const subject = subjects.find(s => s.id === parseInt(subjectId));
        return subject ? subject.name : 'Unknown Subject';
    };

    const getClassName = (classId) => {
        const classItem = classes.find(c => c.id === parseInt(classId));
        return classItem ? classItem.name : 'Unknown Class';
    };

    return (
        <section>
            <div className="p-4 bg-white block sm:flex items-center justify-between border-b border-gray-200 lg:mt-1.5 dark:bg-gray-800 dark:border-gray-700">
                <div className="w-full mb-1">
                    <div className="mb-4">
                        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl dark:text-white">Student Marks Entry</h1>
                    </div>
                </div>
            </div>

            <div className="p-4">
                <div className="grid gap-4 mb-6 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <label htmlFor="classId" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Class</label>
                        <select
                            id="classId"
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                        >
                            <option value="">Select class</option>
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.id}>
                                    {cls.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="examType" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Exam Type</label>
                        <select
                            id="examType"
                            value={selectedExamType}
                            onChange={(e) => {
                                setSelectedExamType(e.target.value);
                                setSelectedExam('');
                            }}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                        >
                            <option value="examination">Examination</option>
                            {/*<option value="unittest">Unit Test</option>*/}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="examId" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Exam/Test</label>
                        <select
                            id="examId"
                            value={selectedExam}
                            onChange={(e) => setSelectedExam(e.target.value)}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                        >
                            <option value="">Select exam/test</option>
                            {selectedExamType === 'examination' 
                                ? examinations.map((exam) => (
                                    <option key={exam.id} value={exam.id}>
                                        {exam.name}
                                    </option>
                                  ))
                                : unitTests.map((unitTest) => (
                                    <option key={unitTest.id} value={unitTest.id}>
                                        {unitTest.name}
                                    </option>
                                  ))
                            }
                        </select>
                    </div>

                    <div>
                        <label htmlFor="subjectId" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Subject</label>
                        <select
                            id="subjectId"
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                        >
                            <option value="">Select subject</option>
                            {subjects.map((subject) => (
                                <option key={subject.id} value={subject.id}>
                                    {subject.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {selectedClass && selectedExam && selectedSubject && (
                    <div className="mb-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Marks for {getClassName(selectedClass)} - {getExamName(selectedExam)} - {getSubjectName(selectedSubject)}
                            </h3>
                            <button
                                onClick={saveMarks}
                                disabled={isLoading}
                                className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-700 rounded-lg hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Saving...' : 'Save Marks'}
                            </button>
                        </div>

                        <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Student Name</th>
                                        <th scope="col" className="px-6 py-3">Reg No</th>
                                        <th scope="col" className="px-6 py-3">Marks Obtained</th>
                                        <th scope="col" className="px-6 py-3">Max Marks</th>
                                        <th scope="col" className="px-6 py-3">Percentage</th>
                                        <th scope="col" className="px-6 py-3">Remarks</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {studentMarks.map((mark) => (
                                        <tr key={mark.studentId} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                            <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                                {mark.studentName}
                                            </td>
                                            <td className="px-6 py-4">{mark.regNo}</td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-20 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                    value={mark.marksObtained}
                                                    onChange={(e) => handleMarkChange(mark.studentId, 'marksObtained', e.target.value)}
                                                />
                                            </td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-20 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                    value={mark.maxMarks}
                                                    onChange={(e) => handleMarkChange(mark.studentId, 'maxMarks', e.target.value)}
                                                />
                                            </td>
                                            <td className="px-6 py-4">
                                                {mark.marksObtained && mark.maxMarks 
                                                    ? `${((mark.marksObtained / mark.maxMarks) * 100).toFixed(2)}%`
                                                    : '-'
                                                }
                                            </td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="text"
                                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                    value={mark.remarks}
                                                    onChange={(e) => handleMarkChange(mark.studentId, 'remarks', e.target.value)}
                                                    placeholder="Optional remarks"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
} 
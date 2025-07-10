-- View for Student Exam Marks with Details
CREATE VIEW StudentExamMarkView AS
SELECT 
    sem.id,
    sem.tenantId,
    sem.studentId,
    s.firstName,
    s.lastName,
    s.regNo,
    s.admissionNumber,
    sem.examId,
    sem.examType,
    CASE 
        WHEN sem.examType = 'examination' THEN e.name
        WHEN sem.examType = 'unittest' THEN ut.name
    END as examName,
    sem.subjectId,
    sub.name as subjectName,
    sem.marksObtained,
    sem.maxMarks,
    sem.percentage,
    sem.remarks,
    sem.createdBy,
    sem.createdOn,
    sem.updatedBy,
    sem.updatedOn
FROM StudentExamMark sem
INNER JOIN Student s ON s.id = sem.studentId AND s.tenantId = sem.tenantId
INNER JOIN Subject sub ON sub.id = sem.subjectId AND sub.tenantId = sem.tenantId
LEFT JOIN Examination e ON e.id = sem.examId AND sem.examType = 'examination'
LEFT JOIN UnitTest ut ON ut.id = sem.examId AND sem.examType = 'unittest'; 
import { withAuthMiddleware } from "@/lib/auth-middleware";
import { StudentRepository, UserRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const studentRepository = new StudentRepository(token);
        const userRepository = new UserRepository(token);

        // Get current date for filtering
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth() + 1;
        const currentYear = currentDate.getFullYear();

        // Get all students
        const allStudents = await studentRepository.getAllStudentAsync({});
        const totalStudents = allStudents.length;

        // Get students enrolled this month
        const newStudentsThisMonth = allStudents.filter(student => {
            const admissionDate = new Date(student.createdOn);
            return admissionDate.getMonth() + 1 === currentMonth && 
                   admissionDate.getFullYear() === currentYear;
        }).length;

        // Get all users (teachers/staff)
        const allUsers = await userRepository.getAllUsersAsync({});
        const teachers = allUsers.filter(user => 
            user.permissions && user.permissions.includes('teacher')
        );
        const totalTeachers = teachers.length;

        // Get teachers joined this month
        const newTeachersThisMonth = teachers.filter(teacher => {
            const joinDate = new Date(teacher.createdOn);
            return joinDate.getMonth() + 1 === currentMonth && 
                   joinDate.getFullYear() === currentYear;
        }).length;

        // Calculate attendance for today (simplified - you might want to implement actual attendance logic)
        const todayAttendance = Math.floor(totalStudents * 0.94); // 94% attendance
        const absentStudents = totalStudents - todayAttendance;

        const stats = {
            students: {
                total: totalStudents,
                present: todayAttendance,
                absent: absentStudents,
                newThisMonth: newStudentsThisMonth
            },
            teachers: {
                total: totalTeachers,
                present: Math.floor(totalTeachers * 0.92), // 92% attendance
                absent: Math.floor(totalTeachers * 0.08),
                newThisMonth: newTeachersThisMonth
            }
        };

        res.status(200).json(stats);
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export default withAuthMiddleware(handler); 
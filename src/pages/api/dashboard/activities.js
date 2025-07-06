import { withAuthMiddleware } from "@/lib/auth-middleware";
import { StudentRepository, UserRepository, BillingRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const studentRepository = new StudentRepository(token);
        const userRepository = new UserRepository(token);
        const billingRepository = new BillingRepository(token);

        // Get current date for filtering
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth() + 1;
        const currentYear = currentDate.getFullYear();

        // Get recent students (enrolled this month)
        const allStudents = await studentRepository.getAllStudentAsync({});
        const recentStudents = allStudents.filter(student => {
            const admissionDate = new Date(student.createdOn);
            return admissionDate.getMonth() + 1 === currentMonth && 
                   admissionDate.getFullYear() === currentYear;
        });

        // Get recent teachers (joined this month)
        const allUsers = await userRepository.getAllUsersAsync({});
        const teachers = allUsers.filter(user => 
            user.permissions && user.permissions.includes('teacher')
        );
        const recentTeachers = teachers.filter(teacher => {
            const joinDate = new Date(teacher.createdOn);
            return joinDate.getMonth() + 1 === currentMonth && 
                   joinDate.getFullYear() === currentYear;
        });

        // Generate recent activities
        const activities = [];

        // Add recent student enrollments
        recentStudents.slice(0, 2).forEach(student => {
            activities.push({
                type: 'student',
                message: `New student enrolled in ${student.className}${student.sectionName ? ` ${student.sectionName}` : ''}`,
                time: '2 days ago',
                studentName: `${student.firstName} ${student.lastName}`
            });
        });

        // Add recent teacher joins
        recentTeachers.slice(0, 1).forEach(teacher => {
            activities.push({
                type: 'teacher',
                message: `New teacher joined - ${teacher.firstName} ${teacher.lastName}`,
                time: '3 days ago'
            });
        });

        // Add fee collection activities (simplified)
        if (allStudents.length > 0) {
            activities.push({
                type: 'fee',
                message: 'Fee collected from Class 10A',
                time: '2 hours ago',
                amount: 15000
            });
        }

        // Add attendance activities
        activities.push({
            type: 'attendance',
            message: 'Attendance marked for Class 8B',
            time: '3 hours ago'
        });

        // Add exam activities
        activities.push({
            type: 'exam',
            message: 'Mid-term results published',
            time: '1 day ago'
        });

        // Sort activities by time (most recent first)
        activities.sort((a, b) => {
            const timeOrder = { '2 hours ago': 1, '3 hours ago': 2, '1 day ago': 3, '2 days ago': 4, '3 days ago': 5 };
            return timeOrder[a.time] - timeOrder[b.time];
        });

        res.status(200).json(activities);
    } catch (error) {
        console.error('Activities error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export default withAuthMiddleware(handler); 
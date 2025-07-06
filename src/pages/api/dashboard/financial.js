import { withAuthMiddleware } from "@/lib/auth-middleware";
import { BillingRepository, StudentRepository } from "../../../../server/repository";

const handler = async (req, res, token) => {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const billingRepository = new BillingRepository(token);
        const studentRepository = new StudentRepository(token);

        // Get current date for filtering
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth() + 1;
        const currentYear = currentDate.getFullYear();

        // Get all students for fee calculations
        const allStudents = await studentRepository.getAllStudentAsync({});
        
        // Calculate financial metrics (simplified calculations)
        const averageMonthlyFee = 5000; // Average fee per student per month
        const totalStudents = allStudents.length;
        
        // Monthly revenue calculation
        const monthlyRevenue = totalStudents * averageMonthlyFee;
        
        // Monthly expenses (simplified - 70% of revenue)
        const monthlyExpenses = Math.floor(monthlyRevenue * 0.7);
        
        // Pending fees (students with due amounts)
        const studentsWithDues = allStudents.filter(student => student.dueAmount > 0);
        const pendingFees = studentsWithDues.reduce((total, student) => total + student.dueAmount, 0);
        
        // Collected this month (simplified - 85% of monthly revenue)
        const collectedThisMonth = Math.floor(monthlyRevenue * 0.85);

        const financialStats = {
            monthlyRevenue: monthlyRevenue,
            monthlyExpenses: monthlyExpenses,
            pendingFees: pendingFees,
            collectedThisMonth: collectedThisMonth
        };

        res.status(200).json(financialStats);
    } catch (error) {
        console.error('Financial stats error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export default withAuthMiddleware(handler); 
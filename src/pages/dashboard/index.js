import { useState, useEffect } from 'react';
import { DashboardService } from '@/services';
import { useLoader } from '@/shared/contexts';

export default function DashboardComponent() {
    const { showLoader, hideLoader } = useLoader();
    const [isLoading, setIsLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState({
        students: {
            total: 0,
            present: 0,
            absent: 0,
            newThisMonth: 0
        },
        teachers: {
            total: 0,
            present: 0,
            absent: 0,
            newThisMonth: 0
        },
        finances: {
            monthlyRevenue: 0,
            monthlyExpenses: 0,
            pendingFees: 0,
            collectedThisMonth: 0
        },
        academics: {
            averageAttendance: 0,
            averagePerformance: 0,
            totalClasses: 0,
            activeCourses: 0
        },
        recentActivities: []
    });

    const fetchDashboardData = async () => {
        try {
            showLoader();
            setIsLoading(true);

            // Fetch all dashboard data in parallel
            const [stats, financial, academic, activities] = await Promise.all([
                DashboardService.getDashboardStatsAsync(),
                DashboardService.getFinancialStatsAsync(),
                DashboardService.getAcademicStatsAsync(),
                DashboardService.getRecentActivitiesAsync()
            ]);

            setDashboardData({
                students: stats.students,
                teachers: stats.teachers,
                finances: financial,
                academics: academic,
                recentActivities: activities
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            // Keep default values if API fails
        } finally {
            hideLoader();
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatPercentage = (value) => {
        return `${value}%`;
    };

    const getActivityIcon = (type) => {
        const icons = {
            fee: "💰",
            attendance: "📊",
            student: "👨‍🎓",
            exam: "📝",
            teacher: "👩‍🏫"
        };
        return icons[type] || "📌";
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 p-4">
                <div className="max-w-7xl mx-auto">
                    <div className="mb-8">
                        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-2/3"></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {Array.from(Array(4).keys()).map(key => (
                            <div key={key} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50 animate-pulse">
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 p-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        School Dashboard
                    </h1>
                    <p className="text-gray-600 dark:text-gray-300">
                        Welcome back! Here's an overview of your school's performance.
                    </p>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Students Card */}
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Students</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{dashboardData.students.total}</p>
                                <p className="text-sm text-green-600 dark:text-green-400">
                                    +{dashboardData.students.newThisMonth} this month
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                                <span className="text-2xl">👨‍🎓</span>
                            </div>
                        </div>
                    </div>

                    {/* Teachers Card */}
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Teachers</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{dashboardData.teachers.total}</p>
                                <p className="text-sm text-green-600 dark:text-green-400">
                                    +{dashboardData.teachers.newThisMonth} this month
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                                <span className="text-2xl">👩‍🏫</span>
                            </div>
                        </div>
                    </div>

                    {/* Revenue Card */}
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Monthly Revenue</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(dashboardData.finances.monthlyRevenue)}
                                </p>
                                <p className="text-sm text-green-600 dark:text-green-400">
                                    +12% from last month
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                                <span className="text-2xl">💰</span>
                            </div>
                        </div>
                    </div>

                    {/* Attendance Card */}
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Average Attendance</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                                    {formatPercentage(dashboardData.academics.averageAttendance)}
                                </p>
                                <p className="text-sm text-blue-600 dark:text-blue-400">
                                    {dashboardData.students.present} present today
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                                <span className="text-2xl">📊</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Detailed Metrics */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    {/* Attendance Overview */}
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Today's Attendance</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Students Present</span>
                                <span className="font-semibold text-green-600 dark:text-green-400">
                                    {dashboardData.students.present}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Students Absent</span>
                                <span className="font-semibold text-red-600 dark:text-red-400">
                                    {dashboardData.students.absent}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Teachers Present</span>
                                <span className="font-semibold text-green-600 dark:text-green-400">
                                    {dashboardData.teachers.present}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Teachers Absent</span>
                                <span className="font-semibold text-red-600 dark:text-red-400">
                                    {dashboardData.teachers.absent}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Financial Overview */}
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Financial Summary</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Monthly Revenue</span>
                                <span className="font-semibold text-green-600 dark:text-green-400">
                                    {formatCurrency(dashboardData.finances.monthlyRevenue)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Monthly Expenses</span>
                                <span className="font-semibold text-red-600 dark:text-red-400">
                                    {formatCurrency(dashboardData.finances.monthlyExpenses)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Pending Fees</span>
                                <span className="font-semibold text-orange-600 dark:text-orange-400">
                                    {formatCurrency(dashboardData.finances.pendingFees)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Collected This Month</span>
                                <span className="font-semibold text-blue-600 dark:text-blue-400">
                                    {formatCurrency(dashboardData.finances.collectedThisMonth)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Academic Performance */}
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Academic Overview</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Average Performance</span>
                                <span className="font-semibold text-blue-600 dark:text-blue-400">
                                    {formatPercentage(dashboardData.academics.averagePerformance)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Total Classes</span>
                                <span className="font-semibold text-purple-600 dark:text-purple-400">
                                    {dashboardData.academics.totalClasses}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Active Courses</span>
                                <span className="font-semibold text-green-600 dark:text-green-400">
                                    {dashboardData.academics.activeCourses}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Attendance Rate</span>
                                <span className="font-semibold text-orange-600 dark:text-orange-400">
                                    {formatPercentage(dashboardData.academics.averageAttendance)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Activities */}
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activities</h3>
                    <div className="space-y-3">
                        {dashboardData.recentActivities.length > 0 ? (
                            dashboardData.recentActivities.map((activity, index) => (
                                <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                                    <div className="text-2xl">{getActivityIcon(activity.type)}</div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {activity.message}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {activity.time}
                                        </p>
                                    </div>
                                    {activity.amount && (
                                        <div className="text-sm font-semibold text-green-600 dark:text-green-400">
                                            {formatCurrency(activity.amount)}
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                No recent activities
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1">
                        <div className="text-2xl mb-2">📊</div>
                        <div className="font-semibold">Mark Attendance</div>
                    </button>
                    <button className="p-4 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1">
                        <div className="text-2xl mb-2">💰</div>
                        <div className="font-semibold">Collect Fees</div>
                    </button>
                    <button className="p-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1">
                        <div className="text-2xl mb-2">📝</div>
                        <div className="font-semibold">Add Results</div>
                    </button>
                    <button className="p-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1">
                        <div className="text-2xl mb-2">👨‍🎓</div>
                        <div className="font-semibold">Add Student</div>
                    </button>
                </div>
            </div>
        </div>
    );
}
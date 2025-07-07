import Link from "next/link";

export default function HRMSComponent({ children }) {
    return (
        <section className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 py-8 antialiased md:py-12">
            <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                        HR Management System
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                        Manage your human resources efficiently with our comprehensive HRMS platform
                    </p>
                </div>

                {/* Cards Grid */}
                <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    <Link href="/hrms/users" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M16 19h4a1 1 0 0 0 1-1v-1a3 3 0 0 0-3-3h-2m-2.236-4a3 3 0 1 0 0-4M3 18v-1a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm8-10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">Users</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Manage employee profiles</p>
                        </div>
                    </Link>

                    <Link href="/hrms/attendance" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-300">Attendance</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Mark daily attendance</p>
                        </div>
                    </Link>

                    <Link href="/hrms/leave-management" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors duration-300">Leave Management</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Manage leave applications</p>
                        </div>
                    </Link>

                    <Link href="/hrms/attendance-config" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065Z" />
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors duration-300">Attendance Config</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Configure settings</p>
                        </div>
                    </Link>

                    <Link href="/hrms/designation" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.78552 9.5 12.7855 14l9-4.5-9-4.5-8.99998 4.5Zm0 0V17m3-6v6.2222c0 .3483 2 1.7778 5.99998 1.7778 4 0 6-1.3738 6-1.7778V11" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-300">Designation</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Job titles & roles</p>
                        </div>
                    </Link>

                    <Link href="/hrms/location" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m4 12 8-8 8 8M6 10.5V19a1 1 0 0 0 1 1h3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h3a1 1 0 0 0 1-1v-8.5" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300">Location</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Office locations</p>
                        </div>
                    </Link>

                    <Link href="/hrms/department" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <g transform="rotate(90 12 12)">
                                            <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M7.926 10.898 15 7.727m-7.074 5.39L15 16.29M8 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm12 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm0-11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" />
                                        </g>
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">Department</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Organizational units</p>
                        </div>
                    </Link>

                    <Link href="/hrms/payroll" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 17.345a4.76 4.76 0 0 0 2.558 1.618c2.274.589 4.512-.446 4.999-2.31.487-1.866-1.273-3.9-3.546-4.49-2.273-.59-4.034-2.623-3.547-4.488.486-1.865 2.724-2.899 4.998-2.31.982.236 1.87.793 2.538 1.592m-3.879 12.171V21m0-18v2.2" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors duration-300">Payroll</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Salary & compensation</p>
                        </div>
                    </Link>
                </div>

                {/* Footer Section */}
                <div className="mt-16 text-center">
                    <div className="inline-flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                        <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse"></div>
                        <span>HRMS Dashboard</span>
                        <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse"></div>
                    </div>
                </div>
            </div>
        </section>
    );
}

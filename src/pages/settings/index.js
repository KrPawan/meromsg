import Link from "next/link";

export default function SettingsComponent({ children }) {
    return (
        <section className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 py-8 antialiased md:py-12">
            <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent mb-4">
                        System Settings
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                        Configure and customize your system settings to match your organization's requirements
                    </p>
                </div>

                {/* Cards Grid */}
                <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    <Link href="/settings/org-details" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 20v-9l-4 1.125V20h4Zm0 0h8m-8 0V6.66667M16 20v-9l4 1.125V20h-4Zm0 0V6.66667M18 8l-6-4-6 4m5 1h2m-2 3h2" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-300">Details</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Organization info</p>
                        </div>
                    </Link>

                    <Link href="/settings/academic-details" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.78552 9.5 12.7855 14l9-4.5-9-4.5-8.99998 4.5Zm0 0V17m3-6v6.2222c0 .3483 2 1.7778 5.99998 1.7778 4 0 6-1.3738 6-1.7778V11" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors duration-300">Academic</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Academic settings</p>
                        </div>
                    </Link>

                    <Link href="/settings/classes" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.5713 5h7v9h-7m-6.00001-4-3 4.5m3-4.5v5m0-5h3.00001m0 0h5m-5 0v5m-3.00001 0h3.00001m-3.00001 0v5m3.00001-5v5m6-6 2.5 6m-3-6-2.5 6m-3-14.5c0 .82843-.67158 1.5-1.50001 1.5-.82843 0-1.5-.67157-1.5-1.5s.67157-1.5 1.5-1.5 1.50001.67157 1.50001 1.5Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300">Classes</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Class management</p>
                        </div>
                    </Link>

                    <Link href="/settings/user-roles" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="square" strokeLinejoin="round" strokeWidth="2" d="M10 19H5a1 1 0 0 1-1-1v-1a3 3 0 0 1 3-3h2m10 1a3 3 0 0 1-3 3m3-3a3 3 0 0 0-3-3m3 3h1m-4 3a3 3 0 0 1-3-3m3 3v1m-3-4a3 3 0 0 1 3-3m-3 3h-1m4-3v-1m-2.121 1.879-.707-.707m5.656 5.656-.707-.707m-4.242 0-.707.707m5.656-5.656-.707.707M12 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">User roles</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Role permissions</p>
                        </div>
                    </Link>

                    <Link href="/settings/fee-component" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 8h6m-6 4h6m-6 4h6M6 3v18l2-2 2 2 2-2 2 2 2-2 2 2V3l-2 2-2-2-2 2-2-2-2 2-2-2Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">Fees components</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Fee configuration</p>
                        </div>
                    </Link>

                    <Link href="/settings/fee-structure" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M8 7V6a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1M3 18v-7a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm8-3.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-300">Fee structure</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Fee organization</p>
                        </div>
                    </Link>

                    <Link href="/settings/billing-configuration" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 6c0 1.657-3.134 3-7 3S5 7.657 5 6m14 0c0-1.657-3.134-3-7-3S5 4.343 5 6m14 0v6M5 6v6m0 0c0 1.657 3.134 3 7 3s7-1.343 7-3M5 12v6c0 1.657 3.134 3 7 3s7-1.343 7-3v-6" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors duration-300">Billing config</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Billing settings</p>
                        </div>
                    </Link>

                    <Link href="/settings/idcard" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-yellow-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors duration-300">ID Card</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Card layout design</p>
                        </div>
                    </Link>

                    {/* Payment Receipt Config Card */}
                    <Link href="/settings/payment-receipt" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a5 5 0 00-10 0v2a2 2 0 00-2 2v7a2 2 0 002 2h12a2 2 0 002-2v-7a2 2 0 00-2-2zm-5 4v4m0 0h.01M12 13a1 1 0 100 2 1 1 0 000-2z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors duration-300">Payment Receipt</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Receipt header & footer</p>
                        </div>
                    </Link>

                    <Link href="/settings/examination" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors duration-300">Examinations</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Exam setup & grading</p>
                        </div>
                    </Link>

                    <Link href="/settings/student-shifts" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors duration-300">Student Shifts</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Shift configuration</p>
                        </div>
                    </Link>


                    <Link href="/settings/calendar-config" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-teal-500 to-green-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors duration-300">Calendar</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Date format settings</p>
                        </div>
                    </Link>
                </div>

                {/* Footer Section */}
                <div className="mt-16 text-center">
                    <div className="inline-flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                        <div className="w-2 h-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-pulse"></div>
                        <span>Settings Dashboard</span>
                        <div className="w-2 h-2 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full animate-pulse"></div>
                    </div>
                </div>
            </div>
        </section>
    );
}

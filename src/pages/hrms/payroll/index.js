import Link from "next/link";

export default function PayrollComponent({ children }) {
    return (
        <section className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 py-8 antialiased md:py-12">
            <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent mb-4">
                        Payroll Management
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                        Manage employee salaries, components, and payroll structures efficiently
                    </p>
                </div>

                {/* Cards Grid */}
                <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    <Link href="/hrms/payroll/salary-components" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.6 16.733c.234.269.548.456.895.534a1.4 1.4 0 0 0 1.75-.762c.172-.615-.446-1.287-1.242-1.481-.796-.194-1.41-.861-1.241-1.481a1.4 1.4 0 0 1 1.75-.762c.343.077.654.26.888.524m-1.358 4.017v.617m0-5.939v.725M4 15v4m3-6v6M6 8.5 10.5 5 14 7.5 18 4m0 0h-3.5M18 4v3m2 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors duration-300">Salary components</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Define salary elements</p>
                        </div>
                    </Link>

                    <Link href="/hrms/payroll/salary-structures" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M16 19h4a1 1 0 0 0 1-1v-1a3 3 0 0 0-3-3h-2m-2.236-4a3 3 0 1 0 0-4M3 18v-1a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm8-10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">Salary structures</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Configure salary packages</p>
                        </div>
                    </Link>

                    <Link href="/hrms/payroll/salary-sheet" className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm px-6 py-8 hover:bg-white hover:shadow-2xl hover:scale-105 transition-all duration-300 dark:border-gray-700 dark:bg-gray-800/80 dark:hover:bg-gray-800 shadow-lg h-40">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="relative z-10 flex flex-col items-center justify-center h-full">
                            <div className="flex items-center justify-center mb-4">
                                <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                                    <svg className="w-8 h-8 text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2Z" />
                                    </svg>
                                </div>
                            </div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">Salary Sheets</span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Generate payroll reports</p>
                        </div>
                    </Link>
                </div>

                {/* Footer Section */}
                <div className="mt-16 text-center">
                    <div className="inline-flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                        <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full animate-pulse"></div>
                        <span>Payroll Dashboard</span>
                        <div className="w-2 h-2 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full animate-pulse"></div>
                    </div>
                </div>
            </div>
        </section>
    );
}

import Link from "next/link";

export default function HRMSComponent({ children }) {
    return (
        <section className="bg-gray-50 p-4 py-8 antialiased dark:bg-gray-900 md:py-8">
            <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    <Link href="/hrms/users" className="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 shadow-lg h-32">
                        <div>
                            <div className="flex items-center justify-center">
                                <svg className="w-11 h-11 text-gray-500 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M16 19h4a1 1 0 0 0 1-1v-1a3 3 0 0 0-3-3h-2m-2.236-4a3 3 0 1 0 0-4M3 18v-1a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm8-10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">Users</span>
                        </div>
                    </Link>
                    <Link href="/hrms/designation" className="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 shadow-lg h-32">
                        <div>
                            <div className="flex items-center justify-center">
                                <svg className="w-11 h-11 text-gray-500 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.78552 9.5 12.7855 14l9-4.5-9-4.5-8.99998 4.5Zm0 0V17m3-6v6.2222c0 .3483 2 1.7778 5.99998 1.7778 4 0 6-1.3738 6-1.7778V11" />
                                </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">Designation</span>
                        </div>
                    </Link>
                    <Link href="/hrms/location" className="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 shadow-lg h-32">
                        <div>
                            <div className="flex items-center justify-center">
                                <svg className="w-11 h-11 text-gray-500 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m4 12 8-8 8 8M6 10.5V19a1 1 0 0 0 1 1h3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h3a1 1 0 0 0 1-1v-8.5" />
                                </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">Location</span>
                        </div>
                    </Link>
                    <Link href="/hrms/department" className="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 shadow-lg h-32">
                        <div>
                            <div className="flex items-center justify-center">
                                <svg className="w-11 h-11 text-gray-500 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <g transform="rotate(90 12 12)">
                                        <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M7.926 10.898 15 7.727m-7.074 5.39L15 16.29M8 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm12 5.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm0-11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" />
                                    </g>
                                </svg>

                            </div>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">Department</span>
                        </div>
                    </Link>
                    <Link href="/hrms/payroll" className="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 shadow-lg h-32">
                        <div>
                            <div className="flex items-center justify-center">
                                <svg className="w-11 h-11 text-gray-500 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 17.345a4.76 4.76 0 0 0 2.558 1.618c2.274.589 4.512-.446 4.999-2.31.487-1.866-1.273-3.9-3.546-4.49-2.273-.59-4.034-2.623-3.547-4.488.486-1.865 2.724-2.899 4.998-2.31.982.236 1.87.793 2.538 1.592m-3.879 12.171V21m0-18v2.2" />
                                </svg>
                            </div>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">Payroll</span>
                        </div>
                    </Link>
                    {/*<Link href="/settings/fee-component" className="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 shadow-lg h-32">*/}
                    {/*    <div>*/}
                    {/*        <div className="flex items-center justify-center">*/}
                    {/*            <svg className="w-11 h-11 text-gray-500 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">*/}
                    {/*                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 8h6m-6 4h6m-6 4h6M6 3v18l2-2 2 2 2-2 2 2 2-2 2 2V3l-2 2-2-2-2 2-2-2-2 2-2-2Z" />*/}
                    {/*            </svg>*/}
                    {/*        </div>*/}
                    {/*        <span className="text-sm font-medium text-gray-900 dark:text-white">Fees components</span>*/}
                    {/*    </div>*/}
                    {/*</Link>*/}
                    {/*<Link href="/settings/fee-structure" className="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 shadow-lg h-32">*/}
                    {/*    <div>*/}
                    {/*        <div className="flex items-center justify-center">*/}
                    {/*            <svg className="w-11 h-11 text-gray-500 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">*/}
                    {/*                <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M8 7V6a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1M3 18v-7a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm8-3.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" />*/}
                    {/*            </svg>*/}
                    {/*        </div>*/}
                    {/*        <span className="text-sm font-medium text-gray-900 dark:text-white">Fee structure</span>*/}
                    {/*    </div>*/}
                    {/*</Link>*/}
                    {/*<Link href="/settings/billing-configuration" className="flex items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 shadow-lg h-32">*/}
                    {/*    <div>*/}
                    {/*        <div className="flex items-center justify-center">*/}
                    {/*            <svg className="w-11 h-11 text-gray-500 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">*/}
                    {/*                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 6c0 1.657-3.134 3-7 3S5 7.657 5 6m14 0c0-1.657-3.134-3-7-3S5 4.343 5 6m14 0v6M5 6v6m0 0c0 1.657 3.134 3 7 3s7-1.343 7-3M5 12v6c0 1.657 3.134 3 7 3s7-1.343 7-3v-6" />*/}
                    {/*            </svg>*/}
                    {/*        </div>*/}
                    {/*        <span className="text-sm font-medium text-gray-900 dark:text-white">Billing config</span>*/}
                    {/*    </div>*/}
                    {/*</Link>*/}
                </div>
            </div>
        </section>
    );
}

export default function DashboardComponent() {
    return (
        <div className="p-4 dark:bg-gray-900">
            <section className="bg-white dark:bg-gray-900">
                <div className="max-w-screen-xl px-4 py-8 mx-auto text-center lg:py-16 lg:px-6">
                    <dl className="grid max-w-screen-md gap-8 mx-auto text-gray-900 sm:grid-cols-3 dark:text-white">
                        <div className="flex flex-col items-center justify-center">
                            <div>
                                <span className="mb-2 text-2xl md:text-3xl font-bold">481</span>
                                <span className="mb-2 text-2xl md:text-3xl font-bold">/</span>
                                <span className="mb-2 text-xl md:text-2xl font-bold">500</span>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400">Students present</p>
                        </div>
                        <div className="flex flex-col items-center justify-center">
                            <div>
                                <span className="mb-2 text-2xl md:text-3xl font-bold">18</span>
                                <span className="mb-2 text-2xl md:text-3xl font-bold">/</span>
                                <span className="mb-2 text-xl md:text-2xl font-bold">20</span>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400">Faculties present</p>
                        </div>
                        <div className="flex flex-col items-center justify-center">
                            <div>
                                <span className="mb-2 text-xl md:text-2xl font-bold">Rs.</span>
                                <span className="mb-2 text-2xl md:text-3xl font-bold">500</span>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400">Today's expenses</p>
                        </div>
                    </dl>
                </div>
            </section>
            <div
                className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-96 mb-4"
            ></div>
            <div className="grid grid-cols-2 gap-4 mb-4">
                <div
                    className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-48 md:h-72"
                ></div>
                <div
                    className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-48 md:h-72"
                ></div>
                <div
                    className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-48 md:h-72"
                ></div>
                <div
                    className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-48 md:h-72"
                ></div>
            </div>
            <div
                className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-96 mb-4"
            ></div>
            <div className="grid grid-cols-2 gap-4">
                <div
                    className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-48 md:h-72"
                ></div>
                <div
                    className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-48 md:h-72"
                ></div>
                <div
                    className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-48 md:h-72"
                ></div>
                <div
                    className="border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600 h-48 md:h-72"
                ></div>
            </div>
        </div>
    );
}
export default function NoResultFoundComponent() {
    return (
        <div className="text-center flex flex-col items-center justify-center h-48">
            <svg className="w-12 h-12 mb-2 text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <p className="mb-4 text-2xl font-semibold text-gray-500 dark:text-gray-400">No Result Found</p>
        </div>
    )
}
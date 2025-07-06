import { AttendanceService, ClassService, StudentService } from "@/services";
import { NoResultFoundComponent } from "@/shared/components";
import { useLoader, useToaster } from "@/shared/contexts";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function AttendanceComponent() {
    const [allClasses, setAllClasses] = useState(null);
    const [filteredClasses, setFilteredClasses] = useState(null);
    const [isDataLoading, setIsDataLoading] = useState(false);

    const fetchAllClasses = async () => {
        setIsDataLoading(true);
        ClassService.getAllClasses().then(data => {
            setIsDataLoading(false);
            const allSections = data.map(cls => {
                if (cls.sections.length > 0) {
                    return cls.sections.map(sec => {
                        return {
                            classId: cls.id,
                            className: cls.name,
                            identifier: cls.identifier,
                            sectionName: sec.name,
                            sectionId: sec.id,
                        }
                    })
                } else {
                    return [{
                        classId: cls.id,
                        className: cls.name,
                        identifier: cls.identifier,
                        sectionName: "",
                        sectionId: "",
                    }]
                }
            })

            setAllClasses(allSections.flat());
            setFilteredClasses(allSections.flat());
        }).catch(error => { console.log(error) });
    }

    useEffect(() => {
        fetchAllClasses();
    }, []);

    const filterAllClasses = (searchKey) => {
        if (searchKey) {
            searchKey = searchKey.toLowerCase();
            setFilteredClasses(allClasses.filter(cls => cls.className.toLowerCase().includes(searchKey) || cls.sectionName.toLowerCase().includes(searchKey)));
        } else {
            setFilteredClasses(allClasses);
        }
    }

    return (
        <>
            <section className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="relative overflow-hidden">
                        {/* Header Section */}
                        <div className="mb-8">
                            <div className="text-center mb-6">
                                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                                    Attendance Management
                                </h1>
                                <p className="text-lg text-gray-600 dark:text-gray-300">
                                    Select a class to manage student attendance
                                </p>
                            </div>
                            
                            {/* Search Bar */}
                            <div className="max-w-md mx-auto">
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                                        <svg className="w-5 h-5 text-gray-400 dark:text-gray-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <input 
                                        type="text" 
                                        placeholder="Search classes..." 
                                        onChange={(e) => filterAllClasses(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Classes Grid */}
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {!isDataLoading && filteredClasses && filteredClasses.length > 0 && filteredClasses.map((cls, index) => <ClassCardItem key={index} cls={cls} />)}
                            {isDataLoading && Array.from(Array(8).keys()).map(key => <ClassCardItemShimmer key={key} />)}
                        </div>
                        
                        {!isDataLoading && filteredClasses && filteredClasses.length == 0 && <NoResultFoundComponent />}
                    </div>
                </div>
            </section>
        </>
    )
}

function ClassCardItem({ cls }) {
    return (
        <div className="group relative overflow-hidden rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            {/* Card content */}
            <div className="relative p-6">
                <div className="flex items-center justify-center mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                </div>
                
                <Link href={`/attendance/${cls.classId}` + (cls.sectionId ? `?sectionId=${cls.sectionId}` : '')} className="block">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                        {cls.className}
                    </h3>
                    {cls.sectionName && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                            Section {cls.sectionName}
                        </p>
                    )}
                    
                    <div className="mt-4 flex justify-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Manage Attendance
                        </span>
                    </div>
                </Link>
            </div>
        </div>
    );
}

function ClassCardItemShimmer() {
    return (
        <div className="rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-lg animate-pulse">
            <div className="p-6">
                <div className="flex items-center justify-center mb-4">
                    <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                </div>
                <div className="space-y-3">
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-3/4 mx-auto"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-1/2 mx-auto"></div>
                    <div className="flex justify-center mt-4">
                        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-24"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
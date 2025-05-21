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
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="dark:bg-gray-900 relative overflow-hidden">
                        <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 pt-5 pb-6">
                            <div className="w-full md:w-1/2">
                                <form className="flex items-center">
                                    <label htmlFor="simple-search" className="sr-only">Search</label>
                                    <div className="relative w-full">
                                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                            <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <input type="text" id="simple-search" placeholder="Search" onChange={(e) => filterAllClasses(e.target.value)}
                                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                        />
                                    </div>
                                </form>
                            </div>
                        </div>
                        <div className="mb-4 grid gap-4 sm:grid-cols-2 md:mb-8 lg:grid-cols-3 xl:grid-cols-4">
                            {!isDataLoading && filteredClasses && filteredClasses.length > 0 && filteredClasses.map((cls, index) => <ClassCardItem key={index} cls={cls} />)}
                            {isDataLoading && Array.from(Array(4).keys()).map(key => <ClassCardItemShimmer key={key} />)}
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
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-800">
            <Link href={`/attendance/${cls.classId}` + (cls.sectionId ? `?sectionId=${cls.sectionId}` : '')} className="text-lg font-semibold text-gray-900 dark:text-white text-center">
                <p>{cls.className} {cls.sectionName && <>({cls.sectionName})</>}</p>
            </Link>
        </div>
    );
}

function ClassCardItemShimmer() {
    return (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-lg dark:border-gray-700 dark:bg-gray-800 animate-pulse">
            <div>
                {/* <a className="text-lg font-semibold leading-tight text-gray-900 dark:text-white">Class name</a> */}
                <p className="h-4 bg-gray-200 rounded-full dark:bg-gray-700 w-32"></p>
                <ul className="mt-2">
                    <li className="flex items-center gap-2 my-4">
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-11"></p>
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-8"></p>
                        {/* <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total sections</p>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">2</p> */}
                    </li>
                    <li className="flex items-center gap-2 my-4">
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-11"></p>
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-8"></p>
                        {/* <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Created by</p>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Admin</p> */}
                    </li>
                    <li className="flex items-center gap-2 my-4">
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-11"></p>
                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-8"></p>
                        {/* <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Create on</p>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">25 Aug 2025</p> */}
                    </li>
                </ul>
            </div>
        </div>
    );
}
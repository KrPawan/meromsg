import { GuardianService } from "@/services";
import { NoResultFoundComponent } from "@/shared/components";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function MyChildrenComponent() {

    const [myChildren, setMyChildren] = useState(null);
    const [isDataLoading, setIsDataLoading] = useState(false);

    useEffect(() => {
        getMyChildren();
    }, []);

    const getMyChildren = () => {
        setIsDataLoading(true);
        GuardianService.getMyChildrenAsync().then(data => {
            setMyChildren(data);
            setIsDataLoading(false);
        }).catch(error => { })
    }

    return (
        <>
            <section className="bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 min-h-screen py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="relative overflow-visible">
                        <div className="mx-auto max-w-7xl text-center">
                            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-8 tracking-tight">My Children</h2>
                            <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                                {!isDataLoading && myChildren && myChildren.length > 0 && myChildren.map(child => <MyChildProfile key={child.id} childDetails={child} />)}
                                {isDataLoading && Array.from(Array(8).keys()).map(id => <MyChildProfileShimmer key={id} />)}
                            </div>
                            {!isDataLoading && myChildren && myChildren.length == 0 && <div className="mt-12"><NoResultFoundComponent /></div>}
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

function MyChildProfile({ childDetails }) {
    return (
        <div className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl rounded-2xl p-6 flex flex-col items-center transition-transform transform hover:-translate-y-2 hover:shadow-2xl duration-200">
            <div className="relative mb-4">
                <svg className="mx-auto w-24 h-24 text-gray-300 dark:text-gray-600 group-hover:text-primary-500 transition-colors duration-200" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                </svg>
                <span className="absolute bottom-0 right-0 block w-4 h-4 bg-green-400 border-2 border-white dark:border-gray-800 rounded-full"></span>
            </div>
            <h3 className="mb-1 text-xl font-semibold tracking-tight text-gray-900 dark:text-white cursor-pointer group-hover:text-primary-600 transition-colors duration-200">
                <Link href={`/my-children/${childDetails.id}`}>{childDetails.firstName} {childDetails.lastName}</Link>
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{childDetails.className}</p>
        </div>
    )
}

function MyChildProfileShimmer() {
    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl rounded-2xl p-6 flex flex-col items-center animate-pulse">
            <div className="mb-4">
                <svg className="mx-auto w-24 h-24 text-gray-200 dark:text-gray-700" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                </svg>
            </div>
            <div className="mb-2 h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
            <div className="h-3 bg-gray-100 dark:bg-gray-600 rounded w-20"></div>
        </div>
    )
}
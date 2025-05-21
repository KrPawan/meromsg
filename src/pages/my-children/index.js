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
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="relative overflow-hidden">
                        <div className="mx-auto max-w-screen-xl text-center">
                            <div className="grid gap-4 lg:gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                                {!isDataLoading && myChildren && myChildren.length > 0 && myChildren.map(child => <MyChildProfile key={child.id} childDetails={child} />)}
                                {isDataLoading && Array.from(Array(8).keys()).map(id => <MyChildProfileShimmer key={id} />)}
                            </div>
                            {!isDataLoading && myChildren && myChildren.length == 0 && <NoResultFoundComponent />}
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

function MyChildProfile({ childDetails }) {
    return (
        <div className="bg-white text-center text-gray-500 dark:text-gray-400 dark:bg-gray-800 bg-gray-400 p-4 shadow-lg rounded-lg">
            <svg className="mx-auto mb-4 w-32 h-32 text-gray-400 dark:text-white" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
            </svg>
            <h3 className="mb-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white cursor-pointer">
                <Link href={`/my-children/${childDetails.id}`}>{childDetails.firstName} {childDetails.lastName}</Link>
            </h3>
            <p>{childDetails.className}</p>
        </div>
    )
}

function MyChildProfileShimmer() {
    return (
        <div className="bg-white text-center text-gray-500 dark:text-gray-400 dark:bg-gray-800 bg-gray-400 p-4 shadow-lg rounded-lg animate-pulse">
            <svg className="mx-auto mb-4 w-32 h-32 text-gray-400 dark:text-white" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
            </svg>
            <h3 className="mb-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-44"></div>
            </h3>
            <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-44"></div>
        </div>
    )
}
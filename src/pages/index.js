import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { UserType } from "@/shared/models";

export default function Home() {

    const { status, data } = useSession();
    const router = useRouter();

    const guardianAccessableUrls = ['/my-children'];

    if (status == 'authenticated') {
        if (data.user.userType == UserType.GUARDIAN) {
            if (!guardianAccessableUrls.includes(router.pathname)) {
                router.push("/my-children");
            }
        } else {
            router.push('/dashboard');
        }
    } else if (status == 'unauthenticated') {
        router.push('/sign-in');
    } else {
        return <div className="flex items-center justify-center min-h-screen text-lg text-gray-500 dark:text-gray-300">Loading...</div>;
    }

    return <></>;
}

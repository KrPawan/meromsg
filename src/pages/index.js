import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

export default function Home() {

    const { status } = useSession();
    const router = useRouter();

    if (status == 'authenticated') {
        router.push('/dashboard');
    } else if (status == 'unauthenticated') {
        router.push('/sign-in');
    } else {
        return <>Loading...</>
    }

    return <></>;
}

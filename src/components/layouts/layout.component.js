
import { HeaderComponent, SidebarComponent } from "../layouts";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

export default function LayoutComponent({ children }) {
    const { data, status } = useSession();
    const router = useRouter();

    if (status === "loading") return <>Loading...</>;

    if (!data){
        router.push("/sign-in");
        return null;
    }

    return (
        <div className="antialiased bg-gray-50 dark:bg-gray-900 h-screen">
            <HeaderComponent userName={data?.user.name} email={data?.user.email} />
            <SidebarComponent />
            <main className="p-4 md:ml-64 h-auto pt-20">
                {children}
            </main>
        </div>

    );
}
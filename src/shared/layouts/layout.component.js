import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { HeaderComponent, SidebarComponent } from ".";

export default function LayoutComponent({ children }) {
    const { data, status } = useSession({ user: {}, org: {} });
    const router = useRouter();

    if (status === "loading") return <>Loading...</>;

    if (!data) {
        router.push("/sign-in");
        return null;
    }

    return (
        <div className="antialiased bg-gray-50 dark:bg-gray-900 min-h-screen">
            <HeaderComponent user={data.user} org={data.org} />
            <SidebarComponent user={data.user} />
            <main className="md:ml-64 h-auto">
                {children}
            </main>
        </div>

    );
}
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { HeaderComponent, SidebarComponent } from ".";
import { useState } from "react";

export default function LayoutComponent({ children }) {
    const { data, status } = useSession({ user: {}, org: {} });
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    if (status === "loading") return <>Loading...</>;

    if (!data) {
        router.push("/sign-in");
        return null;
    }

    return (
        <div className="antialiased bg-gray-50 dark:bg-gray-900 min-h-screen">
            <HeaderComponent user={data.user} org={data.org} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
            <SidebarComponent user={data.user} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
            <main className="md:ml-64 h-auto">
                {children}
            </main>
        </div>
    );
}
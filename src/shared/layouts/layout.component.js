import { HeaderComponent, SidebarComponent } from ".";

export default function LayoutComponent({ children, sessionData }) {
    return (
        <div className="antialiased bg-gray-50 dark:bg-gray-900 min-h-screen">
            <HeaderComponent user={sessionData.user} org={sessionData.org} />
            <SidebarComponent user={sessionData.user} />
            <main className="md:ml-64 h-auto">
                {children}
            </main>
        </div>
    );
}
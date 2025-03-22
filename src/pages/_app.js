import "@/styles/globals.css";
import { HeaderComponent, SidebarComponent } from "../components";
import { useEffect } from "react";
import "flowbite"; // Import Flowbite CSS

export default function App({ Component, pageProps }) {

  useEffect(() => {
    import("flowbite"); // Load Flowbite after hydration
  }, []);

  return (
    <div className="antialiased bg-gray-50 dark:bg-gray-900">
      <HeaderComponent />
      {/* <!-- Sidebar --> */}
      <SidebarComponent />
      <main className="p-4 md:ml-64 h-auto pt-20">
      </main>
    </div>
  );
}

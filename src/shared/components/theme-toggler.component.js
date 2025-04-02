import { useEffect, useState } from "react";

export default function ThemeToggleComponent() {
    const [theme, setTheme] = useState(() => {
        if (typeof window !== "undefined") {
            return localStorage.getItem("theme") || "light";
        }
        return "light";
    });

    useEffect(() => {
        if (theme === "dark") {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
        localStorage.setItem("theme", theme);
    }, [theme]);

    return (
        <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
            {theme === "dark" ? (
                <div className="flex items-center">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-6 h-6 mr-2"
                    >
                        <path
                            d="M21.75 15.23A9.005 9.005 0 0112 21a9.003 9.003 0 01-8.37-5.74 9 9 0 0110.5-12.15 7.5 7.5 0 007.62 12.12z" />
                    </svg>
                    <span>Dark mode</span>
                </div>
            ) : (
                <div className="flex items-center">
                    <svg
                        className="w-6 h-6 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 3v1m0 16v1m8.66-4.34l-.71-.71m-14.14 0l-.71.71M21 12h-1M4 12H3m4.34-8.66l-.71.71m10.72 0l-.71-.71M12 5a7 7 0 110 14 7 7 0 010-14z"
                        ></path>
                    </svg>
                    <span>Light mode</span>
                </div>
            )}
        </button>
    );
}

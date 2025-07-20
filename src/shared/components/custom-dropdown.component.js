import { useState, useRef, useEffect } from "react";

export default function CustomDropdownComponent({ options = [], placeholder = "Select an option", onSelect, width = "w-full" }) {
    const [isOpen, setIsOpen] = useState(false);
    const [selected, setSelected] = useState(null);
    const dropdownRef = useRef();

    const handleSelect = (option) => {
        setSelected(option.name);
        onSelect?.(option.id);
        setIsOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative w-64" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex justify-between items-center bg-white/60 dark:bg-gray-700/60 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-xl focus:ring-indigo-500 focus:border-indigo-500 block p-3 shadow-md transition-all duration-300 ${width}`}
            >
                <span>{selected || placeholder}</span>
                <svg
                    className={`w-4 h-4 text-gray-400 transform transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <div className={`absolute z-10 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg ${width}`}>
                    {options.map((option, idx) => (
                        <div key={idx} onClick={() => handleSelect(option)}
                            className="px-4 py-2 cursor-pointer border-b border-gray-200 hover:bg-blue-100 last:border-b-0">
                            {option.name}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

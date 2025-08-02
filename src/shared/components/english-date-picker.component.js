import { useRef, useEffect, useCallback } from 'react';
import { Datepicker } from 'flowbite';

export default function EnglishDatePickerComponent({ 
    id, 
    name, 
    className, 
    placeholder, 
    onChange, 
    value, 
    format = 'yyyy-mm-dd' 
}) {
    const inputRef = useRef(null);
    const datepickerRef = useRef(null);

    useEffect(() => {
        if (!inputRef.current) return;

        const options = {
            autohide: true,
            format: format,
            orientation: 'auto',
        };
        
        const datepicker = new Datepicker(inputRef.current, options);
        datepickerRef.current = datepicker;

        // Handle date change event
        const handleDateChange = (e) => {
            // Check if e and e.target exist before destructuring
            if (!e || !e.target) {
                console.warn('EnglishDatePicker: Invalid event object received in handleDateChange');
                return;
            }
            
            const selectedDate = e.target.value;
            if (selectedDate && onChange) {
                // Only pass English date, no Nepali date needed for AD mode
                onChange(selectedDate, '');
            }
        };

        // Event listeners
        inputRef.current.addEventListener('changeDate', handleDateChange);
        
        // Additional error handling for Flowbite datepicker events
        const handleDateChangeWithErrorHandling = (e) => {
            try {
                handleDateChange(e);
            } catch (error) {
                console.error('Error in EnglishDatePicker handleDateChange:', error);
                // Fallback: try to get the value directly from the input
                if (inputRef.current && inputRef.current.value) {
                    const selectedDate = inputRef.current.value;
                    if (selectedDate && onChange) {
                        onChange(selectedDate, '');
                    }
                }
            }
        };
        
        // Replace the original event listener with the error-handled version
        inputRef.current.removeEventListener('changeDate', handleDateChange);
        inputRef.current.addEventListener('changeDate', handleDateChangeWithErrorHandling);

        // Cleanup
        return () => {
            if (inputRef.current) {
                inputRef.current.removeEventListener('changeDate', handleDateChange);
                inputRef.current.removeEventListener('changeDate', handleDateChangeWithErrorHandling);
            }
            if (datepicker) {
                datepicker.destroy();
            }
        };
    }, [onChange, format]);

    return (
        <div className="relative w-full">
            <input
                ref={inputRef}
                id={id}
                name={name}
                type="text"
                className={`bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pr-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${className || ''}`}
                placeholder={placeholder}
                value={value}
                readOnly
            />
            <div className="flex absolute inset-y-0 right-0 items-center pr-3 pointer-events-none">
                <svg aria-hidden="true" className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"></path>
                </svg>
            </div>
        </div>
    );
} 
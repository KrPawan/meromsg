import { Datepicker } from 'flowbite';
import { useCallback, useEffect, useRef } from 'react';
import { convertToBS, nepMonths, npNum } from './nepaliDateUtils';

export default function DatePickerComponent({ id, name, className, placeholder, onChange, value, format, nepaliValue }) {
    const inputRef = useRef(null);
    const observerRef = useRef(null);
    const datepickerRef = useRef(null);
    const instanceId = useRef(`datepicker-${id}-${Math.random().toString(36).substr(2, 9)}`);
    const intervalRef = useRef(null);
    const lastRenderedMonth = useRef(null);

    // Function to convert English date to Nepali date string
    const convertToNepaliDateString = (englishDate) => {
        if (!englishDate) return '';

        const date = new Date(englishDate);
        const bsDate = convertToBS(date.getFullYear(), date.getMonth() + 1, date.getDate());

        if (!bsDate) return '';

        const nepaliDay = npNum(bsDate.bsDay);
        const nepaliMonth = nepMonths[bsDate.bsMonth - 1];
        const nepaliYear = npNum(bsDate.bsYear);

        return `${nepaliDay} ${nepaliMonth} ${nepaliYear}`;
    };

    // Memoized rendering function
    const renderBSCalendar = useCallback(() => {
        setTimeout(() => {
            // First try to get the specific calendar for this instance
            let picker = datepickerRef.current?.picker?.element;

            // If not found, try to find any visible calendar
            if (!picker) {
                const allPickers = document.querySelectorAll('.datepicker');
                for (let i = 0; i < allPickers.length; i++) {
                    const pickerElement = allPickers[i];
                    // Check if this picker is visible and not hidden
                    if (pickerElement.offsetParent !== null &&
                        pickerElement.style.display !== 'none' &&
                        pickerElement.style.visibility !== 'hidden') {
                        picker = pickerElement;
                        break;
                    }
                }
            }

            if (!picker) return;

            // Get current month/year from view switch
            const viewSwitch = picker.querySelector('.view-switch');
            if (!viewSwitch) return;

            const headerText = viewSwitch.textContent.trim();
            const [monthName, year] = headerText.split(' ');
            if (!year || isNaN(year)) return;

            // Check if we've already rendered this month
            const currentMonth = `${monthName} ${year}`;
            if (lastRenderedMonth.current === currentMonth) return;
            lastRenderedMonth.current = currentMonth;

            // Convert to Nepali year range
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
            const monthIndex = monthNames.findIndex(m => m.startsWith(monthName));
            if (monthIndex === -1) return;

            // Get today's date for highlighting
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const todayTime = today.getTime();

            // Process day cells
            const cells = picker.querySelectorAll('.datepicker-cell:not(.prev):not(.next)');
            let lastBSMonth = null;

            cells.forEach(cell => {
                const timestamp = cell.getAttribute('data-date');
                if (!timestamp) return;

                // Check if this is today's date
                const isToday = parseInt(timestamp) === todayTime;

                // Add/remove today highlight class
                if (isToday) {
                    cell.classList.add('today-highlight');
                } else {
                    cell.classList.remove('today-highlight');
                }

                const date = new Date(parseInt(timestamp));
                const bsDate = convertToBS(date.getFullYear(), date.getMonth() + 1, date.getDate());

                if (!bsDate) return;

                // Clear previous Nepali dates
                const existing = cell.querySelector('.nepali-date');
                if (existing) existing.remove();

                // Create new date element
                const nepaliEl = document.createElement('div');
                nepaliEl.className = 'nepali-date';

                // Add day
                nepaliEl.appendChild(document.createTextNode(npNum(bsDate.bsDay)));

                // Add month if changed
                if (bsDate.bsMonth !== lastBSMonth) {
                    const monthText = document.createTextNode(' ' + nepMonths[bsDate.bsMonth - 1]);
                    nepaliEl.appendChild(monthText);
                }

                cell.appendChild(nepaliEl);
                lastBSMonth = bsDate.bsMonth;
            });
        }, 50);
    }, [id]);

    // Continuous monitoring function
    const startMonitoring = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        intervalRef.current = setInterval(() => {
            // Check if any calendar is visible
            const visiblePickers = document.querySelectorAll('.datepicker');
            let hasVisiblePicker = false;

            for (let i = 0; i < visiblePickers.length; i++) {
                const picker = visiblePickers[i];
                if (picker.offsetParent !== null &&
                    picker.style.display !== 'none' &&
                    picker.style.visibility !== 'hidden') {
                    hasVisiblePicker = true;
                    break;
                }
            }

            if (hasVisiblePicker) {
                renderBSCalendar();
            }
        }, 100); // Check every 100ms
    }, [renderBSCalendar]);

    useEffect(() => {
        if (!inputRef.current) return;

        // Add styles for Nepali date display and today highlight
        const style = document.createElement('style');
        style.textContent = `
      .datepicker-cell {
        position: relative;
        min-height: 35px;
      }
      .nepali-date {
        position: absolute;
        bottom: 2px;
        left: 0;
        right: 0;
        text-align: center;
        font-size: 10px;
        line-height: 1;
        color: #3b82f6; /* Primary blue */
      }
      .dark .nepali-date {
        color: #93c5fd; /* Lighter blue for dark mode */
      }
      
      /* Today highlight styles */
      .today-highlight {
        background-color: #dbeafe !important; /* Light blue for light mode */
        position: relative;
      }
      .dark .today-highlight {
        background-color: #1e3a8a !important; /* Dark blue for dark mode */
      }
      .today-highlight:after {
        content: "Today";
        position: absolute;
        top: 2px;
        right: 2px;
        background: #3b82f6;
        color: white;
        font-size: 8px;
        padding: 1px 4px;
        border-radius: 4px;
        line-height: 1;
      }
      .dark .today-highlight:after {
        background: #1d4ed8;
      }
    `;
        document.head.appendChild(style);

        const options = {
            autohide: true,
            format: format ?? 'yyyy-mm-dd',
            orientation: 'auto',
        };

        const datepicker = new Datepicker(inputRef.current, options);
        datepickerRef.current = datepicker;

        // Setup MutationObserver to detect calendar changes
        observerRef.current = new MutationObserver((mutations) => {
            let shouldRender = false;
            for (const mutation of mutations) {
                if (mutation.type === 'childList') {
                    // Check if the mutation involves calendar cells or navigation
                    const target = mutation.target;
                    if (target.classList.contains('datepicker-cell') ||
                        target.classList.contains('view-switch') ||
                        target.closest('.datepicker-cell') ||
                        target.closest('.view-switch')) {
                        shouldRender = true;
                        break;
                    }
                }
            }
            if (shouldRender) {
                renderBSCalendar();
            }
        });

        // Event handler for all calendar interactions
        const handleCalendarEvent = () => {
            setTimeout(() => {
                const picker = datepickerRef.current?.picker?.element;
                if (picker) {
                    // Start observing the calendar
                    observerRef.current.observe(picker, {
                        childList: true,
                        subtree: true
                    });
                    renderBSCalendar();
                }
            }, 100);
        };

        // Handle date change event
        const handleDateChange = (e) => {
            // Check if e and e.target exist before destructuring
            if (!e || !e.target) {
                console.warn('DatePicker: Invalid event object received in handleDateChange');
                return;
            }

            const selectedDate = e.target.value;
            if (selectedDate && onChange) {
                const nepaliDate = convertToNepaliDateString(selectedDate);
                // Call onChange with both English and Nepali dates
                onChange(selectedDate, nepaliDate);
            }
        };

        // --- New logic for setting view date on show ---
        const handleShow = () => {
            if (!datepicker) return;
            let viewDate;
            if (!inputRef.current.value) {
                // If input is empty, use today
                viewDate = new Date();
            } else {
                // If input has value, parse it
                // Use the same format as the datepicker
                const val = inputRef.current.value;
                // Try to parse yyyy-mm-dd or yyyy/mm/dd
                let parts = val.split('-');
                if (parts.length !== 3) parts = val.split('/');
                if (parts.length === 3) {
                    // Try to parse as yyyy-mm-dd
                    const [y, m, d] = parts.map(Number);
                    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
                        viewDate = new Date(y, m - 1, d);
                    }
                }
            }
            if (!viewDate || isNaN(viewDate.getTime())) {
                viewDate = new Date();
            }
            // Set the picker's view date
            if (datepicker.picker) {
                datepicker.picker.changeFocus(viewDate.getTime()).render();
            }

            // Reset the last rendered month to force re-render
            lastRenderedMonth.current = null;

            // Ensure Nepali dates are rendered after the calendar is shown
            setTimeout(() => {
                renderBSCalendar();
            }, 150);

            // Start monitoring for changes
            startMonitoring();
        };
        // --- End new logic ---

        // Event listeners
        inputRef.current.addEventListener('show', handleCalendarEvent);
        inputRef.current.addEventListener('changeDate', handleCalendarEvent);
        inputRef.current.addEventListener('changeDate', handleDateChange);
        // Add the new show handler
        inputRef.current.addEventListener('show', handleShow);

        // Additional error handling for Flowbite datepicker events
        const handleDateChangeWithErrorHandling = (e) => {
            try {
                handleDateChange(e);
            } catch (error) {
                console.error('Error in handleDateChange:', error);
                // Fallback: try to get the value directly from the input
                if (inputRef.current && inputRef.current.value) {
                    const selectedDate = inputRef.current.value;
                    if (selectedDate && onChange) {
                        const nepaliDate = convertToNepaliDateString(selectedDate);
                        onChange(selectedDate, nepaliDate);
                    }
                }
            }
        };

        // Replace the original event listener with the error-handled version
        inputRef.current.removeEventListener('changeDate', handleDateChange);
        inputRef.current.addEventListener('changeDate', handleDateChangeWithErrorHandling);

        // Handle all button clicks in the calendar
        const handleButtonClick = (e) => {
            if (e.target.closest('.prev-btn, .next-btn, .view-switch')) {
                // Reset the last rendered month to force re-render
                lastRenderedMonth.current = null;
                // Add a longer delay for month navigation to ensure the calendar is fully re-rendered
                setTimeout(() => {
                    handleCalendarEvent();
                }, 200);
            }
        };
        document.addEventListener('click', handleButtonClick);

        // Additional event listener for month navigation
        const handleMonthNavigation = () => {
            // Reset the last rendered month to force re-render
            lastRenderedMonth.current = null;
            setTimeout(() => {
                renderBSCalendar();
            }, 200);
        };

        // Listen for month changes specifically
        if (inputRef.current) {
            inputRef.current.addEventListener('changeViewDate', handleMonthNavigation);
        }

        // Initial render
        handleCalendarEvent();

        // Cleanup
        return () => {
            if (inputRef.current) {
                inputRef.current.removeEventListener('show', handleCalendarEvent);
                inputRef.current.removeEventListener('changeDate', handleCalendarEvent);
                inputRef.current.removeEventListener('changeDate', handleDateChange);
                inputRef.current.removeEventListener('changeDate', handleDateChangeWithErrorHandling);
                inputRef.current.removeEventListener('changeViewDate', handleMonthNavigation);
                // Remove the new show handler
                inputRef.current.removeEventListener('show', handleShow);
            }
            document.removeEventListener('click', handleButtonClick);
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
            if (datepicker) {
                datepicker.destroy();
            }
            if (style && style.parentNode) {
                style.parentNode.removeChild(style);
            }
        };
    }, [renderBSCalendar, onChange, startMonitoring]);

    return (
        <div className="relative w-full">
            <input
                ref={inputRef}
                id={id}
                name={name}
                type="text"
                className={`border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pr-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${className || ''}`}
                placeholder={placeholder}
                value={value}
                readOnly
            />
            <div className="flex absolute inset-y-0 right-0 items-center pr-3 pointer-events-none">
                <svg aria-hidden="true" className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd"></path>
                </svg>
            </div>
            {typeof nepaliValue !== 'undefined' && nepaliValue !== '' && (
                <div className="mt-1 text-xs text-blue-600 dark:text-blue-300">
                    {nepaliValue}
                </div>
            )}
        </div>
    );
}
import { useEffect, useRef, useState } from 'react';
import { convertToBS, convertToAD, npNum, npDates2, ADtoBS2, nepMonths } from './nepaliDateUtils';

export default function NepaliDatePickerComponent({ 
    id, 
    name, 
    className, 
    placeholder, 
    onChange, 
    value, 
    format = 'YYYY-MM-DD' 
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState(null);
    const [currentNepaliYear, setCurrentNepaliYear] = useState(2081);
    const [currentNepaliMonth, setCurrentNepaliMonth] = useState(4); // Baisakh
    const datepickerRef = useRef(null);



    // Function to parse date value (can be English or Nepali format)
    const parseDateValue = (dateValue) => {
        if (!dateValue) return null;
        
        // Check if it's a Nepali date format (e.g., "३ बै २१३९")
        if (typeof dateValue === 'string' && dateValue.includes(' ')) {
            const parts = dateValue.split(' ');
            if (parts.length >= 3) {
                // Try to extract Nepali numbers
                const nepaliDay = parts[0];
                const nepaliMonth = parts[1];
                const nepaliYear = parts[2];
                
                // Convert Nepali numbers to English
                const day = parseInt(nepaliDay.replace(/[०-९]/g, (d) => '०१२३४५६७८९'.indexOf(d)));
                const month = nepMonths.indexOf(nepaliMonth) + 1;
                const year = parseInt(nepaliYear.replace(/[०-९]/g, (d) => '०१२३४५६७८९'.indexOf(d)));
                
                if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
                    // Return Nepali date object directly (no conversion to English)
                    return { day, month, year };
                }
            }
        }
        
        // Try to parse as English date (fallback for compatibility)
        const date = new Date(dateValue);
        if (!isNaN(date.getTime())) {
            return date;
        }
        
        return null;
    };

    useEffect(() => {
        const parsedDate = parseDateValue(value);
        if (parsedDate) {
            setSelectedDate(parsedDate);
            
            // Set current view based on parsed date
            if (parsedDate.day && parsedDate.month && parsedDate.year) {
                // Nepali date object
                setCurrentNepaliYear(parsedDate.year);
                setCurrentNepaliMonth(parsedDate.month);
            } else if (parsedDate.getFullYear) {
                // English Date object (fallback)
                const nepaliDate = convertToBS(parsedDate.getFullYear(), parsedDate.getMonth() + 1, parsedDate.getDate());
                if (nepaliDate) {
                    setCurrentNepaliYear(nepaliDate.bsYear);
                    setCurrentNepaliMonth(nepaliDate.bsMonth);
                }
            }
        } else {
            // Set current Nepali date as default
            const today = new Date();
            const nepaliDate = convertToBS(today.getFullYear(), today.getMonth() + 1, today.getDate());
            if (nepaliDate) {
                setCurrentNepaliYear(nepaliDate.bsYear);
                setCurrentNepaliMonth(nepaliDate.bsMonth);
            }
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (datepickerRef.current && !datepickerRef.current.contains(event.target)) {
                console.log('Click outside detected, closing date picker');
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleInputClick = () => {
        console.log('Date picker clicked, current isOpen:', isOpen);
        setIsOpen(!isOpen);
        console.log('Date picker isOpen set to:', !isOpen);
    };

    const handleDateSelect = (nepaliDay, nepaliMonth, nepaliYear) => {
        // For BS mode, keep everything in Nepali format
        setIsOpen(false);
        
        // Format Nepali date for storage/display
        const nepaliDayFormatted = npNum(nepaliDay);
        const nepaliMonthFormatted = nepMonths[nepaliMonth - 1];
        const nepaliYearFormatted = npNum(nepaliYear);
        const nepaliDateString = `${nepaliDayFormatted} ${nepaliMonthFormatted} ${nepaliYearFormatted}`;
        
        // Store the Nepali date components for internal use
        setSelectedDate({ day: nepaliDay, month: nepaliMonth, year: nepaliYear });
        
        // Pass only the Nepali date (no conversion needed)
        onChange(nepaliDateString, '');
    };

    const changeMonth = (direction) => {
        if (direction === 'prev') {
            if (currentNepaliMonth === 1) {
                setCurrentNepaliMonth(12);
                setCurrentNepaliYear(currentNepaliYear - 1);
            } else {
                setCurrentNepaliMonth(currentNepaliMonth - 1);
            }
        } else {
            if (currentNepaliMonth === 12) {
                setCurrentNepaliMonth(1);
                setCurrentNepaliYear(currentNepaliYear + 1);
            } else {
                setCurrentNepaliMonth(currentNepaliMonth + 1);
            }
        }
    };

    const getNepaliMonthName = (month) => {
        const nepaliMonths = [
            '', // 0 index
            'बैशाख', 'जेठ', 'असार', 'श्रावण', 'भदौ', 'असोज',
            'कार्तिक', 'मंसिर', 'पुष', 'माघ', 'फाल्गुन', 'चैत'
        ];
        return nepaliMonths[month];
    };

    const getNepaliDayNames = () => {
        return ['आइत', 'सोम', 'मंगल', 'बुध', 'बिहि', 'शुक्र', 'शनि'];
    };

    const convertToNepaliNumber = (num) => {
        const nepaliNumbers = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
        return num.toString().split('').map(digit => nepaliNumbers[parseInt(digit)]).join('');
    };

    // Calculate the first day of a Nepali month using the convertToBS function
    const getNepaliMonthFirstDay = (year, month) => {
        if (year < 2000 || year > 2090 || month < 1 || month > 12) {
            return 0; // Sunday as default
        }
        
        // Find the English date for the first day of the Nepali month
        // We need to work backwards: find what English date corresponds to Nepali year/month/1
        
        // Start with a reasonable English date range and find the match
        let foundDate = null;
        
        // Try dates around the expected range (roughly 3-4 months offset)
        const startYear = year - 57; // Approximate English year for Nepali year
        const startMonth = month - 3; // Approximate month offset
        
        for (let testYear = startYear - 1; testYear <= startYear + 1; testYear++) {
            for (let testMonth = 1; testMonth <= 12; testMonth++) {
                for (let testDay = 1; testDay <= 31; testDay++) {
                    const nepaliDate = convertToBS(testYear, testMonth, testDay);
                    if (nepaliDate && 
                        nepaliDate.bsYear === year && 
                        nepaliDate.bsMonth === month && 
                        nepaliDate.bsDay === 1) {
                        foundDate = new Date(testYear, testMonth - 1, testDay);
                        break;
                    }
                }
                if (foundDate) break;
            }
            if (foundDate) break;
        }
        
        if (foundDate) {
            return foundDate.getDay(); // 0 = Sunday, 1 = Monday, etc.
        }
        
        return 0; // Default to Sunday if not found
    };

    // Get actual Nepali month data
    const getNepaliMonthData = (year, month) => {
        if (year < 2000 || year > 2090 || month < 1 || month > 12) {
            return { daysInMonth: 30, firstDay: 0 };
        }
        
        const daysInMonth = npDates2[year - 2000][month - 1];
        const firstDay = getNepaliMonthFirstDay(year, month);
        
        return { daysInMonth, firstDay };
    };

    const generateNepaliCalendarDays = () => {
        const { daysInMonth, firstDay } = getNepaliMonthData(currentNepaliYear, currentNepaliMonth);
        const days = [];

        // Add empty cells for days before the first day of the month
        for (let i = 0; i < firstDay; i++) {
            days.push(null);
        }

        // Add days of the Nepali month
        for (let day = 1; day <= daysInMonth; day++) {
            days.push({ day, month: currentNepaliMonth, year: currentNepaliYear });
        }

        return days;
    };

    const isToday = (nepaliDate) => {
        if (!nepaliDate) return false;
        const today = new Date();
        const todayNepali = convertToBS(today.getFullYear(), today.getMonth() + 1, today.getDate());
        if (!todayNepali) return false;
        
        return nepaliDate.day === todayNepali.bsDay &&
               nepaliDate.month === todayNepali.bsMonth &&
               nepaliDate.year === todayNepali.bsYear;
    };

    const isSelected = (nepaliDate) => {
        if (!nepaliDate || !selectedDate) return false;
        
        // If selectedDate is already a Nepali date object (BS mode)
        if (selectedDate.day && selectedDate.month && selectedDate.year) {
            return nepaliDate.day === selectedDate.day &&
                   nepaliDate.month === selectedDate.month &&
                   nepaliDate.year === selectedDate.year;
        }
        
        // If selectedDate is an English Date object (fallback)
        if (selectedDate.getFullYear) {
            const selectedNepali = convertToBS(selectedDate.getFullYear(), selectedDate.getMonth() + 1, selectedDate.getDate());
            if (!selectedNepali) return false;
            
            return nepaliDate.day === selectedNepali.bsDay &&
                   nepaliDate.month === selectedNepali.bsMonth &&
                   nepaliDate.year === selectedNepali.bsYear;
        }
        
        return false;
    };

    const formatDisplayValue = () => {
        if (!selectedDate) return '';
        
        // If selectedDate is already a Nepali date object (BS mode)
        if (selectedDate.day && selectedDate.month && selectedDate.year) {
            const day = npNum(selectedDate.day);
            const month = npNum(selectedDate.month);
            const year = npNum(selectedDate.year);
            return `${day}/${month}/${year}`;
        }
        
        // If selectedDate is an English Date object (fallback)
        if (selectedDate.getFullYear) {
            const nepaliDate = convertToBS(selectedDate.getFullYear(), selectedDate.getMonth() + 1, selectedDate.getDate());
            if (!nepaliDate) return '';
            
            const day = npNum(nepaliDate.bsDay);
            const month = npNum(nepaliDate.bsMonth);
            const year = npNum(nepaliDate.bsYear);
            
            return `${day}/${month}/${year}`;
        }
        
        return '';
    };

    const calendarDays = generateNepaliCalendarDays();
    const dayNames = getNepaliDayNames();

    console.log('NepaliDatePicker rendering, isOpen:', isOpen);
    return (
        <div className="relative" ref={datepickerRef}>
            <input
                type="text"
                id={id}
                name={name}
                className={className}
                placeholder={placeholder}
                value={formatDisplayValue()}
                onClick={handleInputClick}
                readOnly
            />
            
            {isOpen && (
                <div className="absolute z-[9999] mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 min-w-[280px]">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                        <button
                            type="button"
                            onClick={() => changeMonth('prev')}
                            className="p-1 hover:bg-gray-100 rounded"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <div className="text-center">
                            <div className="font-semibold text-lg">{getNepaliMonthName(currentNepaliMonth)}</div>
                            <div className="text-sm text-gray-600">{convertToNepaliNumber(currentNepaliYear)}</div>
                        </div>
                        <button
                            type="button"
                            onClick={() => changeMonth('next')}
                            className="p-1 hover:bg-gray-100 rounded"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>

                    {/* Day names */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {dayNames.map((day, index) => (
                            <div key={index} className="text-center text-sm font-medium text-gray-600 py-1">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar grid */}
                    <div className="grid grid-cols-7 gap-1">
                        {calendarDays.map((nepaliDate, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => nepaliDate && handleDateSelect(nepaliDate.day, nepaliDate.month, nepaliDate.year)}
                                disabled={!nepaliDate}
                                className={`
                                    p-2 text-sm rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed
                                    ${isToday(nepaliDate) ? 'bg-blue-100 text-blue-600 font-semibold' : ''}
                                    ${isSelected(nepaliDate) ? 'bg-blue-500 text-white hover:bg-blue-600' : ''}
                                    ${nepaliDate && !isToday(nepaliDate) && !isSelected(nepaliDate) ? 'hover:bg-gray-100' : ''}
                                `}
                            >
                                {nepaliDate ? convertToNepaliNumber(nepaliDate.day) : ''}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
} 
import { useRef, useEffect, useCallback } from 'react';
import { Datepicker } from 'flowbite';
import { convertToBS, npNum, nepMonths } from './nepaliDateUtils';

export default function DatePickerComponent({ id, name, className, placeholder, onChange, value, format }) {
  const inputRef = useRef(null);
  const observerRef = useRef(null);

  // Memoized rendering function
  const renderBSCalendar = useCallback(() => {
    setTimeout(() => {
      const picker = document.querySelector('.datepicker');
      if (!picker) return;

      // Get current month/year from view switch
      const viewSwitch = picker.querySelector('.view-switch');
      if (!viewSwitch) return;
      
      const headerText = viewSwitch.textContent.trim();
      const [monthName, year] = headerText.split(' ');
      if (!year || isNaN(year)) return;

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
  }, []);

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

    // Setup MutationObserver to detect calendar changes
    observerRef.current = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          renderBSCalendar();
        }
      }
    });

    // Event handler for all calendar interactions
    const handleCalendarEvent = () => {
      setTimeout(() => {
        const picker = document.querySelector('.datepicker');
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
    };
    // --- End new logic ---

    // Event listeners
    inputRef.current.addEventListener('show', handleCalendarEvent);
    inputRef.current.addEventListener('changeDate', handleCalendarEvent);
    // Add the new show handler
    inputRef.current.addEventListener('show', handleShow);

    // Handle all button clicks in the calendar
    const handleButtonClick = (e) => {
      if (e.target.closest('.prev-btn, .next-btn, .view-switch')) {
        handleCalendarEvent();
      }
    };
    document.addEventListener('click', handleButtonClick);

    // Initial render
    handleCalendarEvent();

    // Cleanup
    return () => {
      if (inputRef.current) {
        inputRef.current.removeEventListener('show', handleCalendarEvent);
        inputRef.current.removeEventListener('changeDate', handleCalendarEvent);
        // Remove the new show handler
        inputRef.current.removeEventListener('show', handleShow);
      }
      document.removeEventListener('click', handleButtonClick);
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
      if (datepicker) {
        datepicker.destroy();
      }
      if (style && style.parentNode) {
        style.parentNode.removeChild(style);
      }
    };
  }, [renderBSCalendar]);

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
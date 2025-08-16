import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import DatePickerComponent from './date-picker.component';
import EnglishDatePickerComponent from './english-date-picker.component';
import NepaliDatePickerComponent from './nepali-date-picker.component';

export default function SmartDatePickerComponent({
    id,
    name,
    className,
    placeholder,
    onChange,
    value,
    format,
    nepaliValue,
    calendarType: propCalendarType = null // New prop for live preview
}) {
    const [calendarType, setCalendarType] = useState('BOTH');
    const { data } = useSession();

    useEffect(() => {
        if (data && data.org && data.org.calendarType)
            setCalendarType(data.org.calendarType)
    }, [data]);
   
    // Create a wrapper function to maintain compatibility with existing handleInputChange functions
    const handleDateChange = (engDate, nepaliDate) => {
        if (onChange) {
            try {
                // Check if onChange expects an event object (for handleInputChange compatibility)
                // or if it expects (engDate, nepaliDate) parameters
                if (onChange.length === 1) {
                    // onChange expects an event object (handleInputChange style)
                    let dateValue = engDate;
                    if (calendarType === 'BS' && nepaliDate) {
                        dateValue = nepaliDate;
                    }

                    // Create a more robust synthetic event object
                    const event = {
                        target: {
                            id: id,
                            name: name,
                            value: dateValue || ''
                        },
                        currentTarget: {
                            id: id,
                            name: name,
                            value: dateValue || ''
                        },
                        type: 'change',
                        preventDefault: () => { },
                        stopPropagation: () => { }
                    };
                    onChange(event);
                } else {
                    // onChange expects (engDate, nepaliDate) parameters
                    onChange(engDate, nepaliDate);
                }
            } catch (error) {
                console.error('Error in SmartDatePicker handleDateChange:', error);
                // Fallback: try to call onChange with basic parameters
                try {
                    if (onChange.length === 1) {
                        const event = {
                            target: { id, name, value: engDate || '' }
                        };
                        onChange(event);
                    } else {
                        onChange(engDate || '', nepaliDate || '');
                    }
                } catch (fallbackError) {
                    console.error('Fallback error in SmartDatePicker:', fallbackError);
                }
            }
        }
    };

    const props = {
        id,
        name,
        className,
        placeholder,
        onChange: handleDateChange,
        value,
        format
    };

    switch (calendarType) {
        case 'AD':
            return <EnglishDatePickerComponent {...props} />;
        case 'BS':
            return <NepaliDatePickerComponent {...props} />;
        case 'BOTH':
        default:
            return <DatePickerComponent {...props} nepaliValue={nepaliValue} />;
    }
} 
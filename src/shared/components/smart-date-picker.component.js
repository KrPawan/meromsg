import { useEffect, useState } from 'react';
import { OrgService } from '@/services';
import DatePickerComponent from './date-picker.component';
import NepaliDatePickerComponent from './nepali-date-picker.component';
import EnglishDatePickerComponent from './english-date-picker.component';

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
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // If calendarType prop is provided, use it (for live preview)
        if (propCalendarType) {
            setCalendarType(propCalendarType);
            setIsLoading(false);
        } else {
            // Otherwise, load from org details (for normal usage)
            loadOrgCalendarConfig();
        }
    }, [propCalendarType]);

    const loadOrgCalendarConfig = async () => {
        try {
            await new Promise(resolve => setTimeout(resolve, 100)); // Small delay for service load
            const orgDetails = await OrgService.getOrgAsync();
            if (orgDetails && orgDetails.calendarType) {
                setCalendarType(orgDetails.calendarType);
            } else {
                setCalendarType('BOTH'); // Default if no config
            }
        } catch (error) {
            console.error('Failed to load org calendar config:', error);
            setCalendarType('BOTH'); // Default on error
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className={`${className} animate-pulse bg-gray-200 rounded`}>
                <div className="h-10 bg-gray-300 rounded"></div>
            </div>
        );
    }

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
                        preventDefault: () => {},
                        stopPropagation: () => {}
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
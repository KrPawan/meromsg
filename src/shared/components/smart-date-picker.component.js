import { useEffect, useState } from 'react';
import { CalendarConfigService } from '@/services';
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
            // Otherwise, load from database (for normal usage)
            loadCalendarConfig();
        }
    }, [propCalendarType]);

    const loadCalendarConfig = async () => {
        try {
            await new Promise(resolve => setTimeout(resolve, 100)); // Small delay for service load
            const config = await CalendarConfigService.getConfigAsync();
            if (config && config.calendarType) {
                setCalendarType(config.calendarType);
            } else {
                setCalendarType('BOTH'); // Default if no config
            }
        } catch (error) {
            console.error('Failed to load calendar config:', error);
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

    const props = {
        id,
        name,
        className,
        placeholder,
        onChange,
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
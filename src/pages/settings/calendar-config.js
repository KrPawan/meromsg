import { CalendarConfigService } from "@/services";
import { SmartDatePickerComponent } from '@/shared/components';
import { useLoader, useToaster } from "@/shared/contexts";
import { useEffect, useState } from "react";

export default function CalendarConfigComponent() {
    const [config, setConfig] = useState({ calendarType: 'BOTH', isActive: true });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [testDate, setTestDate] = useState('');
    const [testDateNepali, setTestDateNepali] = useState('');
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    useEffect(() => {
        loadConfiguration();
    }, []);

    const loadConfiguration = async () => {
        try {
            const response = await CalendarConfigService.getConfigAsync();
            if (response) {
                setConfig(response);
            } else {
                const defaultConfig = { calendarType: 'BOTH', isActive: true };
                setConfig(defaultConfig);
            }
        } catch (error) {
            console.error('Failed to load calendar configuration:', error);
            const defaultConfig = { calendarType: 'BOTH', isActive: true };
            setConfig(defaultConfig);
            showToaster('error', 'Failed to load calendar configuration');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            if (config.id) {
                await CalendarConfigService.updateConfigAsync(config);
                showToaster('success', 'Calendar configuration updated successfully');
            } else {
                await CalendarConfigService.saveConfigAsync(config);
                showToaster('success', 'Calendar configuration saved successfully');
            }
            await loadConfiguration();
        } catch (error) {
            console.error('Failed to save calendar configuration:', error);
            showToaster('error', 'Failed to save calendar configuration');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCalendarTypeChange = (type) => {
        setConfig(prev => ({ ...prev, calendarType: type }));
    };

    const handleTestDateChange = (engDate, nepaliDate) => {
        setTestDate(engDate);
        setTestDateNepali(nepaliDate);
    };

    const getCalendarTypeDescription = (type) => {
        switch (type) {
            case 'AD':
                return 'English (Gregorian) calendar only';
            case 'BS':
                return 'Nepali (Bikram Sambat) calendar only';
            case 'BOTH':
                return 'Both English and Nepali calendars';
            default:
                return '';
        }
    };

    const getCalendarTypeIcon = (type) => {
        switch (type) {
            case 'AD':
                return '🇺🇸';
            case 'BS':
                return '🇳🇵';
            case 'BOTH':
                return '🌍';
            default:
                return '📅';
        }
    };

    if (isLoading) {
        return (
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden sm:p-8 p-6">
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
            <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden sm:p-8 p-6">
                    <h1 className="text-xl font-bold text-gray-900 md:text-2xl dark:text-white text-center mb-6">
                        Calendar Configuration
                    </h1>
                    
                    <div className="grid gap-6">
                        {/* Calendar Type Selection */}
                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Calendar Type
                            </h2>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                                Choose how dates should be displayed throughout the application
                            </p>
                            
                            <div className="grid gap-4 md:grid-cols-3">
                                {[
                                    { value: 'AD', label: 'English Calendar', description: 'Show only English (Gregorian) dates' },
                                    { value: 'BS', label: 'Nepali Calendar', description: 'Show only Nepali (Bikram Sambat) dates' },
                                    { value: 'BOTH', label: 'Both Calendars', description: 'Show both English and Nepali dates' }
                                ].map((option) => (
                                    <div
                                        key={option.value}
                                        className={`relative border-2 rounded-lg p-4 cursor-pointer transition-all ${
                                            config.calendarType === option.value
                                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                                : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                                        }`}
                                        onClick={() => setConfig(prev => ({ ...prev, calendarType: option.value }))}
                                    >
                                        <div className="flex items-center mb-2">
                                            <input
                                                type="radio"
                                                name="calendarType"
                                                value={option.value}
                                                checked={config.calendarType === option.value}
                                                onChange={() => handleCalendarTypeChange(option.value)}
                                                className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                            />
                                            <label className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
                                                {option.label}
                                            </label>
                                        </div>
                                        <p className="text-xs text-gray-600 dark:text-gray-300">
                                            {option.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Preview Section */}
                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Preview
                            </h2>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                                Test how the date picker will look with your selected configuration
                            </p>
                            
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                                        Test Date Picker
                                    </label>
                                    <SmartDatePickerComponent
                                        id="testDate"
                                        name="testDate"
                                        value={testDate}
                                        nepaliValue={testDateNepali}
                                        onChange={handleTestDateChange}
                                        className="bg-white dark:bg-gray-600"
                                        placeholder="Select a date to test"
                                        calendarType={config.calendarType}
                                    />
                                </div>
                                
                                <div>
                                    <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                                        Selected Values
                                    </label>
                                    <div className="space-y-2">
                                        <div className="p-3 bg-white dark:bg-gray-600 rounded border">
                                            <span className="text-xs text-gray-500 dark:text-gray-400">English Date:</span>
                                            <p className="text-sm font-medium">{testDate || 'No date selected'}</p>
                                        </div>
                                        {config.calendarType !== 'AD' && (
                                            <div className="p-3 bg-white dark:bg-gray-600 rounded border">
                                                <span className="text-xs text-gray-500 dark:text-gray-400">Nepali Date:</span>
                                                <p className="text-sm font-medium">{testDateNepali || 'No date selected'}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Current Configuration */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                Current Configuration
                            </h2>
                            <div className="flex items-center space-x-3">
                                <span className="text-2xl">{getCalendarTypeIcon(config.calendarType)}</span>
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">
                                        {config.calendarType} Calendar
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                        {getCalendarTypeDescription(config.calendarType)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Save Button */}
                        <div className="flex justify-end">
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSaving ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Saving...
                                    </>
                                ) : (
                                    'Save Configuration'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
} 
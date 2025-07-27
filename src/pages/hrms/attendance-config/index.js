import { HRMSService } from '@/services';
import { SmartDatePickerComponent } from '@/shared/components';
import { useLoader, useToaster } from '@/shared/contexts';
import { useEffect, useState } from 'react';

export default function AttendanceConfigComponent() {
    const [config, setConfig] = useState({
        workingHours: 8,
        lateThreshold: 15,
        earlyDepartureThreshold: 30,
        overtimeThreshold: 8,
        weekendDays: [0, 6], // Sunday and Saturday
        holidays: []
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    useEffect(() => {
        loadConfiguration();
    }, []);

    const loadConfiguration = () => {
        HRMSService.getAttendanceConfigurationAsync().then(response => {
            if (response) {
                setConfig(response);
            }
        }).catch(err => {
            showToaster('error', 'Failed to load configuration');
        }).finally(() => {
            setIsLoading(false);
        })
    };

    const handleSave = () => {
        setIsSaving(true);
        HRMSService.saveAttendanceConfigurationAsync(config).then(response => {
            showToaster('success', 'Configuration saved successfully');
        }).catch(err => {
            showToaster('error', 'Failed to save configuration');
        }).finally(() => {
            setIsSaving(false);
        });
    };

    const handleWeekendDayChange = (day) => {
        setConfig(prev => ({
            ...prev,
            weekendDays: prev.weekendDays.includes(day)
                ? prev.weekendDays.filter(d => d !== day)
                : [...prev.weekendDays, day]
        }));
    };

    const addHoliday = () => {
        setConfig(prev => ({
            ...prev,
            holidays: [...prev.holidays, { date: '', name: '' }]
        }));
    };

    const removeHoliday = (index) => {
        setConfig(prev => ({
            ...prev,
            holidays: prev.holidays.filter((_, i) => i !== index)
        }));
    };

    const updateHoliday = (index, field, value) => {
        setConfig(prev => ({
            ...prev,
            holidays: prev.holidays.map((holiday, i) =>
                i === index ? { ...holiday, [field]: value } : holiday
            )
        }));
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <section className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 py-8 antialiased md:py-12">
            <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                        Attendance Configuration
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                        Configure attendance settings, working hours, and holiday calendar
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Working Hours Configuration */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800/80">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                            Working Hours & Thresholds
                        </h2>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Working Hours per Day
                                </label>
                                <input
                                    type="number"
                                    value={config.workingHours}
                                    onChange={(e) => setConfig(prev => ({ ...prev, workingHours: parseInt(e.target.value) }))}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    min="1"
                                    max="24"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Late Threshold (minutes)
                                </label>
                                <input
                                    type="number"
                                    value={config.lateThreshold}
                                    onChange={(e) => setConfig(prev => ({ ...prev, lateThreshold: parseInt(e.target.value) }))}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    min="0"
                                    max="120"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Early Departure Threshold (minutes)
                                </label>
                                <input
                                    type="number"
                                    value={config.earlyDepartureThreshold}
                                    onChange={(e) => setConfig(prev => ({ ...prev, earlyDepartureThreshold: parseInt(e.target.value) }))}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    min="0"
                                    max="120"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Overtime Threshold (hours)
                                </label>
                                <input
                                    type="number"
                                    value={config.overtimeThreshold}
                                    onChange={(e) => setConfig(prev => ({ ...prev, overtimeThreshold: parseInt(e.target.value) }))}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    min="1"
                                    max="24"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Weekend Days Configuration */}
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800/80">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                            Weekend Days
                        </h2>

                        <div className="space-y-4">
                            {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, index) => (
                                <label key={day} className="flex items-center space-x-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={config.weekendDays.includes(index)}
                                        onChange={() => handleWeekendDayChange(index)}
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <span className="text-gray-700 dark:text-gray-300">{day}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Holidays Configuration */}
                <div className="mt-8 bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200 p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800/80">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Holidays
                        </h2>
                        <button
                            onClick={addHoliday}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Add Holiday
                        </button>
                    </div>

                    <div className="space-y-4">
                        {config.holidays.map((holiday, index) => (
                            <div key={index} className="grid grid-cols-2 gap-4 mb-4">
                                <SmartDatePickerComponent
                                    id={`holiday-date-${index}`}
                                    name={`holiday-date-${index}`}
                                    value={holiday.date}
                                    onChange={e => updateHoliday(index, 'date', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    placeholder="Select date"
                                />
                                <input
                                    type="text"
                                    value={holiday.name}
                                    onChange={e => updateHoliday(index, 'name', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    placeholder="Holiday name"
                                />
                                <button
                                    onClick={() => removeHoliday(index)}
                                    className="px-3 py-2 text-red-600 hover:text-red-800 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                        ))}

                        {config.holidays.length === 0 && (
                            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                                No holidays configured. Click "Add Holiday" to add holidays.
                            </p>
                        )}
                    </div>
                </div>

                {/* Save Button */}
                <div className="mt-8 text-center">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSaving ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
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
        </section>
    );
} 
import { useState, useEffect } from 'react';
import { DutySheetService } from '@/services';
import { useToaster } from '@/shared/contexts';

export default function AddUpdateDutySheetModal({ isOpen, onClose, dutySheet = null, userId, onSuccess }) {
    const { showToaster } = useToaster();
    const [formData, setFormData] = useState({
        userId: userId,
        day: 1,
        periodId: 1,
        dutyType: '',
        location: '',
        description: '',
        isActive: true
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (dutySheet) {
            setFormData({
                id: dutySheet.id,
                userId: dutySheet.userId,
                day: dutySheet.day,
                periodId: dutySheet.periodId,
                dutyType: dutySheet.dutyType,
                location: dutySheet.location || '',
                description: dutySheet.description || '',
                isActive: dutySheet.isActive
            });
        } else {
            setFormData({
                userId: userId,
                day: 1,
                periodId: 1,
                dutyType: '',
                location: '',
                description: '',
                isActive: true
            });
        }
    }, [dutySheet, userId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (dutySheet) {
                await DutySheetService.updateDutySheet(formData);
                showToaster('success', 'Duty sheet updated successfully');
            } else {
                await DutySheetService.saveDutySheet(formData);
                showToaster('success', 'Duty sheet added successfully');
            }
            onSuccess();
            onClose();
        } catch (error) {
            showToaster('error', 'Failed to save duty sheet');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {dutySheet ? 'Update Duty Sheet' : 'Add New Duty Sheet'}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Day of Week
                        </label>
                        <select
                            name="day"
                            value={formData.day}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            required
                        >
                            <option value={1}>Monday</option>
                            <option value={2}>Tuesday</option>
                            <option value={3}>Wednesday</option>
                            <option value={4}>Thursday</option>
                            <option value={5}>Friday</option>
                            <option value={6}>Saturday</option>
                            <option value={7}>Sunday</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Period
                        </label>
                        <select
                            name="periodId"
                            value={formData.periodId}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            required
                        >
                            <option value={1}>Period 1</option>
                            <option value={2}>Period 2</option>
                            <option value={3}>Period 3</option>
                            <option value={4}>Period 4</option>
                            <option value={5}>Period 5</option>
                            <option value={6}>Period 6</option>
                            <option value={7}>Period 7</option>
                            <option value={8}>Period 8</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Duty Type
                        </label>
                        <select
                            name="dutyType"
                            value={formData.dutyType}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            required
                        >
                            <option value="">Select Duty Type</option>
                            <option value="classroom">Classroom Duty</option>
                            <option value="examination">Examination Duty</option>
                            <option value="library">Library Duty</option>
                            <option value="laboratory">Laboratory Duty</option>
                            <option value="sports">Sports Duty</option>
                            <option value="canteen">Canteen Duty</option>
                            <option value="gate">Gate Duty</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Location
                        </label>
                        <input
                            type="text"
                            name="location"
                            value={formData.location}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Enter location"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows="3"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Enter description"
                        />
                    </div>

                    <div className="flex items-center">
                        <input
                            type="checkbox"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={handleInputChange}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                            Active
                        </label>
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : (dutySheet ? 'Update' : 'Add')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
} 
import ClassService from "@/services/class.service";
import { DatePickerComponent } from "@/shared/components";
import { useEffect, useState } from "react";

export default function StudentShiftsSettings() {
    const [shifts, setShifts] = useState([]);
    const [form, setForm] = useState({ name: '', startTime: '', endTime: '', effectiveFrom: '', id: null });
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const loadShifts = () => {
        setLoading(true);
        ClassService.getAllStudentShiftsAsync().then(setShifts).finally(() => setLoading(false));
    };

    useEffect(() => {
        loadShifts();
    }, []);

    const handleChange = (e) => {
        // Check if e and e.target exist before destructuring
        if (!e || !e.target) {
            console.warn('StudentShifts: Invalid event object received in handleChange');
            return;
        }
        
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (isEditing && form.id) {
                await ClassService.updateStudentShiftAsync(form.id, { name: form.name, startTime: form.startTime, endTime: form.endTime, effectiveFrom: form.effectiveFrom });
            } else {
                await ClassService.createStudentShiftAsync({ name: form.name, startTime: form.startTime, endTime: form.endTime, effectiveFrom: form.effectiveFrom });
            }
            setForm({ name: '', startTime: '', endTime: '', effectiveFrom: '', id: null });
            setIsEditing(false);
            loadShifts();
        } catch (err) {
            setError('Failed to save shift');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (shift) => {
        setForm({ ...shift });
        setIsEditing(true);
    };

    const handleDelete = async (id) => {
        setLoading(true);
        setError(null);
        try {
            await ClassService.deleteStudentShiftAsync(id);
            loadShifts();
        } catch (err) {
            setError('Failed to delete shift');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setForm({ name: '', startTime: '', endTime: '', effectiveFrom: '', id: null });
        setIsEditing(false);
    };

    return (
        <div className="max-w-3xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Student Shifts Configuration</h1>
            <form onSubmit={handleSubmit} className="mb-8 flex flex-col md:flex-row md:items-end md:space-x-4 space-y-2 md:space-y-0">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Shift Name</label>
                    <input type="text" name="name" value={form.name} onChange={handleChange} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Time</label>
                    <input type="time" name="startTime" value={form.startTime} onChange={handleChange} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Time</label>
                    <input type="time" name="endTime" value={form.endTime} onChange={handleChange} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Effective From (Optional)</label>
                    <DatePickerComponent
                        id="effectiveFrom"
                        name="effectiveFrom"
                        value={form.effectiveFrom}
                        onChange={handleChange}
                        className="w-full"
                        placeholder="Select effective date"
                    />
                </div>
                <button type="submit" className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">{isEditing ? 'Update' : 'Add'} Shift</button>
                {isEditing && <button type="button" onClick={handleCancel} className="ml-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg">Cancel</button>}
            </form>
            {error && <div className="text-red-600 mb-4">{error}</div>}
            <div className="overflow-x-auto rounded-xl shadow-md bg-white dark:bg-gray-800">
                <table className="w-full text-sm text-left text-gray-700 dark:text-gray-200">
                    <thead className="text-xs text-blue-700 uppercase bg-gradient-to-r from-blue-100 to-purple-100 dark:from-gray-800 dark:to-gray-900 dark:text-blue-300">
                        <tr>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Start Time</th>
                            <th className="px-6 py-4">End Time</th>
                            <th className="px-6 py-4">Effective From</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={5} className="text-center py-8">Loading...</td></tr>
                        ) : shifts.length === 0 ? (
                            <tr><td colSpan={5} className="text-center py-8 text-gray-400">No shifts found.</td></tr>
                        ) : shifts.map((shift) => (
                            <tr key={shift.id} className="border-b dark:border-gray-700">
                                <td className="px-6 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">{shift.name}</td>
                                <td className="px-6 py-3">{shift.startTime}</td>
                                <td className="px-6 py-3">{shift.endTime}</td>
                                <td className="px-6 py-3">{shift.effectiveFrom || '-'}</td>
                                <td className="px-6 py-3">
                                    <button onClick={() => handleEdit(shift)} className="text-indigo-600 hover:underline mr-4">Edit</button>
                                    <button onClick={() => handleDelete(shift.id)} className="text-red-600 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
} 
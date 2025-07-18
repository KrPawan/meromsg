import { useEffect, useState } from 'react';
import { StudentService } from '../../services';

export default function FeeComponentSelectorModal({ studentId, feeComponents, studentFeeComponents, isOpen, onClose, excludedComponentIds = [] }) {
    const [selected, setSelected] = useState([]);
    const [amounts, setAmounts] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const amtObj = {};
            feeComponents.forEach(item => {
                amtObj[item.id] = item.amount;
            });

            setSelected(studentFeeComponents.map(item => item.feeComponentId));
            setAmounts(amtObj);
        }
    }, [studentId, isOpen]);

    const toggleComponent = (feeComponentId) => {
        setSelected(prev =>
            prev.includes(feeComponentId)
                ? prev.filter(id => id !== feeComponentId)
                : [...prev, feeComponentId]
        );
    };

    const handleAmountChange = (feeComponentId, value) => {
        setAmounts(prev => ({ ...prev, [feeComponentId]: value }));
    };

    const handleSave = async () => {
        setLoading(true);
        const currentIds = studentFeeComponents.map(item => item.feeComponentId);
        const toAssign = selected.filter(id => !currentIds.includes(id));
        const toUnassign = currentIds.filter(id => !selected.includes(id));
        await Promise.all([
            ...toAssign.map(id => StudentService.assignFeeComponent(studentId, id, amounts[id])),
            ...toUnassign.map(id => StudentService.unassignFeeComponent(studentId, id)),
        ]);
        setLoading(false);
        onClose();
    };

    if (!isOpen) return null;

    // Filter out class-level fee components
    const availableComponents = feeComponents.filter(fc => !excludedComponentIds.includes(fc.id));

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-full max-w-md">
                <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Assign Additional Fee Components</h2>
                <div className="mb-4">
                    {availableComponents.length === 0 && (
                        <div className="text-gray-500 dark:text-gray-300">No additional fee components available.</div>
                    )}
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead>
                            <tr>
                                <th className="px-2 py-1">Select</th>
                                <th className="px-2 py-1">Component</th>
                                <th className="px-2 py-1">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {availableComponents.map(fc => (
                                <tr key={fc.id}>
                                    <td className="px-2 py-1">
                                        <input
                                            type="checkbox"
                                            checked={selected.includes(fc.id)}
                                            onChange={() => toggleComponent(fc.id)}
                                            className="form-checkbox h-4 w-4 text-blue-600"
                                        />
                                    </td>
                                    <td className="px-2 py-1 text-gray-900 dark:text-white">{fc.name}</td>
                                    <td className="px-2 py-1">
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            className="form-input w-24 px-2 py-1 rounded border border-gray-300 dark:bg-gray-700 dark:text-white"
                                            value={amounts[fc.id] !== undefined ? amounts[fc.id] : fc.amount || ''}
                                            onChange={e => handleAmountChange(fc.id, e.target.value)}
                                            disabled={!selected.includes(fc.id)}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="flex justify-end space-x-2 mt-6">
                    <button className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200" onClick={onClose} disabled={loading}>Cancel</button>
                    <button className="px-4 py-2 rounded bg-blue-600 text-white" onClick={handleSave} disabled={loading || availableComponents.length === 0}>{loading ? 'Saving...' : 'Save'}</button>
                </div>
            </div>
        </div>
    );
} 
import { useEffect, useState } from 'react';
import { StudentService } from '../../services';

export default function FeeComponentSelectorModal({ studentId, feeComponents, studentFeeComponents, isOpen, onClose, excludedComponentIds = [] }) {
    const [selected, setSelected] = useState([]);
    const [amounts, setAmounts] = useState({});
    const [loading, setLoading] = useState(false);
    const [editingComponent, setEditingComponent] = useState(null);
    const [editAmount, setEditAmount] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (isOpen) {
            const amtObj = {};
            feeComponents.forEach(item => {
                amtObj[item.id] = item.amount;
            });

            setSelected(studentFeeComponents.map(item => item.feeComponentId));
            setAmounts(amtObj);
            setEditingComponent(null);
            setEditAmount('');
            setMessage('');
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

    const startEditing = (component) => {
        setEditingComponent(component.id);
        setEditAmount(component.amount || '');
    };

    const cancelEditing = () => {
        setEditingComponent(null);
        setEditAmount('');
    };

    const saveEdit = async () => {
        if (!editAmount || editAmount <= 0) return;
        
        setLoading(true);
        try {
            await StudentService.assignFeeComponent(studentId, editingComponent, editAmount);
            // Update local state
            const updatedComponents = studentFeeComponents.map(comp => 
                comp.id === editingComponent 
                    ? { ...comp, amount: parseFloat(editAmount) }
                    : comp
            );
            setAmounts(prev => ({ ...prev, [editingComponent]: parseFloat(editAmount) }));
            setEditingComponent(null);
            setEditAmount('');
            setMessage('Fee component updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Failed to update fee component:', error);
            setMessage('Failed to update fee component. Please try again.');
            setTimeout(() => setMessage(''), 3000);
        } finally {
            setLoading(false);
        }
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
    const assignedComponents = studentFeeComponents.map(sfc => {
        const comp = feeComponents.find(fc => fc.id === sfc.feeComponentId);
        return { ...sfc, name: comp?.name || 'Unknown Component' };
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">Manage Student Fee Components</h2>
                
                {message && (
                    <div className={`mb-4 p-3 rounded text-sm ${message.includes('successfully') ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'}`}>
                        {message}
                    </div>
                )}
                
                {/* Assigned Components Section */}
                <div className="mb-6">
                    <h3 className="text-md font-semibold mb-3 text-gray-900 dark:text-white">Currently Assigned Components</h3>
                    {assignedComponents.length === 0 ? (
                        <div className="text-gray-500 dark:text-gray-300 text-sm">No fee components assigned to this student.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                                <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th className="px-3 py-2">Component</th>
                                        <th className="px-3 py-2">Amount</th>
                                        <th className="px-3 py-2">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {assignedComponents.map(component => (
                                        <tr key={component.id} className="border-b border-gray-200 dark:border-gray-700">
                                            <td className="px-3 py-2 text-gray-900 dark:text-white">{component.name}</td>
                                            <td className="px-3 py-2">
                                                {editingComponent === component.id ? (
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        className="w-24 px-2 py-1 rounded border border-gray-300 dark:bg-gray-700 dark:text-white text-sm"
                                                        value={editAmount}
                                                        onChange={e => setEditAmount(e.target.value)}
                                                    />
                                                ) : (
                                                    <span className="text-gray-900 dark:text-white">₹{component.amount || 0}</span>
                                                )}
                                            </td>
                                            <td className="px-3 py-2">
                                                {editingComponent === component.id ? (
                                                    <div className="flex space-x-1">
                                                        <button
                                                            onClick={saveEdit}
                                                            disabled={loading}
                                                            className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                                                        >
                                                            {loading ? 'Saving...' : 'Save'}
                                                        </button>
                                                        <button
                                                            onClick={cancelEditing}
                                                            disabled={loading}
                                                            className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 disabled:opacity-50"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => startEditing(component)}
                                                        className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Available Components Section */}
                <div className="mb-6">
                    <h3 className="text-md font-semibold mb-3 text-gray-900 dark:text-white">Available Components to Assign</h3>
                    {availableComponents.length === 0 ? (
                        <div className="text-gray-500 dark:text-gray-300 text-sm">No additional fee components available.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                                <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th className="px-3 py-2">Select</th>
                                        <th className="px-3 py-2">Component</th>
                                        <th className="px-3 py-2">Default Amount</th>
                                        <th className="px-3 py-2">Custom Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {availableComponents.map(fc => (
                                        <tr key={fc.id} className="border-b border-gray-200 dark:border-gray-700">
                                            <td className="px-3 py-2">
                                                <input
                                                    type="checkbox"
                                                    checked={selected.includes(fc.id)}
                                                    onChange={() => toggleComponent(fc.id)}
                                                    className="form-checkbox h-4 w-4 text-blue-600"
                                                />
                                            </td>
                                            <td className="px-3 py-2 text-gray-900 dark:text-white">{fc.name}</td>
                                            <td className="px-3 py-2 text-gray-600 dark:text-gray-400">₹{fc.amount || 0}</td>
                                            <td className="px-3 py-2">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    className="w-24 px-2 py-1 rounded border border-gray-300 dark:bg-gray-700 dark:text-white text-sm"
                                                    value={amounts[fc.id] !== undefined ? amounts[fc.id] : fc.amount || ''}
                                                    onChange={e => handleAmountChange(fc.id, e.target.value)}
                                                    disabled={!selected.includes(fc.id)}
                                                    placeholder="Custom amount"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="flex justify-end space-x-2 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button 
                        className="px-4 py-2 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600" 
                        onClick={onClose} 
                        disabled={loading}
                    >
                        Close
                    </button>
                    {availableComponents.length > 0 && (
                        <button 
                            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50" 
                            onClick={handleSave} 
                            disabled={loading || selected.length === 0}
                        >
                            {loading ? 'Saving...' : 'Assign Selected Components'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
} 
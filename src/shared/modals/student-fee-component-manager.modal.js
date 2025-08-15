import { useEffect, useState } from 'react';
import { StudentService } from '../../services';

export default function StudentFeeComponentManagerModal({ 
    studentId, 
    feeComponents, 
    studentFeeComponents, 
    isOpen, 
    onClose, 
    onUpdate,
    excludedComponentIds = [] 
}) {
    const [selected, setSelected] = useState([]);
    const [amounts, setAmounts] = useState({});
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (isOpen) {
            const amtObj = {};
            feeComponents.forEach(item => {
                amtObj[item.id] = item.amount || 0;
            });

            setSelected(studentFeeComponents.map(item => item.feeComponentId));
            setAmounts(amtObj);
            setMessage('');
        }
    }, [isOpen, feeComponents, studentFeeComponents]);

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
        try {
            const currentIds = studentFeeComponents.map(item => item.feeComponentId);
            const toAssign = selected.filter(id => !currentIds.includes(id));
            const toUnassign = currentIds.filter(id => !selected.includes(id));

            // Unassign components first
            await Promise.all(
                toUnassign.map(id => StudentService.unassignFeeComponent(studentId, id))
            );

            // Then assign new components
            await Promise.all(
                toAssign.map(id => StudentService.assignFeeComponent(studentId, id, amounts[id]))
            );

            setMessage('Fee components updated successfully!');
            setTimeout(() => setMessage(''), 3000);
            
            if (onUpdate) {
                onUpdate();
            }
        } catch (error) {
            console.error('Failed to update fee components:', error);
            setMessage('Failed to update fee components. Please try again.');
            setTimeout(() => setMessage(''), 3000);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    // Filter out class-level fee components and already assigned components
    const availableComponents = feeComponents.filter(fc => 
        !excludedComponentIds.includes(fc.id) && 
        !studentFeeComponents.some(sfc => sfc.feeComponentId === fc.id)
    );

    const assignedComponents = studentFeeComponents.map(sfc => {
        const comp = feeComponents.find(fc => fc.id === sfc.feeComponentId);
        return { ...sfc, name: comp?.name || 'Unknown Component' };
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Student Fee Components</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {message && (
                    <div className={`mb-6 p-4 rounded-lg ${
                        message.includes('successfully') 
                            ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800' 
                            : 'bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
                    }`}>
                        {message}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Available Components */}
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Available Components</h3>
                        {availableComponents.length > 0 ? (
                            <div className="space-y-3">
                                {availableComponents.map((component) => (
                                    <div key={component.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900 dark:text-white">{component.name}</div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                {component.payFrequency} • Default: ₹{component.amount || 0}
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <input
                                                type="number"
                                                placeholder="Amount"
                                                value={amounts[component.id] || ''}
                                                onChange={(e) => handleAmountChange(component.id, e.target.value)}
                                                className="w-24 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white text-sm"
                                            />
                                            <button
                                                onClick={() => toggleComponent(component.id)}
                                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                                                    selected.includes(component.id)
                                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                        : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500'
                                                }`}
                                            >
                                                {selected.includes(component.id) ? 'Selected' : 'Select'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="text-lg font-medium">No available components</p>
                                <p className="text-sm">All fee components are already assigned to this student.</p>
                            </div>
                        )}
                    </div>

                    {/* Assigned Components */}
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Currently Assigned</h3>
                        {assignedComponents.length > 0 ? (
                            <div className="space-y-3">
                                {assignedComponents.map((component) => (
                                    <div key={component.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600">
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900 dark:text-white">{component.name}</div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                Amount: ₹{component.amount}
                                            </div>
                                        </div>
                                        {/* <button
                                            onClick={() => toggleComponent(component.feeComponentId)}
                                            
                                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors duration-200"
                                        >
                                            Remove
                                        </button> */}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                </svg>
                                <p className="text-lg font-medium">No assigned components</p>
                                <p className="text-sm">Select components from the left to assign them to this student.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors duration-200"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}

import { useState, useEffect, useRef } from "react";
import { useToaster } from "@/shared/contexts";
import { useSession } from "next-auth/react";

export default function EstimateReceiptLayoutConfiguration() {
    const { data: session } = useSession();
    const { showToaster } = useToaster();
    const [config, setConfig] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const defaultConfig = {
        cardHeight: 500,
        orgLogo: {
            enabled: true,
            width: 80,
            height: 80,
            logoUrl: '/images/logo.png'
        },
        orgName: {
            enabled: true,
            text: 'Nidhi Tech Labs',
            fontSize: 24,
            color: '#000000',
            width: 300,
            font: 'Default',
            align: 'left'
        },
        orgAddress: {
            enabled: true,
            text: 'Birgunj, Nepal',
            fontSize: 14,
            color: '#000000',
            width: 300,
            font: 'Default',
            align: 'left'
        },
        orgContact: {
            enabled: true,
            text: 'Phone: +977-51-123456',
            fontSize: 12,
            color: '#000000',
            width: 300,
            font: 'Default',
            align: 'left'
        },
        estimateTitle: {
            enabled: true,
            text: 'FEE ESTIMATE',
            fontSize: 20,
            color: '#000000',
            width: 400,
            font: 'Default',
            align: 'center'
        },
        estimateNumber: {
            enabled: true,
            text: 'EST-001',
            fontSize: 14,
            color: '#000000',
            width: 200,
            font: 'Default',
            align: 'right'
        },
        estimateDate: {
            enabled: true,
            text: new Date().toLocaleDateString(),
            fontSize: 14,
            color: '#000000',
            width: 200,
            font: 'Default',
            align: 'right'
        },
        studentInfo: {
            enabled: true,
            studentName: 'Student Name',
            className: 'Class Name',
            rollNo: 'Roll Number',
            fontSize: 14,
            color: '#000000',
            width: 300,
            font: 'Default',
            align: 'left'
        },
        customText: {
            enabled: false,
            text: 'Custom Text',
            fontSize: 12,
            color: '#000000',
            width: 400,
            font: 'Default',
            align: 'left'
        }
    };

    useEffect(() => {
        loadConfig();
    }, []);

    const loadConfig = async () => {
        try {
            // For now, use localStorage to avoid client-side server imports
            // TODO: Implement API call to get configuration
            const savedConfig = localStorage.getItem('estimateReceiptConfig');
            if (savedConfig) {
                const parsedConfig = JSON.parse(savedConfig);
                setConfig({ ...defaultConfig, ...parsedConfig });
            } else {
                setConfig({ ...defaultConfig });
            }
        } catch (error) {
            setConfig({ ...defaultConfig });
            showToaster("error", "Failed to load configuration");
        } finally {
            setIsLoading(false);
        }
    };

    const saveConfig = async () => {
        if (!config) return;

        setIsSaving(true);
        try {
            const configToSave = { ...config };
            delete configToSave.id;

            // For now, save to localStorage to avoid client-side server imports
            // TODO: Implement API call to save configuration
            localStorage.setItem('estimateReceiptConfig', JSON.stringify(configToSave));
            
            showToaster("success", "Configuration saved successfully!");
        } catch (error) {
            showToaster("error", "Failed to save configuration");
        } finally {
            setIsSaving(false);
        }
    };

    const updateField = (fieldType, property, value) => {
        setConfig(prev => ({
            ...prev,
            [fieldType]: {
                ...prev[fieldType],
                [property]: value
            }
        }));
    };

    const toggleField = (fieldType) => {
        setConfig(prev => ({
            ...prev,
            [fieldType]: {
                ...prev[fieldType],
                enabled: !prev[fieldType].enabled
            }
        }));
    };

    const addCustomText = () => {
        setConfig(prev => ({
            ...prev,
            customText: {
                ...prev.customText,
                enabled: true,
                text: 'New Custom Text'
            }
        }));
    };

    if (!session) return null;
    if (isLoading) return <div className="p-6">Loading...</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Estimate Receipt Layout Configuration</h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Customize the layout and design of estimate receipts for your organization. 
                    Drag and style header/footer fields. The fee details table is fixed in the middle.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Receipt Preview */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Receipt Preview</h3>
                    
                    <div 
                        className="bg-white border border-gray-300 rounded-lg p-6 shadow-sm mx-auto"
                        style={{ width: '600px', minHeight: `${config.cardHeight}px` }}
                    >
                        {/* Header Section */}
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-start gap-4">
                                {config.orgLogo.enabled && (
                                    <div className="flex-shrink-0">
                                        <img 
                                            src={config.orgLogo.logoUrl} 
                                            alt="Organization Logo"
                                            style={{ width: `${config.orgLogo.width}px`, height: `${config.orgLogo.height}px` }}
                                            className="object-contain"
                                        />
                                    </div>
                                )}
                                <div className="flex flex-col gap-2">
                                    {config.orgName.enabled && (
                                        <div 
                                            style={{
                                                fontSize: `${config.orgName.fontSize}px`,
                                                color: config.orgName.color,
                                                width: `${config.orgName.width}px`,
                                                textAlign: config.orgName.align,
                                                fontFamily: config.orgName.font === 'Default' ? 'Arial, sans-serif' : config.orgName.font
                                            }}
                                            className="font-bold"
                                        >
                                            {config.orgName.text}
                                        </div>
                                    )}
                                    {config.orgAddress.enabled && (
                                        <div 
                                            style={{
                                                fontSize: `${config.orgAddress.fontSize}px`,
                                                color: config.orgAddress.color,
                                                width: `${config.orgAddress.width}px`,
                                                textAlign: config.orgAddress.align,
                                                fontFamily: config.orgAddress.font === 'Default' ? 'Arial, sans-serif' : config.orgAddress.font
                                            }}
                                        >
                                            {config.orgAddress.text}
                                        </div>
                                    )}
                                    {config.orgContact.enabled && (
                                        <div 
                                            style={{
                                                fontSize: `${config.orgContact.fontSize}px`,
                                                color: config.orgContact.color,
                                                width: `${config.orgContact.width}px`,
                                                textAlign: config.orgContact.align,
                                                fontFamily: config.orgContact.font === 'Default' ? 'Arial, sans-serif' : config.orgContact.font
                                            }}
                                        >
                                            {config.orgContact.text}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-col gap-2 text-right">
                                {config.estimateNumber.enabled && (
                                    <div 
                                        style={{
                                            fontSize: `${config.estimateNumber.fontSize}px`,
                                            color: config.estimateNumber.color,
                                            width: `${config.estimateNumber.width}px`,
                                            textAlign: config.estimateNumber.align,
                                            fontFamily: config.estimateNumber.font === 'Default' ? 'Arial, sans-serif' : config.estimateNumber.font
                                        }}
                                    >
                                        <span className="font-semibold">Estimate No:</span> {config.estimateNumber.text}
                                    </div>
                                )}
                                {config.estimateDate.enabled && (
                                    <div 
                                        style={{
                                            fontSize: `${config.estimateDate.fontSize}px`,
                                            color: config.estimateDate.color,
                                            width: `${config.estimateDate.width}px`,
                                            textAlign: config.estimateDate.align,
                                            fontFamily: config.estimateDate.font === 'Default' ? 'Arial, sans-serif' : config.estimateDate.font
                                        }}
                                    >
                                        <span className="font-semibold">Date:</span> {config.estimateDate.text}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Title */}
                        {config.estimateTitle.enabled && (
                            <div 
                                style={{
                                    fontSize: `${config.estimateTitle.fontSize}px`,
                                    color: config.estimateTitle.color,
                                    width: `${config.estimateTitle.width}px`,
                                    textAlign: config.estimateTitle.align,
                                    fontFamily: config.estimateTitle.font === 'Default' ? 'Arial, sans-serif' : config.estimateTitle.font
                                }}
                                className="font-bold text-center mb-4"
                            >
                                {config.estimateTitle.text}
                            </div>
                        )}

                        {/* Student Information */}
                        {config.studentInfo.enabled && (
                            <div 
                                style={{
                                    fontSize: `${config.studentInfo.fontSize}px`,
                                    color: config.studentInfo.color,
                                    width: `${config.studentInfo.width}px`,
                                    textAlign: config.studentInfo.align,
                                    fontFamily: config.studentInfo.font === 'Default' ? 'Arial, sans-serif' : config.studentInfo.font
                                }}
                                className="mb-4"
                            >
                                <div><span className="font-semibold">Student:</span> {config.studentInfo.studentName}</div>
                                <div><span className="font-semibold">Class:</span> {config.studentInfo.className}</div>
                                <div><span className="font-semibold">Roll No:</span> {config.studentInfo.rollNo}</div>
                            </div>
                        )}

                        {/* Custom Text */}
                        {config.customText.enabled && (
                            <div 
                                style={{
                                    fontSize: `${config.customText.fontSize}px`,
                                    color: config.customText.color,
                                    width: `${config.customText.width}px`,
                                    textAlign: config.customText.align,
                                    fontFamily: config.customText.font === 'Default' ? 'Arial, sans-serif' : config.customText.font
                                }}
                                className="mb-4"
                            >
                                {config.customText.text}
                            </div>
                        )}

                        {/* Fee Details Table Placeholder */}
                        <div className="text-center text-gray-500 border-2 border-dashed border-gray-300 p-4">
                            <p>Payment Details Table</p>
                            <p className="text-sm">Drag to move vertically</p>
                        </div>
                    </div>
                </div>

                {/* Element Configuration */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Element Configuration</h3>
                    
                    <div className="space-y-6 max-h-96 overflow-y-auto">
                        {/* Organization Logo */}
                        <div className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="font-medium text-gray-900 dark:text-white">Org Logo</h4>
                                <input
                                    type="checkbox"
                                    checked={config.orgLogo.enabled}
                                    onChange={() => toggleField('orgLogo')}
                                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                                />
                            </div>
                            {config.orgLogo.enabled && (
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-sm text-gray-700 dark:text-gray-300">Width: {config.orgLogo.width}px</label>
                                        <input
                                            type="range"
                                            min="40"
                                            max="200"
                                            value={config.orgLogo.width}
                                            onChange={(e) => updateField('orgLogo', 'width', parseInt(e.target.value))}
                                            className="w-full"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-700 dark:text-gray-300">Height: {config.orgLogo.height}px</label>
                                        <input
                                            type="range"
                                            min="40"
                                            max="200"
                                            value={config.orgLogo.height}
                                            onChange={(e) => updateField('orgLogo', 'height', parseInt(e.target.value))}
                                            className="w-full"
                                        />
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        Size: {config.orgLogo.width}x{config.orgLogo.height}px
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Organization Name */}
                        <div className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="font-medium text-gray-900 dark:text-white">Org Name</h4>
                                <input
                                    type="checkbox"
                                    checked={config.orgName.enabled}
                                    onChange={() => toggleField('orgName')}
                                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                                />
                            </div>
                            {config.orgName.enabled && (
                                <div className="space-y-3">
                                    <input
                                        type="text"
                                        value={config.orgName.text}
                                        onChange={(e) => updateField('orgName', 'text', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        placeholder="Organization Name"
                                    />
                                    <div>
                                        <label className="block text-sm text-gray-700 dark:text-gray-300">Font Size: {config.orgName.fontSize}px</label>
                                        <input
                                            type="range"
                                            min="12"
                                            max="48"
                                            value={config.orgName.fontSize}
                                            onChange={(e) => updateField('orgName', 'fontSize', parseInt(e.target.value))}
                                            className="w-full"
                                        />
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <label className="text-sm text-gray-700 dark:text-gray-300">Color:</label>
                                        <input
                                            type="color"
                                            value={config.orgName.color}
                                            onChange={(e) => updateField('orgName', 'color', e.target.value)}
                                            className="w-8 h-8 border border-gray-300 rounded"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-700 dark:text-gray-300">Width: {config.orgName.width}px</label>
                                        <input
                                            type="range"
                                            min="100"
                                            max="500"
                                            value={config.orgName.width}
                                            onChange={(e) => updateField('orgName', 'width', parseInt(e.target.value))}
                                            className="w-full"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <select
                                            value={config.orgName.font}
                                            onChange={(e) => updateField('orgName', 'font', e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-md"
                                        >
                                            <option value="Default">Default</option>
                                            <option value="Arial">Arial</option>
                                            <option value="Times New Roman">Times New Roman</option>
                                            <option value="Helvetica">Helvetica</option>
                                        </select>
                                        <select
                                            value={config.orgName.align}
                                            onChange={(e) => updateField('orgName', 'align', e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-md"
                                        >
                                            <option value="left">Left</option>
                                            <option value="center">Center</option>
                                            <option value="right">Right</option>
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Organization Address */}
                        <div className="border rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="font-medium text-gray-900 dark:text-white">Org Address</h4>
                                <input
                                    type="checkbox"
                                    checked={config.orgAddress.enabled}
                                    onChange={() => toggleField('orgAddress')}
                                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                                />
                            </div>
                            {config.orgAddress.enabled && (
                                <div className="space-y-3">
                                    <input
                                        type="text"
                                        value={config.orgAddress.text}
                                        onChange={(e) => updateField('orgAddress', 'text', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                        placeholder="Organization Address"
                                    />
                                    <div>
                                        <label className="block text-sm text-gray-700 dark:text-gray-300">Font Size: {config.orgAddress.fontSize}px</label>
                                        <input
                                            type="range"
                                            min="10"
                                            max="24"
                                            value={config.orgAddress.fontSize}
                                            onChange={(e) => updateField('orgAddress', 'fontSize', parseInt(e.target.value))}
                                            className="w-full"
                                        />
                                    </div>
                                    {/* Similar controls for color, width, font, align */}
                                </div>
                            )}
                        </div>

                        {/* Add more field configurations here */}
                    </div>
                </div>
            </div>

            {/* Card Controls */}
            <div className="mt-6 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Card Controls</h3>
                
                <div className="flex flex-wrap gap-4 items-center">
                    <button
                        onClick={addCustomText}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
                    >
                        Add Custom Text
                    </button>
                    
                    <div className="flex items-center space-x-2">
                        <label className="text-sm text-gray-700 dark:text-gray-300">Card Height: {config.cardHeight}px</label>
                        <input
                            type="range"
                            min="400"
                            max="800"
                            value={config.cardHeight}
                            onChange={(e) => setConfig(prev => ({ ...prev, cardHeight: parseInt(e.target.value) }))}
                            className="w-32"
                        />
                    </div>

                    <button
                        onClick={saveConfig}
                        disabled={isSaving}
                        className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-lg"
                    >
                        {isSaving ? 'Saving...' : 'Save Configuration'}
                    </button>
                </div>
            </div>
        </div>
    );
}

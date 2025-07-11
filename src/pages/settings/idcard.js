import { useEffect, useRef, useState } from 'react';
import IdCardConfigService from '@/services/idcard-config.service';
import OrgService from '@/services/org.service';

const defaultConfig = {
    orientation: 'landscape',
    front: [
        { key: 'orgName', label: 'Org Name', x: 20, y: 20, fontSize: 16, color: '#222', align: 'left', font: 'inherit', show: true, rotation: 0 },
        { key: 'orgAddress', label: 'Org Address', x: 20, y: 40, fontSize: 10, color: '#555', align: 'left', font: 'inherit', show: true, rotation: 0 },
        { key: 'studentName', label: 'Student Name', x: 20, y: 80, fontSize: 14, color: '#222', align: 'left', font: 'inherit', show: true, rotation: 0 },
        { key: 'class', label: 'Class', x: 20, y: 110, fontSize: 12, color: '#222', align: 'left', font: 'inherit', show: true, rotation: 0 },
        { key: 'rollNo', label: 'Roll Number', x: 20, y: 130, fontSize: 12, color: '#222', align: 'left', font: 'inherit', show: true, rotation: 0 },
        { key: 'photo', label: 'Photo', x: 220, y: 40, width: 80, height: 80, show: true, rotation: 0 },
        { key: 'logo', label: 'Org Logo', x: 20, y: 60, width: 40, height: 40, show: true, rotation: 0 },
    ],
    back: [
        { key: 'orgName', label: 'Org Name', x: 20, y: 20, fontSize: 16, color: '#222', align: 'left', font: 'inherit', show: true, rotation: 0 },
        { key: 'orgAddress', label: 'Org Address', x: 20, y: 40, fontSize: 10, color: '#555', align: 'left', font: 'inherit', show: true, rotation: 0 },
        { key: 'studentName', label: 'Student Name', x: 20, y: 80, fontSize: 14, color: '#222', align: 'left', font: 'inherit', show: false, rotation: 0 },
        { key: 'class', label: 'Class', x: 20, y: 110, fontSize: 12, color: '#222', align: 'left', font: 'inherit', show: false, rotation: 0 },
        { key: 'rollNo', label: 'Roll Number', x: 20, y: 130, fontSize: 12, color: '#222', align: 'left', font: 'inherit', show: false, rotation: 0 },
        { key: 'photo', label: 'Photo', x: 220, y: 40, width: 80, height: 80, show: false, rotation: 0 },
        { key: 'logo', label: 'Org Logo', x: 20, y: 60, width: 40, height: 40, show: false, rotation: 0 },
    ],
};

function getNewCustomTextKey(elements) {
    let idx = 1;
    while (elements.some(f => f.key === `customText${idx}`)) idx++;
    return `customText${idx}`;
}

export default function IdCardSettings() {
    const [config, setConfig] = useState(defaultConfig);
    const [selectedElement, setSelectedElement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [orgDetails, setOrgDetails] = useState(null);
    const dragRef = useRef(null);
    const dragOffset = useRef({ x: 0, y: 0 });
    const resizeRef = useRef(null);
    const resizeStart = useRef({ x: 0, y: 0, width: 0, height: 0 });
    // Add state for active side (front/back)
    const [activeSide, setActiveSide] = useState('front');
    // Add state for ruler guides
    const [rulerGuides, setRulerGuides] = useState({ horizontal: null, vertical: null });
    const [isDragging, setIsDragging] = useState(false);
    // 1. Add a constant for card padding
    const CARD_PADDING = 16;
    const [resizingWidthIdx, setResizingWidthIdx] = useState(null);

    useEffect(() => {
        IdCardConfigService.getConfigAsync().then(data => {
            if (data && data.config) {
                const parsed = typeof data.config === 'string' ? JSON.parse(data.config) : data.config;
                setConfig(parsed);
            }
            setLoading(false);
        }).catch(() => setLoading(false));

        // Fetch org details for logo
        OrgService.getOrgAsync().then(setOrgDetails).catch(() => setOrgDetails(null));
    }, []);

    useEffect(() => {
        if (!loading) {
            IdCardConfigService.saveConfigAsync(config);
        }
    }, [config, loading]);

    // Mouse-based drag for smoother movement
    const handleMouseDown = (idx, e) => {
        setSelectedElement(idx);
        dragRef.current = idx;
        setIsDragging(true);
        const currentElements = activeSide === 'front' ? config.front : config.back;
        dragOffset.current = {
            x: e.clientX - currentElements[idx].x,
            y: e.clientY - currentElements[idx].y
        };
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    // Function to calculate ruler guides
    const calculateRulerGuides = (currentX, currentY, currentElement) => {
        const currentElements = activeSide === 'front' ? config.front : config.back;
        const snapThreshold = 10; // pixels within which to snap
        let horizontalGuide = null;
        let verticalGuide = null;

        currentElements.forEach((el, idx) => {
            if (idx === currentElement) return; // Skip the element being dragged

            // Check horizontal alignment (top, center, bottom)
            if (Math.abs(currentY - el.y) < snapThreshold) {
                horizontalGuide = el.y;
            } else if (el.height && Math.abs(currentY - (el.y + el.height / 2)) < snapThreshold) {
                horizontalGuide = el.y + el.height / 2;
            } else if (el.height && Math.abs(currentY - (el.y + el.height)) < snapThreshold) {
                horizontalGuide = el.y + el.height;
            }

            // Check vertical alignment (left, center, right)
            if (Math.abs(currentX - el.x) < snapThreshold) {
                verticalGuide = el.x;
            } else if (el.width && Math.abs(currentX - (el.x + el.width / 2)) < snapThreshold) {
                verticalGuide = el.x + el.width / 2;
            } else if (el.width && Math.abs(currentX - (el.x + el.width)) < snapThreshold) {
                verticalGuide = el.x + el.width;
            }
        });

        return { horizontal: horizontalGuide, vertical: verticalGuide };
    };

    const handleMouseMove = (e) => {
        if (dragRef.current !== null) {
            const cardWidth = config.orientation === 'landscape' ? 336 : 212;
            const cardHeight = config.orientation === 'landscape' ? 212 : 336;
            const currentElements = activeSide === 'front' ? config.front : config.back;
            const el = currentElements[dragRef.current];
            const elWidth = el.width || 120;
            const elHeight = el.height || 24;
            let newX = e.clientX - dragOffset.current.x;
            let newY = e.clientY - dragOffset.current.y;
            // Clamp to padding
            newX = Math.max(CARD_PADDING, Math.min(newX, cardWidth - CARD_PADDING - elWidth));
            newY = Math.max(CARD_PADDING, Math.min(newY, cardHeight - CARD_PADDING - elHeight));
            
            // Calculate ruler guides
            const guides = calculateRulerGuides(newX, newY, dragRef.current);
            setRulerGuides(guides);

            setConfig(prev => {
                if (activeSide === 'front') {
                    const newFront = [...prev.front];
                    newFront[dragRef.current] = {
                        ...newFront[dragRef.current],
                        x: newX,
                        y: newY
                    };
                    return { ...prev, front: newFront };
                } else {
                    const newBack = [...(prev.back || [])];
                    newBack[dragRef.current] = {
                        ...newBack[dragRef.current],
                        x: newX,
                        y: newY
                    };
                    return { ...prev, back: newBack };
                }
            });
        }
    };
    const handleMouseUp = () => {
        dragRef.current = null;
        setSelectedElement(null);
        setIsDragging(false);
        setRulerGuides({ horizontal: null, vertical: null });
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    };

    // Resize logic for photo and custom fields
    const handleResizeMouseDown = (idx, e) => {
        e.stopPropagation();
        resizeRef.current = idx;
        const currentElements = activeSide === 'front' ? config.front : config.back;
        resizeStart.current = {
            x: e.clientX,
            y: e.clientY,
            width: currentElements[idx].width,
            height: currentElements[idx].height
        };
        document.addEventListener('mousemove', handleResizeMouseMove);
        document.addEventListener('mouseup', handleResizeMouseUp);
    };
    const handleResizeMouseMove = (e) => {
        if (resizeRef.current !== null) {
            setConfig(prev => {
                if (activeSide === 'front') {
                    const newFront = [...prev.front];
                    const dx = e.clientX - resizeStart.current.x;
                    const dy = e.clientY - resizeStart.current.y;
                    newFront[resizeRef.current] = {
                        ...newFront[resizeRef.current],
                        width: Math.max(20, resizeStart.current.width + dx),
                        height: Math.max(20, resizeStart.current.height + dy)
                    };
                    return { ...prev, front: newFront };
                } else {
                    const newBack = [...(prev.back || [])];
                    const dx = e.clientX - resizeStart.current.x;
                    const dy = e.clientY - resizeStart.current.y;
                    newBack[resizeRef.current] = {
                        ...newBack[resizeRef.current],
                        width: Math.max(20, resizeStart.current.width + dx),
                        height: Math.max(20, resizeStart.current.height + dy)
                    };
                    return { ...prev, back: newBack };
                }
            });
        }
    };
    const handleResizeMouseUp = () => {
        resizeRef.current = null;
        document.removeEventListener('mousemove', handleResizeMouseMove);
        document.removeEventListener('mouseup', handleResizeMouseUp);
    };

    // Font, color, align, rotation, show, etc.
    const handleFontSizeChange = (idx, value, side) => {
        if (side === 'front') {
            setConfig(prev => {
                const newFront = [...prev.front];
                newFront[idx] = { ...newFront[idx], fontSize: value };
                return { ...prev, front: newFront };
            });
        } else {
            setConfig(prev => {
                const newBack = [...(prev.back || [])];
                newBack[idx] = { ...newBack[idx], fontSize: value };
                return { ...prev, back: newBack };
            });
        }
    };
    const handleColorChange = (idx, value, side) => {
        if (side === 'front') {
            setConfig(prev => {
                const newFront = [...prev.front];
                newFront[idx] = { ...newFront[idx], color: value };
                return { ...prev, front: newFront };
            });
        } else {
            setConfig(prev => {
                const newBack = [...(prev.back || [])];
                newBack[idx] = { ...newBack[idx], color: value };
                return { ...prev, back: newBack };
            });
        }
    };
    const handleFontChange = (idx, value, side) => {
        if (side === 'front') {
            setConfig(prev => {
                const newFront = [...prev.front];
                newFront[idx] = { ...newFront[idx], font: value };
                return { ...prev, front: newFront };
            });
        } else {
            setConfig(prev => {
                const newBack = [...(prev.back || [])];
                newBack[idx] = { ...newBack[idx], font: value };
                return { ...prev, back: newBack };
            });
        }
    };
    const handleAlignChange = (idx, value, side) => {
        if (side === 'front') {
            setConfig(prev => {
                const newFront = [...prev.front];
                newFront[idx] = { ...newFront[idx], align: value };
                return { ...prev, front: newFront };
            });
        } else {
            setConfig(prev => {
                const newBack = [...(prev.back || [])];
                newBack[idx] = { ...newBack[idx], align: value };
                return { ...prev, back: newBack };
            });
        }
    };
    const handleRotationChange = (idx, value, side) => {
        if (side === 'front') {
            setConfig(prev => {
                const newFront = [...prev.front];
                newFront[idx] = { ...newFront[idx], rotation: value };
                return { ...prev, front: newFront };
            });
        } else {
            setConfig(prev => {
                const newBack = [...(prev.back || [])];
                newBack[idx] = { ...newBack[idx], rotation: value };
                return { ...prev, back: newBack };
            });
        }
    };
    const handleShowToggle = (idx, side) => {
        if (side === 'front') {
            setConfig(prev => {
                const newFront = [...prev.front];
                newFront[idx] = { ...newFront[idx], show: !newFront[idx].show };
                return { ...prev, front: newFront };
            });
        } else {
            setConfig(prev => {
                const newBack = [...(prev.back || [])];
                newBack[idx] = { ...newBack[idx], show: !newBack[idx].show };
                return { ...prev, back: newBack };
            });
        }
    };
    const handleOrientationChange = (orientation) => {
        setConfig(prev => ({ ...prev, orientation }));
    };
    const handleCustomFieldLabelChange = (idx, value) => {
        setConfig(prev => {
            const newFront = [...prev.front];
            newFront[idx] = { ...newFront[idx], label: value };
            return { ...prev, front: newFront };
        });
    };
    const handleCustomFieldRemove = (idx) => {
        setConfig(prev => {
            const newFront = prev.front.filter((_, i) => i !== idx);
            return { ...prev, front: newFront };
        });
    };
    const handleAddCustomField = () => {
        setConfig(prev => ({
            ...prev,
            front: [
                ...prev.front,
                {
                    key: getNewCustomTextKey(prev.front),
                    label: 'Custom Field',
                    x: 40,
                    y: 160,
                    fontSize: 12,
                    color: '#222',
                    align: 'left',
                    font: 'inherit',
                    show: true,
                    rotation: 0,
                    width: 80,
                    height: 24
                }
            ]
        }));
    };
    const handleSave = async () => {
        await IdCardConfigService.saveConfigAsync(config);
        alert('ID Card configuration saved!');
    };

    // Add handlers for back view elements
    const handleAddCustomText = (side) => {
        if (side === 'front') {
            setConfig(prev => ({
                ...prev,
                front: [
                    ...prev.front,
                    {
                        key: getNewCustomTextKey(prev.front),
                        label: 'Custom Text',
                        x: 40,
                        y: 160,
                        fontSize: 12,
                        color: '#222',
                        align: 'left',
                        font: 'inherit',
                        show: true,
                        rotation: 0,
                        width: 80,
                        height: 24
                    }
                ]
            }));
        } else {
            setConfig(prev => ({
                ...prev,
                back: [
                    ...prev.back,
                    {
                        key: getNewCustomTextKey(prev.back || []),
                        label: 'Custom Text',
                        x: 40,
                        y: 40,
                        fontSize: 12,
                        color: '#222',
                        align: 'left',
                        font: 'inherit',
                        show: true,
                        rotation: 0,
                        width: 80,
                        height: 24
                    }
                ]
            }));
        }
    };
    const handleCustomTextLabelChange = (idx, value, side) => {
        if (side === 'front') {
            setConfig(prev => {
                const newFront = [...prev.front];
                newFront[idx] = { ...newFront[idx], label: value };
                return { ...prev, front: newFront };
            });
        } else {
            setConfig(prev => {
                const newBack = [...(prev.back || [])];
                newBack[idx] = { ...newBack[idx], label: value };
                return { ...prev, back: newBack };
            });
        }
    };
    const handleCustomTextRemove = (idx, side) => {
        if (side === 'front') {
            setConfig(prev => {
                const newFront = prev.front.filter((_, i) => i !== idx);
                return { ...prev, front: newFront };
            });
        } else {
            setConfig(prev => {
                const newBack = (prev.back || []).filter((_, i) => i !== idx);
                return { ...prev, back: newBack };
            });
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;

    // Preview modal
    const PreviewModal = () => (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-2xl mx-4 relative border border-gray-200 dark:border-gray-700">
                <button 
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors duration-200" 
                    onClick={() => setPreviewOpen(false)}
                >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
                <div className="mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">ID Card Preview</h3>
                    <p className="text-gray-600 dark:text-gray-400">Preview how your ID card will look with the current configuration</p>
                </div>
                <div className="flex justify-center mb-6">
                    <div
                        className="relative border-2 border-gray-300 dark:border-gray-600 bg-white rounded-lg shadow-lg overflow-hidden"
                        style={config.orientation === 'landscape' ? { width: 336, height: 212 } : { width: 212, height: 336 }}
                    >
                        {(activeSide === 'front' ? config.front : config.back).map((el, idx) => el.show && (
                            <div
                                key={el.key}
                                style={{
                                    position: 'absolute',
                                    left: (el.x), // x/y are already relative to the card, so padding is handled by container
                                    top: (el.y),
                                    fontSize: (typeof el.fontSize === 'number' ? el.fontSize : parseInt(el.fontSize, 10)),
                                    color: el.color,
                                    fontFamily: el.font,
                                    // For text elements, apply width and textAlign
                                    width: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? (el.width || 120) : (el.key === 'photo' || el.key === 'logo' || el.key.startsWith('customText') ? el.width : 'auto'),
                                    height: (el.key === 'photo' || el.key === 'logo' || el.key.startsWith('customText')) ? el.height : 'auto',
                                    textAlign: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? el.align : undefined,
                                    transform: `rotate(${el.rotation || 0}deg)`,
                                    cursor: 'move',
                                    zIndex: selectedElement === idx ? 2 : 1,
                                    background: (resizingWidthIdx === idx && el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? '#dbeafe' : (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText') ? 'rgba(255,255,255,0.9)' : 'none'),
                                    userSelect: 'none',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? (el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start') : 'center',
                                    borderRadius: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? 2 : (selectedElement === idx ? '4px' : '0'),
                                    border: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? '1px dashed #d1d5db' : (selectedElement === idx ? '2px dashed #8b5cf6' : 'none'),
                                }}
                            >

                                {el.key === 'photo' ? (
                                    <div style={{ width: el.width, height: el.height, background: '#f3f4f6', borderRadius: 4, border: '1px solid #d1d5db', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                                        <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                            <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                                        </svg>
                                        <div
                                            style={{
                                                position: 'absolute',
                                                right: -8,
                                                bottom: -8,
                                                width: 16,
                                                height: 16,
                                                background: '#3b82f6',
                                                border: '2px solid #fff',
                                                borderRadius: 8,
                                                cursor: 'nwse-resize',
                                                zIndex: 3
                                            }}
                                        />
                                    </div>
                                ) : el.key === 'logo' ? (
                                    <div style={{ width: el.width, height: el.height, background: '#f9fafb', borderRadius: 4, border: '1px solid #d1d5db', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                                        {orgDetails?.logoUrl ? (
                                            <img src={orgDetails.logoUrl} alt="Org Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                        ) : (
                                            <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                                                <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.28.282a.75.75 0 1 1-1.06-1.06l.282-.282-1.94-1.939a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                        <div
                                            style={{
                                                position: 'absolute',
                                                right: -8,
                                                bottom: -8,
                                                width: 16,
                                                height: 16,
                                                background: '#3b82f6',
                                                border: '2px solid #fff',
                                                borderRadius: 8,
                                                cursor: 'nwse-resize',
                                                zIndex: 3
                                            }}
                                        />
                                    </div>
                                ) : el.key.startsWith('customText') ? (
                                    <div style={{ width: el.width, height: el.height, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(59, 130, 246, 0.1)', borderRadius: 4, padding: '4px 8px' }}>
                                        {el.label}
                                        <div
                                            style={{
                                                position: 'absolute',
                                                right: -8,
                                                bottom: -8,
                                                width: 16,
                                                height: 16,
                                                background: '#3b82f6',
                                                border: '2px solid #fff',
                                                borderRadius: 8,
                                                cursor: 'nwse-resize',
                                                zIndex: 3
                                            }}
                                        />
                                    </div>
                                ) : (
                                    <span className="px-2 py-1">{el.label}</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex justify-center space-x-4">
                    <button 
                        onClick={() => setPreviewOpen(false)} 
                        className="px-6 py-2 bg-gray-600 text-white rounded-lg shadow-md hover:bg-gray-700 focus:ring-4 focus:ring-gray-300 transition-all duration-200 font-medium"
                    >
                        Close Preview
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 py-8 antialiased md:py-12">
            <div className="mx-auto max-w-7xl px-4 2xl:px-0">
                <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/30 dark:border-white/10 mb-8">
                    <div className="p-8">
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">ID Card Layout Configuration</h1>
                            <p className="text-gray-600 dark:text-gray-400">Customize the layout and design of student ID cards for your organization</p>
                        </div>
                        
                        {/* View Toggle - Moved to top */}
                        <div className="mb-8 flex justify-center">
                            <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
                                <button
                                    onClick={() => setActiveSide('front')}
                                    className={`px-8 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
                                        activeSide === 'front'
                                            ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-md'
                                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                    }`}
                                >
                                    <div className="flex items-center space-x-2">
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                        </svg>
                                        <span>Front View</span>
                                    </div>
                                </button>
                                <button
                                    onClick={() => setActiveSide('back')}
                                    className={`px-8 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
                                        activeSide === 'back'
                                            ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-md'
                                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                    }`}
                                >
                                    <div className="flex items-center space-x-2">
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                        </svg>
                                        <span>Back View</span>
                                    </div>
                                </button>
                            </div>
                        </div>

                        <div className="grid gap-8 md:grid-cols-5">
                            {/* ID Card Preview */}
                            <div className="order-1 md:col-span-3">
                                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                                    <div className="mb-4">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Card Preview</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Drag elements to reposition, resize images, and customize styling
                                            {isDragging && (
                                                <span className="ml-2 inline-flex items-center px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full">
                                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                                    </svg>
                                                    Ruler guides active
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                    
                                    <div className="flex justify-center">
                                        <div
                                            className="relative border-2 border-gray-300 dark:border-gray-600 bg-white rounded-lg shadow-lg overflow-hidden"
                                            style={config.orientation === 'landscape' ? { width: 336, height: 212, padding: CARD_PADDING, boxSizing: 'border-box' } : { width: 212, height: 336, padding: CARD_PADDING, boxSizing: 'border-box' }}
                                        >
                                            {/* Ruler Guides - Only show when dragging */}
                                            {isDragging && (
                                                <>
                                                    {/* Horizontal Guide */}
                                                    {rulerGuides.horizontal !== null && (
                                                        <div
                                                            className="absolute left-0 right-0 z-10 pointer-events-none"
                                                            style={{
                                                                top: rulerGuides.horizontal,
                                                                height: 1,
                                                                background: 'linear-gradient(to right, transparent 0%, #8b5cf6 20%, #8b5cf6 80%, transparent 100%)',
                                                                boxShadow: '0 0 4px rgba(139, 92, 246, 0.5)'
                                                            }}
                                                        />
                                                    )}
                                                    {/* Vertical Guide */}
                                                    {rulerGuides.vertical !== null && (
                                                        <div
                                                            className="absolute top-0 bottom-0 z-10 pointer-events-none"
                                                            style={{
                                                                left: rulerGuides.vertical,
                                                                width: 1,
                                                                background: 'linear-gradient(to bottom, transparent 0%, #8b5cf6 20%, #8b5cf6 80%, transparent 100%)',
                                                                boxShadow: '0 0 4px rgba(139, 92, 246, 0.5)'
                                                            }}
                                                        />
                                                    )}
                                                </>
                                            )}
                                            
                                            {(activeSide === 'front' ? config.front : config.back).map((el, idx) => el.show && (
                                                <div
                                                    key={el.key}
                                                    style={{
                                                        position: 'absolute',
                                                        left: (el.x), // x/y are already relative to the card, so padding is handled by container
                                                        top: (el.y),
                                                        fontSize: (typeof el.fontSize === 'number' ? el.fontSize : parseInt(el.fontSize, 10)),
                                                        color: el.color,
                                                        fontFamily: el.font,
                                                        // For text elements, apply width and textAlign
                                                        width: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? (el.width || 120) : (el.key === 'photo' || el.key === 'logo' || el.key.startsWith('customText') ? el.width : 'auto'),
                                                        height: (el.key === 'photo' || el.key === 'logo' || el.key.startsWith('customText')) ? el.height : 'auto',
                                                        textAlign: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? el.align : undefined,
                                                        transform: `rotate(${el.rotation || 0}deg)`,
                                                        cursor: 'move',
                                                        zIndex: selectedElement === idx ? 2 : 1,
                                                        background: (resizingWidthIdx === idx && el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? '#dbeafe' : (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText') ? 'rgba(255,255,255,0.9)' : 'none'),
                                                        userSelect: 'none',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? (el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start') : 'center',
                                                        borderRadius: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? 2 : (selectedElement === idx ? '4px' : '0'),
                                                        border: (el.key !== 'photo' && el.key !== 'logo' && !el.key.startsWith('customText')) ? '1px dashed #d1d5db' : (selectedElement === idx ? '2px dashed #8b5cf6' : 'none'),
                                                    }}
                                                    onMouseDown={e => handleMouseDown(idx, e)}
                                                    onClick={() => setSelectedElement(idx)}
                                                >
                                                    {/* Position indicator when dragging */}
                                                    {isDragging && selectedElement === idx && (
                                                        <div
                                                            className="absolute -top-8 -left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded shadow-lg pointer-events-none z-20"
                                                            style={{
                                                                transform: 'translateX(-50%)'
                                                            }}
                                                        >
                                                            {Math.round(el.x)}, {Math.round(el.y)}
                                                        </div>
                                                    )}
                                                    
                                                    {el.key === 'photo' ? (
                                                        <div style={{ width: el.width, height: el.height, background: '#f3f4f6', borderRadius: 4, border: '1px solid #d1d5db', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                                                            <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                                                <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                                                            </svg>
                                                            <div
                                                                style={{
                                                                    position: 'absolute',
                                                                    right: -8,
                                                                    bottom: -8,
                                                                    width: 16,
                                                                    height: 16,
                                                                    background: '#3b82f6',
                                                                    border: '2px solid #fff',
                                                                    borderRadius: 8,
                                                                    cursor: 'nwse-resize',
                                                                    zIndex: 3
                                                                }}
                                                                onMouseDown={e => handleResizeMouseDown(idx, e)}
                                                            />
                                                        </div>
                                                    ) : el.key === 'logo' ? (
                                                        <div style={{ width: el.width, height: el.height, background: '#f9fafb', borderRadius: 4, border: '1px solid #d1d5db', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                                                            {orgDetails?.logoUrl ? (
                                                                <img src={orgDetails.logoUrl} alt="Org Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                            ) : (
                                                                <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                                                                    <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.28.282a.75.75 0 1 1-1.06-1.06l.282-.282-1.94-1.939a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
                                                                </svg>
                                                            )}
                                                            <div
                                                                style={{
                                                                    position: 'absolute',
                                                                    right: -8,
                                                                    bottom: -8,
                                                                    width: 16,
                                                                    height: 16,
                                                                    background: '#3b82f6',
                                                                    border: '2px solid #fff',
                                                                    borderRadius: 8,
                                                                    cursor: 'nwse-resize',
                                                                    zIndex: 3
                                                                }}
                                                                onMouseDown={e => handleResizeMouseDown(idx, e)}
                                                            />
                                                        </div>
                                                    ) : el.key.startsWith('customText') ? (
                                                        <div style={{ width: el.width, height: el.height, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(59, 130, 246, 0.1)', borderRadius: 4, padding: '4px 8px' }}>
                                                            {el.label}
                                                            <div
                                                                style={{
                                                                    position: 'absolute',
                                                                    right: -8,
                                                                    bottom: -8,
                                                                    width: 16,
                                                                    height: 16,
                                                                    background: '#3b82f6',
                                                                    border: '2px solid #fff',
                                                                    borderRadius: 8,
                                                                    cursor: 'nwse-resize',
                                                                    zIndex: 3
                                                                }}
                                                                onMouseDown={e => handleResizeMouseDown(idx, e)}
                                                            />
                                                        </div>
                                                    ) : (
                                                        <span className="px-2 py-1">{el.label}</span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="mt-6 flex flex-wrap gap-3">
                                        <button 
                                            onClick={() => handleAddCustomText(activeSide)} 
                                            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg shadow-md hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 transition-all duration-200 text-sm font-medium"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                                            </svg>
                                            Add Custom Text
                                        </button>
                                        <button 
                                            onClick={() => setPreviewOpen(true)} 
                                            className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg shadow-md hover:bg-gray-700 focus:ring-4 focus:ring-gray-300 transition-all duration-200 text-sm font-medium"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                            </svg>
                                            Preview
                                        </button>
                                        <button 
                                            onClick={handleSave} 
                                            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700 focus:ring-4 focus:ring-green-300 transition-all duration-200 text-sm font-medium"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                            Save Configuration
                                        </button>
                                    </div>

                                    {/* Layout Settings - Moved below card preview */}
                                    <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Layout Settings</h4>
                                        <div className="flex space-x-4">
                                            <label className="inline-flex items-center">
                                                <input type="radio" name="orientation" value="landscape" checked={config.orientation === 'landscape'} onChange={() => handleOrientationChange('landscape')} className="mr-2 text-primary-600 focus:ring-primary-500" />
                                                <span className="text-sm text-gray-700 dark:text-gray-300">Landscape</span>
                                            </label>
                                            <label className="inline-flex items-center">
                                                <input type="radio" name="orientation" value="portrait" checked={config.orientation === 'portrait'} onChange={() => handleOrientationChange('portrait')} className="mr-2 text-primary-600 focus:ring-primary-500" />
                                                <span className="text-sm text-gray-700 dark:text-gray-300">Portrait</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* All Element Controls in One Panel */}
                            <div className="order-2 md:col-span-2">
                                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
                                    <div className="mb-6">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Element Controls</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Configure visibility, styling, and positioning of all elements</p>
                                    </div>
                                    <div className="flex flex-col gap-4 overflow-y-auto" style={{ maxHeight: '70vh' }}>
                                        {(activeSide === 'front' ? config.front : config.back).map((el, idx) => (
                                            <div key={el.key} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center space-x-2">
                                                        <input 
                                                            type="checkbox" 
                                                            checked={el.show} 
                                                            onChange={() => handleShowToggle(idx, activeSide)}
                                                            className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                        />
                                                        <span className="text-sm font-medium text-gray-900 dark:text-white">{el.label}</span>
                                                    </div>
                                                    {el.key.startsWith('customText') && (
                                                        <button 
                                                            onClick={() => handleCustomTextRemove(idx, activeSide)} 
                                                            className="text-red-500 hover:text-red-700 text-sm"
                                                        >
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                            </svg>
                                                        </button>
                                                    )}
                                                </div>
                                                
                                                {el.key.startsWith('customText') && (
                                                    <div className="mb-3">
                                                        <input 
                                                            type="text" 
                                                            value={el.label} 
                                                            onChange={e => handleCustomTextLabelChange(idx, e.target.value, activeSide)} 
                                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                                            placeholder="Custom text label"
                                                        />
                                                    </div>
                                                )}
                                                
                                                {el.key !== 'logo' && el.key !== 'photo' && (
                                                    <div className="space-y-3">
                                                        <div>
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Font Size: {el.fontSize}px</label>
                                                            <div className="relative">
                                                                <input 
                                                                    type="range" 
                                                                    min={8} 
                                                                    max={32} 
                                                                    value={el.fontSize} 
                                                                    onChange={e => handleFontSizeChange(idx, parseInt(e.target.value), activeSide)}
                                                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                                                                    style={{
                                                                        background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${((el.fontSize - 8) / (32 - 8)) * 100}%, #e5e7eb ${((el.fontSize - 8) / (32 - 8)) * 100}%, #e5e7eb 100%)`
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="flex items-center space-x-2">
                                                            <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Color:</label>
                                                            <input 
                                                                type="color" 
                                                                value={el.color} 
                                                                onChange={e => handleColorChange(idx, e.target.value, activeSide)} 
                                                                className="w-8 h-6 rounded border border-gray-300 cursor-pointer"
                                                                title="Color"
                                                            />
                                                        </div>
                                                        
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div>
                                                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Font</label>
                                                                <select 
                                                                    value={el.font} 
                                                                    onChange={e => handleFontChange(idx, e.target.value, activeSide)}
                                                                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                                                >
                                                                    <option value="inherit">Default</option>
                                                                    <option value="Arial">Arial</option>
                                                                    <option value="Georgia">Georgia</option>
                                                                    <option value="Times New Roman">Times New Roman</option>
                                                                    <option value="Courier New">Courier New</option>
                                                                    <option value="Verdana">Verdana</option>
                                                                </select>
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Align</label>
                                                                <select 
                                                                    value={el.align} 
                                                                    onChange={e => handleAlignChange(idx, e.target.value, activeSide)}
                                                                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                                                >
                                                                    <option value="left">Left</option>
                                                                    <option value="center">Center</option>
                                                                    <option value="right">Right</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                        
                                                        <div>
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Width: {el.width || 120}px</label>
                                                            <input
                                                                type="range"
                                                                min={20}
                                                                max={600}
                                                                value={el.width || 120}
                                                                onMouseDown={() => setResizingWidthIdx(idx)}
                                                                onMouseUp={() => setResizingWidthIdx(null)}
                                                                onMouseLeave={() => setResizingWidthIdx(null)}
                                                                onChange={e => {
                                                                    const value = parseInt(e.target.value);
                                                                    if (activeSide === 'front') {
                                                                        setConfig(prev => {
                                                                            const newFront = [...prev.front];
                                                                            newFront[idx] = { ...newFront[idx], width: value };
                                                                            return { ...prev, front: newFront };
                                                                        });
                                                                    } else {
                                                                        setConfig(prev => {
                                                                            const newBack = [...(prev.back || [])];
                                                                            newBack[idx] = { ...newBack[idx], width: value };
                                                                            return { ...prev, back: newBack };
                                                                        });
                                                                    }
                                                                }}
                                                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                                                                style={{
                                                                    background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${(((el.width || 120) - 20) / (600 - 20)) * 100}%, #e5e7eb ${(((el.width || 120) - 20) / (600 - 20)) * 100}%, #e5e7eb 100%)`
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                {(el.key === 'logo' || el.key === 'photo') && (
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Rotation: {el.rotation || 0}°</label>
                                                        <div className="relative">
                                                            <input 
                                                                type="range" 
                                                                min={-180} 
                                                                max={180} 
                                                                value={el.rotation || 0} 
                                                                onChange={e => handleRotationChange(idx, parseInt(e.target.value), activeSide)} 
                                                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                                                                title="Rotation"
                                                                style={{
                                                                    background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${((el.rotation || 0) + 180) / 360 * 100}%, #e5e7eb ${((el.rotation || 0) + 180) / 360 * 100}%, #e5e7eb 100%)`
                                                                }}
                                                            />
                                                            <div className="absolute -top-6 left-0 right-0 text-center">
                                                                <span className="text-xs text-primary-600 font-medium">{el.rotation || 0}°</span>
                                                            </div>
                                                        </div>
                                                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                                            Size: {el.width}×{el.height}px
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {previewOpen && <PreviewModal />}
        </div>
    );
}
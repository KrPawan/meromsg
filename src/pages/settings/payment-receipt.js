import { useEffect, useRef, useState } from 'react';
import PaymentReceiptConfigService from '@/services/payment-receipt-config.service';
import OrgService from '@/services/org.service';

const CARD_WIDTH = 600; // Fixed width for the card
const CARD_MARGIN = 20; // Uniform margin for all sides
const MIN_CARD_HEIGHT = 500;
const MAX_CARD_HEIGHT = 900;
const defaultConfig = {
    layout: [
        { key: 'orgLogo', label: 'Org Logo', x: 20, y: 20, width: 80, height: 80, show: true },
        { key: 'orgName', label: 'Org Name', x: 120, y: 20, fontSize: 24, color: '#222', align: 'left', font: 'inherit', show: true, width: 300 },
        { key: 'orgAddress', label: 'Org Address', x: 120, y: 60, fontSize: 14, color: '#555', align: 'left', font: 'inherit', show: true, width: 400 },
        { key: 'currentDate', label: 'Current Date', x: 120, y: 100, fontSize: 14, color: '#222', align: 'left', font: 'inherit', show: true, width: 200 },
    ],
    body: {
        y: 150
    },
    cardHeight: 500 // Default card height for preview
};

function getNewCustomTextKey(elements) {
    let idx = 1;
    while (elements.some(f => f.key === `customText${idx}`)) idx++;
    return `customText${idx}`;
}

export default function PaymentReceiptSettings() {
    const [config, setConfig] = useState(defaultConfig);
    const [selectedElement, setSelectedElement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [orgDetails, setOrgDetails] = useState(null);
    const dragRef = useRef(null);
    const dragOffset = useRef({ x: 0, y: 0 });
    const resizeRef = useRef(null);
    const resizeStart = useRef({ x: 0, y: 0, width: 0, height: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [draggingBody, setDraggingBody] = useState(false);
    const dragBodyOffset = useRef(0);

    useEffect(() => {
        PaymentReceiptConfigService.getConfigAsync().then(data => {
            if (data && data.config) {
                const parsed = typeof data.config === 'string' ? JSON.parse(data.config) : data.config;
                setConfig(parsed);
            }
            setLoading(false);
        }).catch(() => setLoading(false));
        OrgService.getOrgAsync().then(setOrgDetails).catch(() => setOrgDetails(null));
    }, []);

    useEffect(() => {
        if (!loading) {
            PaymentReceiptConfigService.saveConfigAsync(config);
        }
    }, [config, loading]);

    // Drag logic
    const handleMouseDown = (idx, e) => {
        setSelectedElement(idx);
        dragRef.current = idx;
        setIsDragging(true);
        dragOffset.current = {
            x: e.clientX - config.layout[idx].x,
            y: e.clientY - config.layout[idx].y
        };
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };
    const handleMouseMove = (e) => {
        if (dragRef.current !== null) {
            let newX = e.clientX - dragOffset.current.x;
            let newY = e.clientY - dragOffset.current.y;
            
            // Apply margin constraints during drag
            newX = Math.max(CARD_MARGIN, Math.min(newX, CARD_WIDTH - CARD_MARGIN - (config.layout[dragRef.current].width || 100)));
            newY = Math.max(CARD_MARGIN, Math.min(newY, (config.cardHeight || 600) - CARD_MARGIN - (config.layout[dragRef.current].height || config.layout[dragRef.current].fontSize || 20)));
            
            setConfig(prev => {
                const newLayout = [...prev.layout];
                newLayout[dragRef.current] = {
                    ...newLayout[dragRef.current],
                    x: newX,
                    y: newY
                };
                return { ...prev, layout: newLayout };
            });
        }
    };
    const handleMouseUp = () => {
        dragRef.current = null;
        setSelectedElement(null);
        setIsDragging(false);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    };
    // Resize logic for logo and custom fields
    const handleResizeMouseDown = (idx, e) => {
        e.stopPropagation();
        resizeRef.current = idx;
        resizeStart.current = {
            x: e.clientX,
            y: e.clientY,
            width: config.layout[idx].width,
            height: config.layout[idx].height
        };
        document.addEventListener('mousemove', handleResizeMouseMove);
        document.addEventListener('mouseup', handleResizeMouseUp);
    };
    const handleResizeMouseMove = (e) => {
        if (resizeRef.current !== null) {
            setConfig(prev => {
                const newLayout = [...prev.layout];
                const dx = e.clientX - resizeStart.current.x;
                const dy = e.clientY - resizeStart.current.y;
                newLayout[resizeRef.current] = {
                    ...newLayout[resizeRef.current],
                    width: Math.max(20, resizeStart.current.width + dx),
                    height: Math.max(20, resizeStart.current.height + dy)
                };
                return { ...prev, layout: newLayout };
            });
        }
    };
    const handleResizeMouseUp = () => {
        resizeRef.current = null;
        document.removeEventListener('mousemove', handleResizeMouseMove);
        document.removeEventListener('mouseup', handleResizeMouseUp);
    };
    // Font, color, align, show, etc.
    const handleFontSizeChange = (idx, value) => {
        setConfig(prev => {
            const newLayout = [...prev.layout];
            newLayout[idx] = { ...newLayout[idx], fontSize: value };
            return { ...prev, layout: newLayout };
        });
    };
    const handleColorChange = (idx, value) => {
        setConfig(prev => {
            const newLayout = [...prev.layout];
            newLayout[idx] = { ...newLayout[idx], color: value };
            return { ...prev, layout: newLayout };
        });
    };
    const handleFontChange = (idx, value) => {
        setConfig(prev => {
            const newLayout = [...prev.layout];
            newLayout[idx] = { ...newLayout[idx], font: value };
            return { ...prev, layout: newLayout };
        });
    };
    const handleAlignChange = (idx, value) => {
        setConfig(prev => {
            const newLayout = [...prev.layout];
            newLayout[idx] = { ...newLayout[idx], align: value };
            return { ...prev, layout: newLayout };
        });
    };
    const handleShowToggle = (idx) => {
        setConfig(prev => {
            const newLayout = [...prev.layout];
            newLayout[idx] = { ...newLayout[idx], show: !newLayout[idx].show };
            return { ...prev, layout: newLayout };
        });
    };
    const handleCustomTextLabelChange = (idx, value) => {
        setConfig(prev => {
            const newLayout = [...prev.layout];
            newLayout[idx] = { ...newLayout[idx], label: value };
            return { ...prev, layout: newLayout };
        });
    };
    const handleCustomTextRemove = (idx) => {
        setConfig(prev => {
            const newLayout = prev.layout.filter((_, i) => i !== idx);
            return { ...prev, layout: newLayout };
        });
    };
    const handleAddCustomText = () => {
        setConfig(prev => ({
            ...prev,
            layout: [
                ...prev.layout,
                {
                    key: getNewCustomTextKey(prev.layout),
                    label: 'Custom Text',
                    x: 200,
                    y: 450,
                    fontSize: 14,
                    color: '#222',
                    align: 'left',
                    font: 'inherit',
                    show: true,
                    width: 200,
                    height: 28
                }
            ]
        }));
    };
    const handleSave = async () => {
        await PaymentReceiptConfigService.saveConfigAsync(config);
        alert('Payment receipt configuration saved!');
    };

    const handleBodyYChange = (value) => {
        setConfig(prev => ({ ...prev, body: { ...prev.body, y: value } }));
    };
    const handleBodyWidthChange = (value) => {
        setConfig(prev => ({ ...prev, body: { ...prev.body, width: value } }));
    };

    const handleCardHeightChange = (value) => {
        setConfig(prev => ({ ...prev, cardHeight: value }));
    };

    // Mouse-based vertical drag for body block
    const handleBodyMouseDown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDraggingBody(true);
        // Get the mouse position relative to the card top
        const cardRect = e.target.closest('.receipt-card-preview')?.getBoundingClientRect();
        const mouseY = e.clientY - (cardRect ? cardRect.top : 0);
        dragBodyOffset.current = mouseY - (config.body?.y || 200);
        document.addEventListener('mousemove', handleBodyMouseMove);
        document.addEventListener('mouseup', handleBodyMouseUp);
    };
    const handleBodyMouseMove = (e) => {
        if (draggingBody) {
            // Get the mouse position relative to the card top
            const card = document.querySelector('.receipt-card-preview');
            if (!card) return;
            const cardRect = card.getBoundingClientRect();
            const mouseY = e.clientY - cardRect.top;
            let newY = mouseY - dragBodyOffset.current;
            // Clamp Y to stay within card margins
            const minY = CARD_MARGIN;
            const maxY = (config.cardHeight || 600) - 180 - CARD_MARGIN;
            newY = Math.max(minY, Math.min(maxY, newY));
            setConfig(prev => ({ ...prev, body: { ...prev.body, y: newY } }));
        }
    };
    const handleBodyMouseUp = () => {
        setDraggingBody(false);
        document.removeEventListener('mousemove', handleBodyMouseMove);
        document.removeEventListener('mouseup', handleBodyMouseUp);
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
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Receipt Preview</h3>
                </div>
                <div className="flex justify-center mb-6">
                    <div
                        className="relative border-2 border-gray-300 dark:border-gray-600 bg-white rounded-lg shadow-lg overflow-hidden"
                        style={{ width: CARD_WIDTH, height: config.cardHeight || 500 }}
                    >
                        {/* Render header/footer fields */}
                        {config.layout.map((el, idx) => el.show && (
                            <div
                                key={el.key}
                                style={{
                                    position: 'absolute',
                                    left: el.x,
                                    top: el.y,
                                    fontSize: el.fontSize,
                                    color: el.color,
                                    fontFamily: el.font,
                                    textAlign: el.align,
                                    width: el.key === 'orgLogo' || el.key.startsWith('customText') ? el.width : 'auto',
                                    height: el.key === 'orgLogo' || el.key.startsWith('customText') ? el.height : 'auto',
                                    zIndex: 2,
                                    background: 'none',
                                    padding: 0,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                {el.key === 'orgLogo' ? (
                                    <div style={{ width: el.width, height: el.height, background: '#f9fafb', borderRadius: 4, border: '1px solid #d1d5db', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {orgDetails?.logoUrl ? (
                                            <img src={orgDetails.logoUrl} alt="Org Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                        ) : (
                                            <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                                                <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.28.282a.75.75 0 1 1-1.06-1.06l.282-.282-1.94-1.939a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                    </div>
                                ) : el.key === 'orgName' ? (
                                    <span style={{ 
                                        fontSize: el.fontSize || 20, 
                                        color: el.color || '#222',
                                        fontFamily: el.font || 'inherit',
                                        textAlign: el.align || 'left',
                                        fontWeight: 'bold',
                                        width: el.width || 'auto',
                                        minWidth: el.width || '120px',
                                        background: 'rgba(255, 255, 255, 0.9)',
                                        padding: '2px 4px',
                                        borderRadius: '2px',
                                        border: '1px solid #d1d5db',
                                        wordWrap: 'break-word',
                                        overflowWrap: 'break-word'
                                    }}>{orgDetails?.fullName || 'Org Name not set'}</span>
                                ) : el.key === 'orgAddress' ? (
                                    <span style={{ 
                                        fontSize: el.fontSize || 12, 
                                        color: el.color || '#555',
                                        fontFamily: el.font || 'inherit',
                                        textAlign: el.align || 'left',
                                        width: el.width || 'auto',
                                        minWidth: el.width || '150px',
                                        background: 'rgba(255, 255, 255, 0.9)',
                                        padding: '2px 4px',
                                        borderRadius: '2px',
                                        border: '1px solid #d1d5db',
                                        wordWrap: 'break-word',
                                        overflowWrap: 'break-word'
                                    }}>{orgDetails?.fullAddress || 'Org Address not set'}</span>
                                ) : el.key === 'shortName' ? (
                                    <span style={{ 
                                        fontSize: el.fontSize || 14, 
                                        color: el.color || '#222',
                                        fontFamily: el.font || 'inherit',
                                        textAlign: el.align || 'left',
                                        width: el.width || 'auto',
                                        minWidth: el.width || '100px',
                                        background: 'rgba(255, 255, 255, 0.9)',
                                        padding: '2px 4px',
                                        borderRadius: '2px',
                                        border: '1px solid #d1d5db',
                                        wordWrap: 'break-word',
                                        overflowWrap: 'break-word'
                                    }}>{orgDetails?.shortName || 'Short Name not set'}</span>
                                ) : el.key === 'registrationNumber' ? (
                                    <span style={{ 
                                        fontSize: el.fontSize || 12, 
                                        color: el.color || '#222',
                                        fontFamily: el.font || 'inherit',
                                        textAlign: el.align || 'left',
                                        width: el.width || 'auto',
                                        minWidth: el.width || '120px',
                                        background: 'rgba(255, 255, 255, 0.9)',
                                        padding: '2px 4px',
                                        borderRadius: '2px',
                                        border: '1px solid #d1d5db',
                                        wordWrap: 'break-word',
                                        overflowWrap: 'break-word'
                                    }}>{orgDetails?.registrationNumber || 'Registration No. not set'}</span>
                                ) : el.key === 'contactNumber' ? (
                                    <span style={{ 
                                        fontSize: el.fontSize || 12, 
                                        color: el.color || '#222',
                                        fontFamily: el.font || 'inherit',
                                        textAlign: el.align || 'left',
                                        width: el.width || 'auto',
                                        minWidth: el.width || '100px',
                                        background: 'rgba(255, 255, 255, 0.9)',
                                        padding: '2px 4px',
                                        borderRadius: '2px',
                                        border: '1px solid #d1d5db',
                                        wordWrap: 'break-word',
                                        overflowWrap: 'break-word'
                                    }}>{orgDetails?.contactNumber || 'Contact No. not set'}</span>
                                ) : el.key === 'establishedOn' ? (
                                    <span style={{ 
                                        fontSize: el.fontSize || 12, 
                                        color: el.color || '#222',
                                        fontFamily: el.font || 'inherit',
                                        textAlign: el.align || 'left',
                                        width: el.width || 'auto',
                                        minWidth: el.width || '120px',
                                        background: 'rgba(255, 255, 255, 0.9)',
                                        padding: '2px 4px',
                                        borderRadius: '2px',
                                        border: '1px solid #d1d5db',
                                        wordWrap: 'break-word',
                                        overflowWrap: 'break-word'
                                    }}>{orgDetails?.establishedOn || 'Established On not set'}</span>
                                ) : el.key === 'currentDate' ? (
                                    <span style={{ 
                                        fontSize: el.fontSize || 12, 
                                        color: el.color || '#222',
                                        fontFamily: el.font || 'inherit',
                                        textAlign: el.align || 'left',
                                        width: el.width || 'auto',
                                        minWidth: el.width || '100px',
                                        background: 'rgba(255, 255, 255, 0.9)',
                                        padding: '2px 4px',
                                        borderRadius: '2px',
                                        border: '1px solid #d1d5db',
                                        wordWrap: 'break-word',
                                        overflowWrap: 'break-word'
                                    }}>{new Date().toLocaleDateString()}</span>
                                ) : el.key.startsWith('customText') ? (
                                    <div style={{ 
                                        width: el.width, 
                                        height: el.height, 
                                        background: 'rgba(255, 255, 255, 0.9)', 
                                        borderRadius: 4, 
                                        padding: '4px 8px', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start',
                                        textAlign: el.align || 'left',
                                        wordWrap: 'break-word',
                                        overflowWrap: 'break-word'
                                    }}>
                                        {el.label}
                                    </div>
                                ) : null}
                            </div>
                        ))}
                        {/* Fixed payment details table block */}
                        <div style={{ position: 'absolute', left: CARD_MARGIN, top: config.body?.y || 200, width: CARD_WIDTH - 2 * CARD_MARGIN, minWidth: CARD_WIDTH - 2 * CARD_MARGIN, maxWidth: CARD_WIDTH - 2 * CARD_MARGIN, height: 262, background: '#f3f4f6', borderRadius: 8, border: '1px solid #d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555', fontSize: 16, textAlign: 'center', zIndex: 0 }}>
                            Payment Details Table (fixed)
                        </div>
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
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Payment Receipt Layout Configuration</h1>
                            <p className="text-gray-600 dark:text-gray-400">Customize the layout and design of payment receipts for your organization. Drag and style header/footer fields. The payment details table is fixed in the middle.</p>
                        </div>
                        
                        {/* Two Column Layout */}
                        <div className="grid grid-cols-1 xl:grid-cols-[70%_30%] gap-2">
                            {/* Left Column: Card Preview and Controls */}
                            <div className="flex flex-col items-center space-y-6">
                                {/* Card Preview */}
                                <div className="flex justify-center w-full">
                                    <div className="receipt-card-preview relative border-2 border-gray-300 dark:border-gray-600 bg-white rounded-lg shadow-lg overflow-hidden" style={{ width: CARD_WIDTH, height: config.cardHeight || 600 }}>
                                        {/* Layout fields */}
                                        {config.layout && config.layout.map((el, idx) => el.show && (
                                            <div
                                                key={el.key}
                                                style={{
                                                    position: 'absolute',
                                                    left: el.x,
                                                    top: el.y,
                                                    fontSize: el.fontSize,
                                                    color: el.color,
                                                    fontFamily: el.font,
                                                    textAlign: el.align,
                                                    width: el.key === 'orgLogo' || el.key.startsWith('customText') ? el.width : 'auto',
                                                    height: el.key === 'orgLogo' || el.key.startsWith('customText') ? el.height : 'auto',
                                                    zIndex: selectedElement === idx ? 3 : 2,
                                                    background: selectedElement === idx ? 'rgba(59, 130, 246, 0.1)' : 'none',
                                                    padding: 2,
                                                    userSelect: 'none',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start',
                                                    borderRadius: selectedElement === idx ? '4px' : '0',
                                                    border: selectedElement === idx ? '2px solid #3b82f6' : 'none',
                                                    cursor: 'move',
                                                }}
                                                onMouseDown={e => handleMouseDown(idx, e)}
                                                onClick={() => setSelectedElement(idx)}
                                            >
                                                {el.key === 'orgLogo' || el.key.startsWith('customText') ? (
                                                    <div style={{ width: el.width, height: el.height, background: el.key === 'orgLogo' ? '#f9fafb' : '', borderRadius: 4, border: '1px solid #d1d5db', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: el.key.startsWith('customText') ? '4px 8px' : 0 }}>
                                                        {el.key === 'orgLogo' ? (
                                                            orgDetails?.logoUrl ? (
                                                                <img src={orgDetails.logoUrl} alt="Org Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                            ) : (
                                                                <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                                                                    <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.28.282a.75.75 0 1 1-1.06-1.06l.282-.282-1.94-1.939a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
                                                                </svg>
                                                            )
                                                        ) : (
                                                            <span style={{
                                                                textAlign: el.align || 'left',
                                                                width: '100%',
                                                                wordWrap: 'break-word',
                                                                overflowWrap: 'break-word'
                                                            }}>
                                                                {el.label}
                                                            </span>
                                                        )}
                                                        {/* Resize handle for orgLogo and customText */}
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
                                                                cursor: 'ew-resize',
                                                                zIndex: 3
                                                            }}
                                                            onMouseDown={e => handleResizeMouseDown(idx, e)}
                                                        />
                                                    </div>
                                                ) : (
                                                    el.key === 'orgName' ? (
                                                        <span style={{ 
                                                            fontSize: el.fontSize || 20, 
                                                            color: el.color || '#222',
                                                            fontFamily: el.font || 'inherit',
                                                            textAlign: el.align || 'left',
                                                            fontWeight: 'bold',
                                                            width: el.width || 'auto',
                                                            minWidth: el.width || '120px',
                                                            background: selectedElement === idx ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.8)',
                                                            padding: '2px 4px',
                                                            borderRadius: '2px',
                                                            border: '1px dashed #ccc',
                                                            wordWrap: 'break-word',
                                                            overflowWrap: 'break-word'
                                                        }}>{orgDetails?.fullName || 'Org Name'}</span>
                                                    ) : el.key === 'orgAddress' ? (
                                                        <span style={{ 
                                                            fontSize: el.fontSize || 12, 
                                                            color: el.color || '#555',
                                                            fontFamily: el.font || 'inherit',
                                                            textAlign: el.align || 'left',
                                                            width: el.width || 'auto',
                                                            minWidth: el.width || '150px',
                                                            background: selectedElement === idx ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.8)',
                                                            padding: '2px 4px',
                                                            borderRadius: '2px',
                                                            border: '1px dashed #ccc',
                                                            wordWrap: 'break-word',
                                                            overflowWrap: 'break-word'
                                                        }}>{orgDetails?.fullAddress || 'Org Address'}</span>
                                                    ) : el.key === 'shortName' ? (
                                                        <span style={{ 
                                                            fontSize: el.fontSize || 14, 
                                                            color: el.color || '#222',
                                                            fontFamily: el.font || 'inherit',
                                                            textAlign: el.align || 'left',
                                                            width: el.width || 'auto',
                                                            minWidth: el.width || '100px',
                                                            background: selectedElement === idx ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.8)',
                                                            padding: '2px 4px',
                                                            borderRadius: '2px',
                                                            border: '1px dashed #ccc',
                                                            wordWrap: 'break-word',
                                                            overflowWrap: 'break-word'
                                                        }}>{orgDetails?.shortName || 'Short Name'}</span>
                                                    ) : el.key === 'registrationNumber' ? (
                                                        <span style={{ 
                                                            fontSize: el.fontSize || 12, 
                                                            color: el.color || '#222',
                                                            fontFamily: el.font || 'inherit',
                                                            textAlign: el.align || 'left',
                                                            width: el.width || 'auto',
                                                            minWidth: el.width || '120px',
                                                            background: selectedElement === idx ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.8)',
                                                            padding: '2px 4px',
                                                            borderRadius: '2px',
                                                            border: '1px dashed #ccc',
                                                            wordWrap: 'break-word',
                                                            overflowWrap: 'break-word'
                                                        }}>{orgDetails?.registrationNumber || 'Registration No.'}</span>
                                                    ) : el.key === 'contactNumber' ? (
                                                        <span style={{ 
                                                            fontSize: el.fontSize || 12, 
                                                            color: el.color || '#222',
                                                            fontFamily: el.font || 'inherit',
                                                            textAlign: el.align || 'left',
                                                            width: el.width || 'auto',
                                                            minWidth: el.width || '100px',
                                                            background: selectedElement === idx ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.8)',
                                                            padding: '2px 4px',
                                                            borderRadius: '2px',
                                                            border: '1px dashed #ccc',
                                                            wordWrap: 'break-word',
                                                            overflowWrap: 'break-word'
                                                        }}>{orgDetails?.contactNumber || 'Contact No.'}</span>
                                                    ) : el.key === 'establishedOn' ? (
                                                        <span style={{ 
                                                            fontSize: el.fontSize || 12, 
                                                            color: el.color || '#222',
                                                            fontFamily: el.font || 'inherit',
                                                            textAlign: el.align || 'left',
                                                            width: el.width || 'auto',
                                                            minWidth: el.width || '120px',
                                                            background: selectedElement === idx ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.8)',
                                                            padding: '2px 4px',
                                                            borderRadius: '2px',
                                                            border: '1px dashed #ccc',
                                                            wordWrap: 'break-word',
                                                            overflowWrap: 'break-word'
                                                        }}>{orgDetails?.establishedOn || 'Established On'}</span>
                                                    ) : el.key === 'currentDate' ? (
                                                        <span style={{ 
                                                            fontSize: el.fontSize || 12, 
                                                            color: el.color || '#222',
                                                            fontFamily: el.font || 'inherit',
                                                            textAlign: el.align || 'left',
                                                            width: el.width || 'auto',
                                                            minWidth: el.width || '100px',
                                                            background: selectedElement === idx ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.8)',
                                                            padding: '2px 4px',
                                                            borderRadius: '2px',
                                                            border: '1px dashed #ccc',
                                                            wordWrap: 'break-word',
                                                            overflowWrap: 'break-word'
                                                        }}>{new Date().toLocaleDateString()}</span>
                                                    ) : null
                                                )}
                                            </div>
                                        ))}
                                        {/* Draggable payment details table block (body) */}
                                        <div
                                            style={{
                                                position: 'absolute',
                                                left: CARD_MARGIN,
                                                top: config.body?.y || 200,
                                                width: CARD_WIDTH - (CARD_MARGIN * 2),
                                                height: 262,
                                                background: '#f3f4f6',
                                                border: draggingBody ? '2px solid #3b82f6' : '1px solid #d1d5db',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: '#555',
                                                fontSize: 16,
                                                textAlign: 'center',
                                                zIndex: 10,
                                                cursor: 'ns-resize',
                                                userSelect: 'none',
                                                boxShadow: draggingBody ? '0 0 0 2px #3b82f6' : undefined,
                                                transition: draggingBody ? 'none' : 'all 0.2s ease',
                                                pointerEvents: 'auto'
                                            }}
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                setDraggingBody(true);
                                                const cardRect = e.target.closest('.receipt-card-preview')?.getBoundingClientRect();
                                                const mouseY = e.clientY - (cardRect ? cardRect.top : 0);
                                                dragBodyOffset.current = mouseY - (config.body?.y || 200);
                                                
                                                const handleMove = (moveEvent) => {
                                                    const card = document.querySelector('.receipt-card-preview');
                                                    if (!card) return;
                                                    const cardRect = card.getBoundingClientRect();
                                                    const mouseY = moveEvent.clientY - cardRect.top;
                                                    let newY = mouseY - dragBodyOffset.current;
                                                    const minY = CARD_MARGIN;
                                                    const maxY = (config.cardHeight || 600) - 180 - CARD_MARGIN;
                                                    newY = Math.max(minY, Math.min(maxY, newY));
                                                    setConfig(prev => ({ ...prev, body: { ...prev.body, y: newY } }));
                                                };
                                                
                                                const handleUp = () => {
                                                    setDraggingBody(false);
                                                    document.removeEventListener('mousemove', handleMove);
                                                    document.removeEventListener('mouseup', handleUp);
                                                };
                                                
                                                document.addEventListener('mousemove', handleMove);
                                                document.addEventListener('mouseup', handleUp);
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!draggingBody) {
                                                    e.target.style.background = 'rgba(59,130,246,0.08)';
                                                    e.target.style.border = '1px solid #3b82f6';
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (!draggingBody) {
                                                    e.target.style.background = '#f3f4f6';
                                                    e.target.style.border = '1px solid #d1d5db';
                                                }
                                            }}
                                        >
                                            <div className="flex flex-col items-center gap-2 pointer-events-none">
                                                <span className="select-none">Payment Details Table</span>
                                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                                    </svg>
                                                    <span>Drag to move vertically</span>
                                                </div>
                                            </div>
                                            {draggingBody && (
                                                <div className="absolute left-1/2 -top-8 -translate-x-1/2 bg-primary-600 text-white text-xs px-2 py-1 rounded shadow-lg pointer-events-none z-20">
                                                    Y: {Math.round(config.body?.y || 200)}px
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {/* Card Controls */}
                                <div className="w-full bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Card Controls</h3>
                                    <div className="space-y-4">
                                        {/* Action buttons */}
                                        <div className="flex flex-wrap gap-2">
                                            <button onClick={handleAddCustomText} className="px-4 py-2 bg-primary-600 text-white rounded-lg shadow-md hover:bg-primary-700 focus:ring-4 focus:ring-primary-300 transition-all duration-200 text-sm font-medium">Add Custom Text</button>
                                            <button onClick={() => setPreviewOpen(true)} className="px-4 py-2 bg-gray-600 text-white rounded-lg shadow-md hover:bg-gray-700 focus:ring-4 focus:ring-gray-300 transition-all duration-200 text-sm font-medium">Preview</button>
                                            <button onClick={handleSave} className="px-4 py-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700 focus:ring-4 focus:ring-green-300 transition-all duration-200 text-sm font-medium">Save Configuration</button>
                                        </div>
                                        
                                        {/* Card height control */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Card Height: {config.cardHeight || 600}px</label>
                                            <div className="relative">
                                                <input 
                                                    type="range" 
                                                    min={MIN_CARD_HEIGHT} 
                                                    max={MAX_CARD_HEIGHT} 
                                                    value={config.cardHeight || 600} 
                                                    onChange={e => handleCardHeightChange(parseInt(e.target.value))} 
                                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                                                    style={{
                                                        background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${((config.cardHeight || 600) - MIN_CARD_HEIGHT) / (MAX_CARD_HEIGHT - MIN_CARD_HEIGHT) * 100}%, #e5e7eb ${((config.cardHeight || 600) - MIN_CARD_HEIGHT) / (MAX_CARD_HEIGHT - MIN_CARD_HEIGHT) * 100}%, #e5e7eb 100%)`
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        
                                    </div>
                                </div>
                            </div>
                            {/* Right Column: Element Configuration */}
                            <div className="space-y-6">
                                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Element Configuration</h3>
                                    <div className="space-y-4 max-h-[600px] overflow-y-auto">
                                        {config.layout.map((el, idx) => (
                                            <div key={el.key} className="bg-white dark:bg-gray-600 rounded-lg p-4 border border-gray-200 dark:border-gray-500">
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center space-x-2">
                                                        <input 
                                                            type="checkbox" 
                                                            checked={el.show} 
                                                            onChange={() => handleShowToggle(idx)}
                                                            className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                        />
                                                        <span className="text-sm font-medium text-gray-900 dark:text-white">{el.label}</span>
                                                    </div>
                                                    {el.key.startsWith('customText') && (
                                                        <button 
                                                            onClick={() => handleCustomTextRemove(idx)} 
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
                                                            onChange={e => handleCustomTextLabelChange(idx, e.target.value)} 
                                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                                            placeholder="Custom text label"
                                                        />
                                                    </div>
                                                )}
                                                {el.key !== 'orgLogo' && (
                                                    <div className="space-y-3">
                                                        <div>
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Font Size: {el.fontSize || 14}px</label>
                                                            <div className="relative">
                                                                <input 
                                                                    type="range" 
                                                                    min={8} 
                                                                    max={32} 
                                                                    value={el.fontSize || 14} 
                                                                    onChange={e => handleFontSizeChange(idx, parseInt(e.target.value))}
                                                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                                                                    style={{
                                                                        background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${((el.fontSize || 14) - 8) / (32 - 8) * 100}%, #e5e7eb ${((el.fontSize || 14) - 8) / (32 - 8) * 100}%, #e5e7eb 100%)`
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Color:</label>
                                                            <input 
                                                                type="color" 
                                                                value={el.color || '#222'} 
                                                                onChange={e => handleColorChange(idx, e.target.value)} 
                                                                className="w-8 h-6 rounded border border-gray-300 cursor-pointer"
                                                                title="Color"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Width: {el.width || 'auto'}px</label>
                                                            <div className="relative">
                                                                <input 
                                                                    type="range" 
                                                                    min={50} 
                                                                    max={600} 
                                                                    value={el.width || 150} 
                                                                    onChange={e => {
                                                                        setConfig(prev => {
                                                                            const newLayout = [...prev.layout];
                                                                            newLayout[idx] = { ...newLayout[idx], width: parseInt(e.target.value) };
                                                                            return { ...prev, layout: newLayout };
                                                                        });
                                                                    }}
                                                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                                                                    style={{
                                                                        background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${((el.width || 150) - 50) / (600 - 50) * 100}%, #e5e7eb ${((el.width || 150) - 50) / (600 - 50) * 100}%, #e5e7eb 100%)`
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div>
                                                                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Font</label>
                                                                <select 
                                                                    value={el.font || 'inherit'} 
                                                                    onChange={e => handleFontChange(idx, e.target.value)}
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
                                                                    value={el.align || 'left'} 
                                                                    onChange={e => handleAlignChange(idx, e.target.value)}
                                                                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                                                                >
                                                                    <option value="left">Left</option>
                                                                    <option value="center">Center</option>
                                                                    <option value="right">Right</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                                {el.key === 'orgLogo' && (
                                                    <div className="space-y-3">
                                                        <div>
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Width: {el.width || 60}px</label>
                                                            <div className="relative">
                                                                <input 
                                                                    type="range" 
                                                                    min={20} 
                                                                    max={200} 
                                                                    value={el.width || 60} 
                                                                    onChange={e => {
                                                                        setConfig(prev => {
                                                                            const newLayout = [...prev.layout];
                                                                            newLayout[idx] = { ...newLayout[idx], width: parseInt(e.target.value) };
                                                                            return { ...prev, layout: newLayout };
                                                                        });
                                                                    }}
                                                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                                                                    style={{
                                                                        background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${((el.width || 60) - 20) / (200 - 20) * 100}%, #e5e7eb ${((el.width || 60) - 20) / (200 - 20) * 100}%, #e5e7eb 100%)`
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Height: {el.height || 60}px</label>
                                                            <div className="relative">
                                                                <input 
                                                                    type="range" 
                                                                    min={20} 
                                                                    max={200} 
                                                                    value={el.height || 60} 
                                                                    onChange={e => {
                                                                        setConfig(prev => {
                                                                            const newLayout = [...prev.layout];
                                                                            newLayout[idx] = { ...newLayout[idx], height: parseInt(e.target.value) };
                                                                            return { ...prev, layout: newLayout };
                                                                        });
                                                                    }}
                                                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-primary-600 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:bg-primary-600 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:cursor-pointer"
                                                                    style={{
                                                                        background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${((el.height || 60) - 20) / (200 - 20) * 100}%, #e5e7eb ${((el.height || 60) - 20) / (200 - 20) * 100}%, #e5e7eb 100%)`
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                                            Size: {el.width || 60}×{el.height || 60}px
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
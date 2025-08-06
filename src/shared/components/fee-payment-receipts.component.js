import { PaymentService } from "@/services";
import PaymentReceiptConfigService from "@/services/payment-receipt-config.service";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState, useLayoutEffect } from "react";

const CARD_WIDTH = 600;
const CARD_MARGIN = 20;

export default function FeePaymentReceiptsComponent({ billId, showReceipts }) {

    const paymentReceiptRef = useRef();

    const { data } = useSession();
    const [paymentReceipts, setPaymentReceipts] = useState([]);
    const [receiptConfig, setReceiptConfig] = useState(null);

    useEffect(() => {
        if (showReceipts && billId) {
            PaymentService.getPaymentReceipts(billId).then(data => {
                setPaymentReceipts(data);
            }).catch(error => { });
        }
    }, [billId, showReceipts])

    useEffect(() => {
        PaymentReceiptConfigService.getConfigAsync().then(cfg => {
            if (cfg && cfg.config) {
                setReceiptConfig(typeof cfg.config === 'string' ? JSON.parse(cfg.config) : cfg.config);
            } else {
                setReceiptConfig(null);
            }
        });
    }, []);

    const printPaymentReceipts = () => {
        const printContents = paymentReceiptRef.current.innerHTML;
        const printWindow = window.open('', '', 'height=600,width=800');

        printWindow.document.write(`
            <html>
                <head>
                    <title>Payment Receipts</title>
                    <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                </head>
                <body>
                    ${printContents}
                </body>
            </html>
        `);

        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    }

    // Helper to render the layout fields (header/footer) from config
    const renderLayoutFields = (layout, org, paymentReceipt) => {
        if (!layout) return null;
        return layout.map((el, idx) => {
            if (!el.show) return null;
            const style = {
                position: 'absolute',
                left: el.x,
                top: el.y,
                fontSize: el.fontSize,
                color: el.color,
                fontFamily: el.font,
                textAlign: el.align,
                width: el.width || (el.key === 'orgLogo' || el.key.startsWith('customText') ? el.width : 'auto'),
                height: el.key === 'orgLogo' || el.key.startsWith('customText') ? el.height : 'auto',
                zIndex: 1,
                background: 'none',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start',
                wordWrap: 'break-word',
                overflowWrap: 'break-word',
            };
            if (el.key === 'orgLogo') {
                return (
                    <div key={el.key} style={style}>
                        {org?.logoUrl ? (
                            <img src={org.logoUrl} alt="Org Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 4, border: '1px solid #d1d5db' }} />
                        ) : (
                            <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.28.282a.75.75 0 1 1-1.06-1.06l.282-.282-1.94-1.939a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
                            </svg>
                        )}
                    </div>
                );
            } else if (el.key === 'orgName') {
                return <span key={el.key} style={style}>{org?.fullName || 'Org Name'}</span>;
            } else if (el.key === 'orgAddress') {
                return <span key={el.key} style={style}>{org?.fullAddress || 'Org Address'}</span>;
            } else if (el.key === 'shortName') {
                return <span key={el.key} style={style}>{org?.shortName || 'Short Name'}</span>;
            } else if (el.key === 'registrationNumber') {
                return <span key={el.key} style={style}>{org?.registrationNumber || 'Registration No.'}</span>;
            } else if (el.key === 'contactNumber') {
                return <span key={el.key} style={style}>{org?.contactNumber || 'Contact No.'}</span>;
            } else if (el.key === 'establishedOn') {
                return <span key={el.key} style={style}>{org?.establishedOn || 'Established On'}</span>;
            } else if (el.key === 'currentDate') {
                return <span key={el.key} style={style}>{new Date().toLocaleDateString()}</span>;
            } else if (el.key.startsWith('customText')) {
                return (
                    <div key={el.key} style={{ 
                        ...style, 
                        background: 'rgba(59, 130, 246, 0.1)', 
                        borderRadius: 4, 
                        padding: '4px 8px',
                        textAlign: el.align || 'left',
                        wordWrap: 'break-word',
                        overflowWrap: 'break-word'
                    }}>
                        {el.label}
                    </div>
                );
            }
            return null;
        });
    };

    const tableRefs = useRef({});
    const [tableHeights, setTableHeights] = useState({});

    useLayoutEffect(() => {
      // After receipts render, measure table heights
      const newHeights = {};
      paymentReceipts.forEach(r => {
        if (tableRefs.current[r.id]) {
          newHeights[r.id] = tableRefs.current[r.id].offsetHeight;
        }
      });
      setTableHeights(newHeights);
    }, [paymentReceipts, receiptConfig]);

    // Helper to split layout fields
    const splitLayoutFields = (layout, tableY, tableHeight) => {
      const header = [], footer = [];
      layout?.forEach(el => {
        if (!el.show) return;
        if ((el.y || 0) < tableY) header.push(el);
        else if ((el.y || 0) >= tableY + tableHeight) footer.push(el);
      });
      return { header, footer };
    };

    return (
        <div>
            {!receiptConfig && (
                <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center">
                        <svg className="w-5 h-5 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        <span className="text-yellow-800 text-sm">
                            Payment receipt layout not configured. Using default layout. 
                            <a href="/settings/payment-receipt" className="ml-1 text-yellow-600 underline hover:text-yellow-700">
                                Configure now
                            </a>
                        </span>
                    </div>
                </div>
            )}
            <div ref={paymentReceiptRef}>
                {paymentReceipts.map(paymentReceipt => {
                    const tableY = receiptConfig?.body?.y ?? 200;
                    const tableHeight = tableHeights[paymentReceipt.id] || 180;
                    const { header, footer } = splitLayoutFields(receiptConfig?.layout, tableY, tableHeight);
                    return (
                        <div
                            key={paymentReceipt.id}
                            className="p-4 my-8 bg-white font-medium text-gray-500 border border-gray-200 dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 shadow-lg rounded-lg"
                            style={{
                                position: 'relative',
                                minWidth: CARD_WIDTH,
                                maxWidth: CARD_WIDTH,
                                width: CARD_WIDTH,
                                margin: '0 auto',
                                minHeight: receiptConfig?.cardHeight || 600,
                                height: receiptConfig?.cardHeight || 600,
                                boxSizing: 'border-box'
                            }}
                        >
                            {/* Header fields (absolute) */}
                            {header.map((el, idx) => renderLayoutFields([el], data?.org, paymentReceipt))}
                            {/* Payment details table - dynamic height */}
                            <div
                                ref={el => { tableRefs.current[paymentReceipt.id] = el; }}
                                style={{
                                    position: 'absolute',
                                    left: CARD_MARGIN,
                                    top: tableY,
                                    width: CARD_WIDTH - (CARD_MARGIN * 2),
                                    minWidth: CARD_WIDTH - (CARD_MARGIN * 2),
                                    maxWidth: CARD_WIDTH - (CARD_MARGIN * 2),
                                    background: '#f3f4f6',
                                    borderRadius: 8,
                                    border: '1px solid #d1d5db',
                                    color: '#222',
                                    fontSize: 15,
                                    zIndex: 0,
                                    padding: 16
                                }}
                            >
                                <p className="text-center font-bold text-gray-900 dark:text-white">Receipt</p>
                                <div className="flex justify-between mt-4">
                                    <p className="text-left text-sm text-gray-900 dark:text-white">Reference: <span className="font-bold">#{paymentReceipt.billNumber}</span></p>
                                    <p className="text-right text-sm text-gray-900 dark:text-white">Receipt No.: <span className="font-bold">{paymentReceipt.receiptNumber}</span></p>
                                </div>
                                <p className="text-right text-sm text-gray-900 dark:text-white">Date: <span className="font-bold">{paymentReceipt.paidOn.toDDMMYYYY()}</span></p>
                                <div className="mt-6">
                                    <div className="flex w-full text-sm text-gray-900 dark:text-white flex mb-1">
                                        <span className="whitespace-nowrap">Received From:</span>
                                        <span className="flex-1 ml-3 border-b-2 border-dashed font-bold">{paymentReceipt.paidBy}</span>
                                    </div>
                                    <div className="flex w-full text-sm text-gray-900 dark:text-white flex mb-1">
                                        <span className="whitespace-nowrap">Amount:</span>
                                        <span className="flex-1 ml-3 border-b-2 border-dashed font-bold">Rs. {paymentReceipt.amount}</span>
                                    </div>
                                    <div className="flex w-full text-sm text-gray-900 dark:text-white flex mb-1">
                                        <span className="whitespace-nowrap">Payment Model:</span>
                                        <span className="flex-1 ml-3 border-b-2 border-dashed font-bold">{paymentReceipt.paymentMethod}</span>
                                    </div>
                                    <div className="text-right text-sm text-gray-900 dark:text-white mt-6 sm:mt-8">Received by: <span className="ml-1 font-bold">{paymentReceipt.recievedBy}</span></div>
                                </div>
                            </div>
                            {/* Footer fields (static, below table) */}
                            <div style={{
                                position: 'absolute',
                                left: 0,
                                top: tableY + tableHeight + 8,
                                width: '100%',
                                zIndex: 2
                            }}>
                                {footer.map((el, idx) => (
                                    <div key={el.key} style={{
                                        position: 'relative',
                                        left: el.x,
                                        top: 0,
                                        fontSize: el.fontSize,
                                        color: el.color,
                                        fontFamily: el.font,
                                        textAlign: el.align,
                                        width: el.width || (el.key === 'orgLogo' || el.key.startsWith('customText') ? el.width : 'auto'),
                                        height: el.key === 'orgLogo' || el.key.startsWith('customText') ? el.height : 'auto',
                                        //background: el.key.startsWith('customText') ? 'rgba(59, 130, 246, 0.1)' : 'none',
                                        borderRadius: el.key.startsWith('customText') ? 4 : 0,
                                        padding: el.key.startsWith('customText') ? '4px 8px' : 0,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start',
                                        wordWrap: 'break-word',
                                        overflowWrap: 'break-word',
                                    }}>
                                        {el.key === 'orgLogo' ? (
                                            data?.org?.logoUrl ? (
                                                <img src={data.org.logoUrl} alt="Org Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 4, border: '1px solid #d1d5db' }} />
                                            ) : (
                                                <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.28.282a.75.75 0 1 1-1.06-1.06l.282-.282-1.94-1.939a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z" clipRule="evenodd" />
                                                </svg>
                                            )
                                        ) : el.key === 'orgName' ? (
                                            data?.org?.fullName || 'Org Name'
                                        ) : el.key === 'orgAddress' ? (
                                            data?.org?.fullAddress || 'Org Address'
                                        ) : el.key === 'shortName' ? (
                                            data?.org?.shortName || 'Short Name'
                                        ) : el.key === 'registrationNumber' ? (
                                            data?.org?.registrationNumber || 'Registration No.'
                                        ) : el.key === 'contactNumber' ? (
                                            data?.org?.contactNumber || 'Contact No.'
                                        ) : el.key === 'establishedOn' ? (
                                            data?.org?.establishedOn || 'Established On'
                                        ) : el.key === 'currentDate' ? (
                                            new Date().toLocaleDateString()
                                        ) : el.key.startsWith('customText') ? (
                                            el.label
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="flex justify-end mt-4">
                <svg onClick={printPaymentReceipts} className="w-8 h-8 text-gray-600 dark:text-white cursor-pointer" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M16.444 18H19a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h2.556M17 11V5a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v6h10ZM7 15h10v4a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-4Z" />
                </svg>
            </div>
        </div>
    );
}
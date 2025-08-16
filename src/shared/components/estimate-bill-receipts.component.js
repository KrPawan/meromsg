import { useRef, useEffect, useState } from "react";

const CARD_WIDTH = 600;

export default function EstimateBillReceiptsComponent({ billDetails, feeComponents, showReceipts, isEstimate = true, studentInfo = null }) {

    const estimateReceiptRef = useRef();

    // Get current month name
    const getCurrentMonthName = () => {
        const now = new Date();
        return now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    };

    // Get academic year from current month
    const getCurrentAcademicYear = () => {
        const now = new Date();
        const month = now.getMonth() + 1; // getMonth() returns 0-11
        
        // In Nepal/India, academic year typically runs from April to March
        // April-June: Previous year to Current year
        // July-March: Current year to Next year
        if (month >= 4 && month <= 6) {
            return `${now.getFullYear() - 1}-${now.getFullYear()}`;
        } else {
            return `${now.getFullYear()}-${now.getFullYear() + 1}`;
        }
    };

    // Get academic period from current month
    const getCurrentAcademicPeriod = () => {
        const now = new Date();
        const month = now.getMonth() + 1; // getMonth() returns 0-11
        
        // Academic periods in Nepal/India schools:
        // April-June: 1st Term (Summer)
        // July-September: 2nd Term (Monsoon)
        // October-December: 3rd Term (Autumn)
        // January-March: 4th Term (Winter)
        if (month >= 4 && month <= 6) return "1st Term (Summer)";
        if (month >= 7 && month <= 9) return "2nd Term (Monsoon)";
        if (month >= 10 && month <= 12) return "3rd Term (Autumn)";
        return "4th Term (Winter)";
    };

    const printEstimateBill = () => {
        const printContents = estimateReceiptRef.current.innerHTML;
        const printWindow = window.open('', '', 'height=800,width=800');

        printWindow.document.write(`
            <html>
                <head>
                    <title>${isEstimate ? 'Fee Estimate' : 'Bill'}</title>
                    <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
                    <style>
                        /* Regular styles for browser view */
                        .logo-container {
                            position: relative;
                            width: 80px;
                            height: 80px;
                        }
                        .logo-container img {
                            position: relative;
                            z-index: 1;
                            display: block;
                        }
                        .logo-placeholder {
                            width: 80px;
                            height: 80px;
                            background-color: #f3f4f6;
                            border: 1px solid #d1d5db;
                            display: none;
                            align-items: center;
                            justify-content: center;
                            font-size: 12px;
                            color: #6b7280;
                            font-weight: bold;
                            position: absolute;
                            top: 0;
                            left: 0;
                            z-index: 0;
                        }
                        
                        @media print {
                            body { 
                                -webkit-print-color-adjust: exact; 
                                print-color-adjust: exact; 
                                margin: 0;
                                padding: 20px;
                            }
                            .no-print { display: none !important; }
                            .logo-container {
                                position: relative !important;
                                width: 80px !important;
                                height: 80px !important;
                            }
                            .logo-container img {
                                position: relative !important;
                                z-index: 1 !important;
                                display: block !important;
                            }
                            .logo-placeholder {
                                width: 80px !important;
                                height: 80px !important;
                                background-color: #f3f4f6 !important;
                                border: 1px solid #d1d5db !important;
                                display: none !important;
                                align-items: center !important;
                                justify-content: center !important;
                                font-size: 12px !important;
                                color: #6b7280 !important;
                                font-weight: bold !important;
                                position: absolute !important;
                                top: 0 !important;
                                left: 0 !important;
                                z-index: 0 !important;
                            }
                            table { 
                                border-collapse: collapse; 
                                width: 100%; 
                                margin: 20px 0;
                            }
                            th, td { 
                                border: 1px solid #d1d5db; 
                                padding: 8px 12px; 
                                text-align: left; 
                                vertical-align: top;
                            }
                            th { 
                                background-color: #f9fafb !important; 
                                font-weight: bold; 
                                color: #374151;
                            }
                            .text-right { text-align: right !important; }
                            .text-center { text-align: center !important; }
                            .font-bold { font-weight: bold !important; }
                            .font-semibold { font-weight: 600 !important; }
                            .bg-gray-50 { background-color: #f9fafb !important; }
                            .bg-blue-50 { background-color: #eff6ff !important; }
                            .border-t { border-top: 1px solid #d1d5db !important; }
                            .border { border: 1px solid #d1d5db !important; }
                            .rounded-lg { border-radius: 8px !important; }
                            .shadow-sm { box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important; }
                            .p-6 { padding: 24px !important; }
                            .mb-6 { margin-bottom: 24px !important; }
                            .mb-4 { margin-bottom: 16px !important; }
                            .mt-8 { margin-top: 32px !important; }
                            .text-2xl { font-size: 24px !important; }
                            .text-xl { font-size: 20px !important; }
                            .text-sm { font-size: 14px !important; }
                            .text-xs { font-size: 12px !important; }
                            .w-full { width: 100% !important; }
                            .flex { display: flex !important; }
                            .justify-between { justify-content: space-between !important; }
                            .items-start { align-items: flex-start !important; }
                            .items-center { align-items: center !important; }
                            .gap-4 { gap: 16px !important; }
                            .gap-2 { gap: 8px !important; }
                        }
                        
                        /* Additional print-specific styles */
                        @media print {
                            .estimate-receipt {
                                max-width: 100% !important;
                                margin: 0 auto !important;
                                padding: 20px !important;
                            }
                            .academic-info {
                                text-align: center !important;
                                margin: 12px 0 !important;
                                page-break-inside: avoid !important;
                            }
                            .academic-info .flex {
                                display: flex !important;
                                align-items: center !important;
                                justify-content: center !important;
                                gap: 24px !important;
                            }
                            .academic-info .gap-6 {
                                gap: 24px !important;
                            }
                            .academic-info .gap-2 {
                                gap: 8px !important;
                            }
                            .academic-info .text-sm {
                                font-size: 12px !important;
                            }
                            .academic-info .text-blue-600 {
                                color: #2563eb !important;
                            }
                            .academic-info .font-semibold {
                                font-weight: 600 !important;
                            }
                            .academic-info .font-medium {
                                font-weight: 500 !important;
                            }
                            .header-section {
                                display: flex !important;
                                justify-content: space-between !important;
                                align-items: flex-start !important;
                                margin-bottom: 24px !important;
                            }
                            .company-info {
                                display: flex !important;
                                align-items: flex-start !important;
                                gap: 16px !important;
                            }
                            .logo-placeholder {
                                width: 80px !important;
                                height: 80px !important;
                                background-color: #f3f4f6 !important;
                                border: 1px solid #d1d5db !important;
                                display: none !important;
                                align-items: center !important;
                                justify-content: center !important;
                                font-size: 12px !important;
                                color: #6b7280 !important;
                                font-weight: bold !important;
                                position: absolute !important;
                                top: 0 !important;
                                left: 0 !important;
                            }
                            .logo-placeholder.show {
                                display: flex !important;
                            }
                            .company-details {
                                display: flex !important;
                                flex-direction: column !important;
                                gap: 8px !important;
                            }
                            .document-title {
                                text-align: center !important;
                                font-size: 20px !important;
                                font-weight: bold !important;
                                margin: 20px 0 12px 0 !important;
                                text-transform: uppercase !important;
                            }
                            .student-info {
                                margin-bottom: 12px !important;
                                font-size: 14px !important;
                            }
                            .student-info div {
                                margin-bottom: 4px !important;
                            }
                            .fee-table {
                                width: 100% !important;
                                border-collapse: collapse !important;
                                margin: 24px 0 !important;
                                page-break-inside: avoid !important;
                            }
                            .fee-table th,
                            .fee-table td {
                                border: 1px solid #d1d5db !important;
                                padding: 8px 12px !important;
                                text-align: left !important;
                                vertical-align: top !important;
                                min-height: 20px !important;
                            }
                            .fee-table th {
                                background-color: #f9fafb !important;
                                font-weight: bold !important;
                                font-size: 12px !important;
                                color: #374151 !important;
                            }
                            .fee-table .text-right {
                                text-align: right !important;
                            }
                            .fee-table .bg-gray-50 {
                                background-color: #f9fafb !important;
                                font-weight: 600 !important;
                            }
                            .fee-table .bg-blue-50 {
                                background-color: #eff6ff !important;
                                font-weight: bold !important;
                            }
                            .fee-table .bg-gray-100 {
                                background-color: #f3f4f6 !important;
                            }
                            .footer-section {
                                display: flex !important;
                                justify-content: space-between !important;
                                align-items: flex-end !important;
                                margin-top: 32px !important;
                                page-break-inside: avoid !important;
                            }
                            .notes {
                                font-size: 12px !important;
                            }
                            .signature {
                                text-align: center !important;
                            }
                            .signature-line {
                                border-top: 2px solid #9ca3af !important;
                                width: 128px !important;
                                margin: 32px 0 8px 0 !important;
                            }
                            /* Ensure proper spacing and alignment */
                            .mb-6 { margin-bottom: 24px !important; }
                            .mb-4 { margin-bottom: 16px !important; }
                            .mt-8 { margin-top: 32px !important; }
                            .px-3 { padding-left: 12px !important; padding-right: 12px !important; }
                            .py-2 { padding-top: 8px !important; padding-bottom: 8px !important; }
                            .py-3 { padding-top: 12px !important; padding-bottom: 12px !important; }
                            /* Force table layout */
                            .fee-table { table-layout: fixed !important; }
                            .fee-table th:nth-child(1) { width: 15% !important; }
                            .fee-table th:nth-child(2) { width: 60% !important; }
                            .fee-table th:nth-child(3) { width: 25% !important; }
                        }
                    </style>
                </head>
                <body>
                    <div class="estimate-receipt">
                        ${printContents}
                    </div>
                </body>
            </html>
        `);

        printWindow.document.close();
        
        // Wait for content to load before printing
        printWindow.onload = function() {
            printWindow.focus();
            printWindow.print();
            printWindow.close();
        };
    }

    const renderEstimateTable = () => {
        if (!feeComponents || feeComponents.length === 0) {
            return (
                <div className="mb-6 text-center text-gray-500">
                    <p>No fee components available</p>
                </div>
            );
        }

        return (
            <div className="mb-6">
                <table className="w-full border-collapse border border-gray-300 fee-table">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border border-gray-300 px-3 py-2 text-left">S.No.</th>
                            <th className="border border-gray-300 px-3 py-2 text-left">Description</th>
                            <th className="border border-gray-300 px-3 py-2 text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {feeComponents.map((component, index) => (
                            <tr key={index}>
                                <td className="border border-gray-300 px-3 py-2">{index + 1}</td>
                                <td className="border border-gray-300 px-3 py-2">{component.name}</td>
                                <td className="border border-gray-300 px-3 py-2 text-right">{component.amount}</td>
                            </tr>
                        ))}
                        <tr className="bg-gray-50">
                            <td className="border border-gray-300 px-3 py-2 font-semibold" colSpan="2">Sub Total:</td>
                            <td className="border border-gray-300 px-3 py-2 text-right font-semibold">Rs. {billDetails?.subTotal || 0}</td>
                        </tr>
                        {billDetails?.previousBillDues > 0 && (
                            <tr className="bg-gray-50">
                                <td className="border border-gray-300 px-3 py-2 font-semibold" colSpan="2">Previous Dues:</td>
                                <td className="border border-gray-300 px-3 py-2 text-right font-semibold">Rs. {billDetails.previousBillDues}</td>
                            </tr>
                        )}
                        {billDetails?.discountAmount > 0 && (
                            <tr className="bg-gray-50">
                                <td className="border border-gray-300 px-3 py-2 font-semibold" colSpan="2">Discount ({billDetails.discountPercentage}%):</td>
                                <td className="border border-gray-300 px-3 py-2 text-right font-semibold">- Rs. {billDetails.discountAmount}</td>
                            </tr>
                        )}
                        <tr className="bg-blue-50">
                            <td className="border border-gray-300 px-3 py-2 font-bold" colSpan="2">Total Amount:</td>
                            <td className="border border-gray-300 px-3 py-2 text-right font-bold">Rs. {billDetails?.totalAmount || 0}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        );
    };

    if (!showReceipts) return null;

    return (
        <div className="flex flex-col items-center">
            <div className="mb-4 flex gap-2">
                <button
                    onClick={printEstimateBill}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Print {isEstimate ? 'Estimate' : 'Bill'}
                </button>
            </div>

            <div 
                ref={estimateReceiptRef}
                className="bg-white border border-gray-300 rounded-lg p-6 shadow-sm estimate-receipt"
                style={{ width: `${CARD_WIDTH}px`, minHeight: '500px' }}
            >
                {/* Header Section */}
                <div className="flex justify-between items-start mb-6 header-section">
                    <div className="flex items-start gap-4 company-info">
                        <div className="flex-shrink-0 logo-container">
                            <img 
                                src="/images/logo.png" 
                                alt="Organization Logo"
                                style={{ width: '80px', height: '80px' }}
                                className="object-contain"
                                onLoad={(e) => {
                                    // Hide placeholder when image loads successfully
                                    e.target.nextSibling.style.display = 'none';
                                }}
                                onError={(e) => {
                                    // Show placeholder when image fails to load
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                }}
                            />
                            <div 
                                className="logo-placeholder" 
                                style={{ 
                                    display: 'none', // Hidden by default
                                    width: '80px', 
                                    height: '80px', 
                                    backgroundColor: '#f3f4f6', 
                                    border: '1px solid #d1d5db',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '12px',
                                    color: '#6b7280',
                                    fontWeight: 'bold'
                                }}
                            >
                                LOGO
                            </div>
                        </div>
                        <div className="flex flex-col gap-2 company-details">
                            <div className="font-bold text-2xl">Nidhi Tech Labs</div>
                            <div className="text-sm">Birgunj, Nepal</div>
                            <div className="text-xs">Phone: +977-51-123456</div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 text-right">
                        <div><strong>Estimate No:</strong> EST-{new Date().getFullYear()}{String(new Date().getMonth() + 1).padStart(2, '0')}-001</div>
                        <div><strong>Date:</strong> {new Date().toLocaleDateString()}</div>
                    </div>
                </div>

                {/* Title */}
                <div className="font-bold text-xl text-center mb-3 document-title">
                    {isEstimate ? 'FEE ESTIMATE' : 'BILL'}
                </div>

                {/* Month and Academic Information */}
                {isEstimate && (
                    <div className="mb-3 text-center academic-info">
                        <div className="flex items-center justify-center gap-6 text-sm">
                            <div className="flex items-center gap-2">
                                <span className="text-blue-600 font-semibold">Month:</span>
                                <span className="font-medium">{getCurrentMonthName()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-gray-600">Academic Year:</span>
                                <span className="font-medium">{getCurrentAcademicYear()}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-gray-600">Period:</span>
                                <span className="font-medium">{getCurrentAcademicPeriod()}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Student Information */}
                <div className="mb-3 text-sm student-info">
                    <div><strong>Student:</strong> {studentInfo?.studentName || 'Student Name'}</div>
                    <div><strong>Class:</strong> {studentInfo?.className || 'Class Name'}</div>
                    <div><strong>Roll No:</strong> {studentInfo?.rollNo || 'Roll Number'}</div>
                </div>

                {/* Fee Components Table */}
                {renderEstimateTable()}

                {/* Footer Section */}
                <div className="mt-8 flex justify-between items-end footer-section">
                    <div className="text-sm notes">
                        <p><strong>Note:</strong> This is a computer generated {isEstimate ? 'estimate' : 'bill'}.</p>
                        <p><strong>Billing Period:</strong> {getCurrentMonthName()} - {getCurrentAcademicPeriod()}</p>
                        <p><strong>Terms:</strong> Payment is due within 15 days of {isEstimate ? 'estimate' : 'bill'} generation.</p>
                        <p><strong>Late Fee:</strong> Rs. 50 per day after due date.</p>
                    </div>
                    <div className="text-center signature">
                        <div className="border-t-2 border-gray-400 w-32 mt-8 mb-2 signature-line"></div>
                        <p className="text-sm">Authorized Signature</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

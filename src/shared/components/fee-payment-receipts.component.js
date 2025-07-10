import { PaymentService } from "@/services";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

export default function FeePaymentReceiptsComponent({ billId, showReceipts }) {

    const paymentReceiptRef = useRef();

    const { data } = useSession();
    const [paymentReceipts, setPaymentReceipts] = useState([]);

    useEffect(() => {
        if (showReceipts && billId) {
            PaymentService.getPaymentReceipts(billId).then(data => {
                setPaymentReceipts(data);
            }).catch(error => { });
        }
    }, [billId, showReceipts])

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

    return (
        <div>
            <div ref={paymentReceiptRef}>
                {paymentReceipts.map(paymentReceipt =>
                    <div key={paymentReceipt.id} className="p-4 my-8 bg-white w-full font-medium text-gray-500 border border-gray-200 dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 shadow-lg rounded-lg">
                        <div className="mb-4 mt-3 flex">
                            <table className="w-full">
                                <tbody>
                                    <tr>
                                        {/*<td>*/}
                                        {/*    <img src="/images/logo.png" alt="" width="200" />*/}
                                        {/*</td>*/}
                                        <td>
                                            <p className="text-center text-xl font-bold text-gray-900 dark:text-white ">{data.org.fullName}</p>
                                            <p className="text-center text-sm text-gray-900 dark:text-white">{data.org.fullAddress}</p>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                        </div>
                        <p className="text-center font-bold text-gray-900 dark:text-white">Receipt</p>
                        <div className="flex justify-between mt-4">
                            <p className="text-left text-sm text-gray-900 dark:text-white">Reference: <span className="font-bold">#{paymentReceipt.billId}</span></p>
                            <p className="text-right text-sm text-gray-900 dark:text-white">Receipt No.: <span className="font-bold">{paymentReceipt.id}</span></p>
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

                            {/*<div className="flex justify-end pr-4 mr-4 mt-6">*/}
                            {/*    <img src="/images/signature.png" alt="" width="100" />*/}
                            {/*</div>*/}
                            <div className="text-right text-sm text-gray-900 dark:text-white mt-6 sm:mt-8">Received by: <span className="ml-1 font-bold">{paymentReceipt.recievedBy}</span></div>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex justify-end mt-4">
                <svg onClick={printPaymentReceipts} className="w-8 h-8 text-gray-600 dark:text-white cursor-pointer" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M16.444 18H19a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h2.556M17 11V5a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v6h10ZM7 15h10v4a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-4Z" />
                </svg>
            </div>
        </div>
    )
}
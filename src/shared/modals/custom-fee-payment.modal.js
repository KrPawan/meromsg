import { BillingService, FeesService, PaymentService } from "@/services";
import { useEffect, useRef, useState } from "react";
import { useLoader, useToaster } from "../contexts";
import { Constants } from "../models";
import FeePaymentReceiptsModal from "./fee-payment-receipts.modal";
import { FeePaymentReceiptsComponent } from "../components";

export default function CustomFeePaymentModal({ studentId, closeModal, isOpen }) {

    const modalRef = useRef();

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();

    const [currentStep, setCurrentStep] = useState(1);
    const [availableFeeComponents, setAvailableFeeComponents] = useState([]);
    const [selectedComponents, setSelectedComponents] = useState([]);
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);
    const [billDetails, setBillDetails] = useState({ 
        billId: "", 
        subTotal: 0, 
        totalAmount: 0, 
        discountAmount: 0, 
        discountPercentage: 0, 
        previousBillDues: 0, 
        amountReceived: 0 
    });
    const [isReceiptOpen, setIsReceiptOpen] = useState(false);

    const getAvailableFeeComponents = async () => {
        try {
            const feeComponents = await FeesService.getAllFeeComponentsAsync();
            setAvailableFeeComponents(feeComponents);
        } catch (error) {
            console.error('Error fetching fee components:', error);
        }
    }

    useEffect(() => {
        if (isOpen && studentId) {
            getAvailableFeeComponents();
            setSelectedComponents([]);
            setCurrentStep(1);
            setBillDetails({ 
                billId: "", 
                subTotal: 0, 
                totalAmount: 0, 
                discountAmount: 0, 
                discountPercentage: 0, 
                previousBillDues: 0, 
                amountReceived: 0 
            });
        }
    }, [isOpen, studentId])

    const toggleComponent = (component) => {
        setSelectedComponents(prev => {
            const exists = prev.find(c => c.id === component.id);
            if (exists) {
                return prev.filter(c => c.id !== component.id);
            } else {
                return [...prev, { ...component, customAmount: component.amount }];
            }
        });
    }

    const updateComponentAmount = (componentId, amount) => {
        setSelectedComponents(prev => 
            prev.map(c => c.id === componentId ? { ...c, customAmount: amount } : c)
        );
    }

    const calculateBillDetails = () => {
        let subTotal = 0;
        selectedComponents.forEach(component => {
            subTotal += (+component.customAmount || 0);
        });

        let total = subTotal;
        let discountPercentage = 0;
        if (billDetails.discountAmount) {
            discountPercentage = ((billDetails.discountAmount / subTotal) * 100);
            if (discountPercentage % 1 != 0) {
                discountPercentage = discountPercentage.toFixed(2);
            }
            total -= (+billDetails.discountAmount);
        }

        setBillDetails(prev => ({ 
            ...prev, 
            subTotal: subTotal, 
            totalAmount: total, 
            discountPercentage: discountPercentage 
        }));
    }

    useEffect(() => {
        calculateBillDetails();
    }, [selectedComponents, billDetails.discountAmount]);

    const generateBill = () => {
        const billData = {
            ...billDetails,
            feeComponents: selectedComponents.map(component => ({
                name: component.name,
                amount: component.customAmount,
                feeComponentId: component.id
            }))
        };
        
        BillingService.generateCustomBillAsync(studentId, billData).then(data => {
            setBillDetails((prev) => ({ ...prev, billId: data }));
        }).catch(error => { 
            showToaster("error", "Failed to generate bill");
        });
    }

    const payStudentFee = () => {
        setIsFormSubmitted(true);
        if (billDetails.paymentDetails.payments.some(p => !p.paymentMethod || !p.amount) || !billDetails.paymentDetails.paidBy) return;

        showLoader();
        PaymentService.savePaymentAsync(billDetails.billId, billDetails.paymentDetails).then(data => {
            showToaster("success", "Payment successful");
            hideLoader();
            closeModal();
            openPaymentReceiptsModal();
        }).catch(error => { 
            console.log(error);
            showToaster("error", "Payment failed");
        });
    }

    const openPaymentReceiptsModal = () => {
        closeModal(); // Close the custom payment modal
        setIsReceiptOpen(true);
    }

    const closePaymentReceiptsModal = () => {
        setIsReceiptOpen(false);
    }

    return (
        <>
            <div id="customFeePaymentModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
                <div className="relative p-4 w-full max-w-screen-lg h-full">
                    {/* <!-- Modal content --> */}
                    <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                        {/* <!-- Modal header --> */}
                        <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Custom Fee Payment
                            </h3>
                            <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        {/* <!-- Modal body --> */}
                        <div>
                            <ol className="flex items-center w-full justify-between mb-8 px-6">
                                <li className={`flex items-center space-x-2.5 rtl:space-x-reverse ${currentStep == 1 ? 'text-blue-600 dark:text-blue-500' : 'text-gray-500 dark:text-gray-400'} ${currentStep > 1 ? 'cursor-pointer' : ''}`} onClick={() => currentStep > 1 && setCurrentStep(1)}>
                                    <span className={`flex items-center justify-center w-8 h-8 border rounded-full shrink-0 ${currentStep == 1 ? 'border-blue-600 dark:border-blue-500' : 'border-gray-500 dark:border-gray-400'}`}>
                                        1
                                    </span>
                                    <span>
                                        <h3 className="font-medium">Select Components</h3>
                                    </span>
                                </li>
                                <li className={`flex items-center space-x-2.5 rtl:space-x-reverse ${currentStep == 2 ? 'text-blue-600 dark:text-blue-500' : 'text-gray-500 dark:text-gray-400'} ${currentStep > 2 ? 'cursor-pointer' : ''}`} onClick={() => currentStep > 2 && setCurrentStep(2)}>
                                    <span className={`flex items-center justify-center w-8 h-8 border rounded-full shrink-0 ${currentStep == 2 ? 'border-blue-600 dark:border-blue-500' : 'border-gray-500 dark:border-gray-400'}`}>
                                        2
                                    </span>
                                    <span>
                                        <h3 className="font-medium">Proceed Bill</h3>
                                    </span>
                                </li>
                                <li className={`flex items-center space-x-2.5 rtl:space-x-reverse ${currentStep == 3 ? 'text-blue-600 dark:text-blue-500' : 'text-gray-500 dark:text-gray-400'}`}>
                                    <span className={`flex items-center justify-center w-8 h-8 border rounded-full shrink-0 ${currentStep == 3 ? 'border-blue-600 dark:border-blue-500' : 'border-gray-500 dark:border-gray-400'}`}>
                                        3
                                    </span>
                                    <span>
                                        <h3 className="font-medium">Payment</h3>
                                    </span>
                                </li>
                            </ol>

                            <div className="px-6 ms-2 me-2">
                                {currentStep == 1 &&
                                    <SelectComponentsComponent 
                                        availableFeeComponents={availableFeeComponents}
                                        selectedComponents={selectedComponents}
                                        toggleComponent={toggleComponent}
                                        updateComponentAmount={updateComponentAmount}
                                        setSelectedComponents={setSelectedComponents}
                                    />
                                }

                                {currentStep == 2 &&
                                    <GenerateCustomBillComponent 
                                        selectedComponents={selectedComponents} 
                                        billDetails={billDetails} 
                                        setBillDetails={setBillDetails} 
                                    />
                                }

                                {currentStep == 3 &&
                                    <PreviewAndPayBillComponent 
                                        feeComponents={selectedComponents.map(component => ({
                                            name: component.name,
                                            amount: component.customAmount
                                        }))}
                                        billDetails={billDetails} 
                                        setBillDetails={setBillDetails} 
                                        isFormSubmitted={isFormSubmitted} 
                                        openPaymentReceiptsModal={openPaymentReceiptsModal} 
                                    />
                                }
                            </div>

                            <div className="flex justify-end sm:mt-8 mt-6">
                                {currentStep == 1 &&
                                
                                    <button type="button"
                                        className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-semibold rounded-lg text-base px-6 py-2.5 shadow-md transition-all duration-150 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800"
                                        onClick={() => setCurrentStep(2)}
                                        disabled={selectedComponents.length === 0}>
                                        Proceed bill
                                    </button>
                                }
                                {currentStep == 2 &&
                                    <button type="button"
                                        className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-semibold rounded-lg text-base px-6 py-2.5 shadow-md transition-all duration-150 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800"
                                        onClick={() => { setCurrentStep(3); generateBill(); }}>
                                        Confirm and pay
                                    </button>
                                }
                                {currentStep == 3 && (billDetails.totalAmount - billDetails.amountReceived > 0) &&
                                    <button type="button"
                                        className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-semibold rounded-lg text-base px-6 py-2.5 shadow-md transition-all duration-150 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800"
                                        onClick={payStudentFee}>
                                        Pay
                                    </button>
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <FeePaymentReceiptsModal billId={billDetails.billId} isOpen={isReceiptOpen} closeModal={closePaymentReceiptsModal} />
        </>
    )
}

function SelectComponentsComponent({ availableFeeComponents, selectedComponents, toggleComponent, updateComponentAmount, setSelectedComponents }) {
    return (
        <div>
            <h4 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Select Fee Components</h4>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">
                                <input 
                                    type="checkbox" 
                                    className="form-checkbox h-4 w-4 text-blue-600"
                                    checked={selectedComponents.length === availableFeeComponents.length && availableFeeComponents.length > 0}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            setSelectedComponents(availableFeeComponents.map(c => ({ ...c, customAmount: c.amount })));
                                        } else {
                                            setSelectedComponents([]);
                                        }
                                    }}
                                />
                            </th>
                            <th scope="col" className="px-6 py-3">Component Name</th>
                            <th scope="col" className="px-6 py-3">Pay Frequency</th>
                            <th scope="col" className="px-6 py-3 text-right">Default Amount</th>
                            <th scope="col" className="px-6 py-3 text-right">Custom Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {availableFeeComponents.map((component) => {
                            const isSelected = selectedComponents.find(c => c.id === component.id);
                            return (
                                <tr key={component.id} className="border-b border-gray-200 dark:border-gray-700">
                                    <td className="px-6 py-2">
                                        <input 
                                            type="checkbox" 
                                            className="form-checkbox h-4 w-4 text-blue-600"
                                            checked={!!isSelected}
                                            onChange={() => toggleComponent(component)}
                                        />
                                    </td>
                                    <td className="px-6 py-2 text-gray-900 dark:text-white">{component.name}</td>
                                    <td className="px-6 py-2 text-gray-600 dark:text-gray-400">{component.payFrequency}</td>
                                    <td className="px-6 py-2 text-right text-gray-900 dark:text-white">₹{component.amount || 0}</td>
                                    <td className="px-6 py-2 text-right">
                                        <input 
                                            type="number" 
                                            min="0" 
                                            step="0.01"
                                            className="w-24 px-2 py-1 rounded border border-gray-300 dark:bg-gray-700 dark:text-white text-sm text-right"
                                            value={isSelected ? isSelected.customAmount : ''}
                                            onChange={(e) => updateComponentAmount(component.id, e.target.value)}
                                            disabled={!isSelected}
                                            placeholder="Custom amount"
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            
            {selectedComponents.length > 0 && (
                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <h5 className="font-semibold mb-2 text-gray-900 dark:text-white">Selected Components Summary</h5>
                    <div className="space-y-2">
                        {selectedComponents.map((component, index) => (
                            <div key={component.id} className="flex justify-between text-sm">
                                <span className="text-gray-700 dark:text-gray-300">{component.name}</span>
                                <span className="font-medium text-gray-900 dark:text-white">₹{component.customAmount || 0}</span>
                            </div>
                        ))}
                        <div className="border-t pt-2 mt-2">
                            <div className="flex justify-between font-semibold">
                                <span className="text-gray-900 dark:text-white">Total:</span>
                                <span className="text-gray-900 dark:text-white">₹{selectedComponents.reduce((sum, c) => sum + (+c.customAmount || 0), 0)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function GenerateCustomBillComponent({ selectedComponents, billDetails, setBillDetails }) {

    const handleDiscountAmountChange = (e) => {
        const { value } = e.target;
        recalculateBillDetails(selectedComponents, value);
    }

    const handleDiscountPercentageChange = (e) => {
        const { value } = e.target;
        const discountAmount = ((+value) * (+billDetails.subTotal)) / 100;
        recalculateBillDetails(selectedComponents, discountAmount);
    }

    const recalculateBillDetails = (allComponents, discountAmount) => {
        let subTotal = 0;
        allComponents.forEach(fs => {
            subTotal += (+fs.customAmount || 0);
        });

        let discountPercentage = 0;
        if (discountAmount) {
            discountPercentage = ((discountAmount / subTotal) * 100);
            if (discountPercentage % 1 != 0) {
                discountPercentage = discountPercentage.toFixed(2);
            }
        }

        let total = subTotal - (+discountAmount);
        total += (+billDetails.previousBillDues);

        setBillDetails((prev) => ({ ...prev, subTotal: subTotal, totalAmount: total, discountAmount: discountAmount, discountPercentage: discountPercentage, note: "" }));
    }

    return (
        <>
            <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="ps-3 py-3">S.No.</th>
                        <th scope="col" className="px-6 py-3">Name</th>
                        <th scope="col" className="px-6 py-3 text-right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {selectedComponents.map((component, index) =>
                        <tr key={index}>
                            <td className="ps-3">{index + 1}</td>
                            <td className="px-6 py-2">
                                <p className="font-medium text-gray-900 whitespace-nowrap dark:text-white">{component.name}</p>
                            </td>
                            <td className="px-6 py-2 text-right">
                                <p className="text-gray-900 whitespace-nowrap dark:text-white">{component.customAmount}</p>
                            </td>
                        </tr>
                    )}
                    <tr className="border-t">
                        <td className="ps-3 py-3"></td>
                        <td className="px-6 py-3">
                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Sub Total:</p>
                        </td>
                        <td className="px-6 py-3 text-right">
                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {billDetails.subTotal}</p>
                        </td>
                    </tr>
                    <tr>
                        <td className="ps-3"></td>
                        <td className="px-6 py-1">
                            <div className="flex items-center">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white mr-3">Discount:</p>
                                <input type="text" name="name" id="name" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-32 text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 text-right" placeholder="" value={billDetails.discountPercentage} onChange={handleDiscountPercentageChange} />
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white ml-1">%</p>
                            </div>
                        </td>
                        <td className="px-6 py-1">
                            <div className="flex items-center justify-end">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white mr-1">Rs.</p>
                                <input type="text" name="name" id="name" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-32 text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 text-right" placeholder="" value={billDetails.discountAmount} onChange={handleDiscountAmountChange} />
                            </div>
                        </td>
                    </tr>
                    {billDetails.previousBillDues > 0 &&
                        <tr className="border-t">
                            <td className="ps-3 py-3"></td>
                            <td className="px-6 py-3">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Previous bill dues:</p>
                            </td>
                            <td className="px-6 py-3 text-right">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {billDetails.previousBillDues}</p>
                            </td>
                        </tr>
                    }
                    <tr className="border-t">
                        <td className="ps-3 py-3"></td>
                        <td className="px-6 py-3">
                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Total:</p>
                        </td>
                        <td className="px-6 py-3 text-right">
                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {billDetails.totalAmount}</p>
                        </td>
                    </tr>
                </tbody>
            </table>

            <div className="sm:col-span-2 mt-6">
                <label htmlFor="note" className="block mb-2 text-xs font-medium text-gray-900 dark:text-white">Note (Optional)</label>
                <textarea type="text" name="note" id="note"
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                    placeholder="Note (Optional)" value={billDetails.note} onChange={(e) => setBillDetails((prev) => ({ ...prev, note: e.target.value }))}>
                </textarea>
            </div>
        </>
    );
}

function PreviewAndPayBillComponent({ feeComponents, billDetails, setBillDetails, isFormSubmitted, openPaymentReceiptsModal }) {

    const [paymentDetails, setPaymentDetails] = useState({ totalPaymentAmount: billDetails.totalAmount - billDetails.amountReceived, remainingAmount: 0, paidBy: "", payments: [{ paymentMethod: "cash", amount: billDetails.totalAmount - billDetails.amountReceived, availablePaymentOptions: Constants.PaymentMethods }] })
    const [showReceipts, setShowReceipts] = useState(false);

    useEffect(() => {
        updatePaymentDetails([{ paymentMethod: "cash", amount: billDetails.totalAmount - billDetails.amountReceived, availablePaymentOptions: Constants.PaymentMethods }]);
    }, [])

    const addNewPaymentMethod = () => {
        const newPayments = [...paymentDetails.payments, { paymentMethod: "", amount: "", availablePaymentOptions: [] }];
        updatePaymentDetails(newPayments);
    }

    const deletePaymentMethod = (index) => {
        const newPayments = [...paymentDetails.payments];
        newPayments.splice(index, 1);

        updatePaymentDetails(newPayments);
    }

    const onPaymentChange = (index, e) => {
        const { name, value } = e.target;
        let newPayments = [...paymentDetails.payments];
        newPayments[index][name] = value;
        updatePaymentDetails(newPayments);
    }

    const updatePaymentDetails = (newPayments) => {
        const usedPaymentMethods = newPayments.map(p => p.paymentMethod);
        newPayments.forEach(payment => {
            payment.availablePaymentOptions = Constants.PaymentMethods.filter(pm => pm.id == payment.paymentMethod || !usedPaymentMethods.includes(pm.id));
        });

        let totalPaymentAmount = 0;
        newPayments.forEach(payment => {
            totalPaymentAmount += (+payment.amount);
        });

        const newPaymentDetails = { totalPaymentAmount: totalPaymentAmount, remainingAmount: billDetails.totalAmount - billDetails.amountReceived - totalPaymentAmount, payments: newPayments, paidBy: paymentDetails.paidBy };
        setPaymentDetails(newPaymentDetails);
        setBillDetails((prev) => ({ ...prev, paymentDetails: newPaymentDetails }));
    }

    const onPaidByChange = (e) => {
        const { value } = e.target;
        setPaymentDetails((prev) => ({ ...prev, paidBy: value }));
        setBillDetails((prev) => ({ ...prev, paymentDetails: { ...prev.paymentDetails, paidBy: value } }));
    }

    return (
        <>
            <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="ps-3 py-3">S.No.</th>
                        <th scope="col" className="px-6 py-3">Name</th>
                        <th scope="col" className="px-6 py-3 text-right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    {feeComponents.map((feeComponent, index) =>
                        <tr key={index}>
                            <td className="ps-3">{index + 1}</td>
                            <td className="px-6 py-2">
                                <p className="font-medium text-gray-900 whitespace-nowrap dark:text-white">{feeComponent.name}</p>
                            </td>
                            <td className="px-6 py-2 text-right">
                                <p className="text-gray-900 whitespace-nowrap dark:text-white">{feeComponent.amount}</p>
                            </td>
                        </tr>
                    )}
                    <tr className="border-t">
                        <td className="ps-3 py-3"></td>
                        <td className="px-6 py-3">
                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Sub Total:</p>
                        </td>
                        <td className="px-6 py-3 text-right">
                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {billDetails.subTotal}</p>
                        </td>
                    </tr>
                    <tr className="border-t">
                        <td className="ps-3 py-3"></td>
                        <td className="px-6 py-3">
                            <div className="flex items-center">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white mr-3">Discount:</p>
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">{billDetails.discountPercentage}%</p>
                            </div>
                        </td>
                        <td className="px-6 py-3">
                            <div className="flex items-center justify-end">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {billDetails.discountAmount}</p>
                            </div>
                        </td>
                    </tr>
                    {billDetails.previousBillDues > 0 &&
                        <tr className="border-t">
                            <td className="ps-3 py-3"></td>
                            <td className="px-6 py-3">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Previous bill dues:</p>
                            </td>
                            <td className="px-6 py-3 text-right">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {billDetails.previousBillDues}</p>
                            </td>
                        </tr>
                    }
                    <tr className="border-t">
                        <td className="ps-3 py-3"></td>
                        <td className="px-6 py-3">
                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Total:</p>
                        </td>
                        <td className="px-6 py-3 text-right">
                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {billDetails.totalAmount}</p>
                        </td>
                    </tr>
                    {billDetails.amountReceived > 0 &&
                        <tr className="border-t">
                            <td className="ps-3 py-3"></td>
                            <td className="px-6 py-3">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Amount Received:</p>
                            </td>
                            <td className="px-6 py-3 text-right">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {billDetails.amountReceived}</p>
                            </td>
                        </tr>
                    }
                    {billDetails.amountReceived > 0 &&
                        <tr className="border-t">
                            <td className="ps-3 py-3"></td>
                            <td className="px-6 py-3">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Dues Amount:</p>
                            </td>
                            <td className="px-6 py-3 text-right">
                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {billDetails.totalAmount - billDetails.amountReceived}</p>
                            </td>
                        </tr>
                    }
                </tbody>
            </table>

            {billDetails.note &&
                <div className="sm:col-span-2 mt-6">
                    <label htmlFor="note" className="block mb-2 text-xs font-medium text-gray-900 dark:text-white">Note (Optional)</label>
                    <p className="text-gray-900 whitespace-nowrap dark:text-white text-sm">{billDetails.note}</p>
                </div>
            }

            <p className="text-center text-xl font-bold text-gray-900 dark:text-white my-6">Payment details</p>

            {(billDetails.totalAmount - billDetails.amountReceived > 0) &&
                <>
                    <label htmlFor="paidBy" className="block text-sm font-bold text-gray-900 dark:text-white">Paid by</label>
                    <input type="text" name="paidBy" id="paidBy" className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-32 text-sm dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 my-4 w-full ${isFormSubmitted && !paymentDetails.paidBy ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'}`} placeholder="Paid by / Payer" value={paymentDetails.paidBy} onChange={onPaidByChange} />


                    <label htmlFor="paymentMethod" className="block text-sm font-bold text-gray-900 dark:text-white">Payment method</label>
                    {paymentDetails.payments.map((payment, index) =>
                        <div key={index} className="grid gap-8 my-4 sm:grid-cols-3 items-center">
                            <select id="paymentMethod" name="paymentMethod" className={`bg-gray-50 border text-gray-900 text-xs rounded-lg focus:ring-primary-600 focus:border-primary-600 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 w-full ${isFormSubmitted && !payment.paymentMethod ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'}`} value={payment.paymentMethod} onChange={(e) => onPaymentChange(index, e)}>
                                <option value="" disabled>Select payment method</option>
                                {payment.availablePaymentOptions.map(pm => <option key={pm.id} value={pm.id}>{pm.name}</option>)}
                            </select>
                            <div className="flex items-center">
                                <span className="mr-1">Rs.</span>
                                <input type="text" name="amount" id="amount" className={`bg-gray-50 border text-gray-900 text-xs rounded-lg focus:ring-primary-600 focus:border-primary-600 block text-xs dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 w-full ${isFormSubmitted && !payment.amount ? 'border-red-300 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'}`} placeholder="000000000" value={payment.amount} onChange={(e) => onPaymentChange(index, e)} />
                            </div>
                            {paymentDetails.payments.length > 1 &&
                                <span className="text-sm text-red-600 dark:hover:text-white">
                                    <svg onClick={() => deletePaymentMethod(index)} className="w-5 h-5 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                                    </svg>
                                </span>
                            }
                        </div>
                    )}

                    {paymentDetails.payments.length < Constants.PaymentMethods.length &&
                        <div className="pb-6">
                            <a className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={addNewPaymentMethod}>New payment method</a>
                        </div>
                    }

                    <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400 mt-6 sm:mt-8">
                        <tbody>
                            <tr className={`border-t ${paymentDetails.remainingAmount == 0 ? 'bg-green-100' : ''}`}>
                                <td className="px-6 py-3">
                                    <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">New Payment Amount</p>
                                </td>
                                <td className="px-6 py-3 text-right">
                                    <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {paymentDetails.totalPaymentAmount}</p>
                                </td>
                            </tr>
                            <tr className={`border-t ${paymentDetails.remainingAmount != 0 ? 'bg-red-100' : ''}`}>
                                <td className="px-6 py-3">
                                    <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Remaining Dues</p>
                                </td>
                                <td className="px-6 py-3 text-right">
                                    <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {paymentDetails.remainingAmount}</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </>
            }
            {(billDetails.totalAmount - billDetails.amountReceived == 0) &&
                <>
                    {(billDetails.totalAmount - billDetails.amountReceived == 0) &&
                        <>
                            <div className="flex items-center justify-center">
                                <span className="text-green-500 dark:hover:text-white">
                                    <svg className="w-32 h-32" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m8.032 12 1.984 1.984 4.96-4.96m4.55 5.272.893-.893a1.984 1.984 0 0 0 0-2.806l-.893-.893a1.984 1.984 0 0 1-.581-1.403V7.04a1.984 1.984 0 0 0-1.984-1.984h-1.262a1.983 1.983 0 0 1-1.403-.581l-.893-.893a1.984 1.984 0 0 0-2.806 0l-.893.893a1.984 1.984 0 0 1-1.403.581H7.04A1.984 1.984 0 0 0 5.055 7.04v1.262c0 .527-.209 1.031-.581 1.403l-.893.893a1.984 1.984 0 0 0 0 2.806l.893.893c.372.372.581.876.581 1.403v1.262a1.984 1.984 0 0 0 1.984 1.984h1.262c.527 0 1.031.209 1.403.581l.893.893a1.984 1.984 0 0 0 2.806 0l.893-.893a1.985 1.985 0 0 1 1.403-.581h1.262a1.984 1.984 0 0 0 1.984-1.984V15.7c0-.527.209-1.031.581-1.403Z" />
                                    </svg>
                                </span>
                            </div>
                            <p className="text-center text-xl dark:text-white">No pending dues.</p>
                        </>
                    }

                    {(billDetails.discountPercentage != 100 && !showReceipts) && <p className="text-center text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={() => setShowReceipts(true)}>Show Receipt</p>}
                    {(billDetails.discountPercentage != 100 && showReceipts) && <p className="text-center text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={() => setShowReceipts(false)}>Hide Receipt</p>}
                    {(billDetails.discountPercentage != 100 && showReceipts) && < FeePaymentReceiptsComponent billId={billDetails.billId} showReceipts={true} />}
                </>
            }
        </>
    );
} 
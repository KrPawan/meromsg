import { BillingService, PaymentService } from "@/services";
import { useEffect, useState } from "react";
import { useLoader, useToaster } from "../contexts";
import { Constants } from "../models";

export default function PayStudentFeeComponent({ classId, studentId, closeModal, isOpen }) {

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();

    const [showAddFeeComponent, setShowAddFeeComponent] = useState(false);
    const [feeStructures, setFeeStructures] = useState([]);
    const [feeComponents, setFeeComponents] = useState([]);
    const [remainingFeeComponents, setRemainingFeeComponents] = useState([]);
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);
    const [showDiscount, setShowDiscount] = useState(false);
    const [fees, setFees] = useState({ subTotal: 0, total: 0, discount: 0, paymentMethod: "cash", transactionId: "", note: "", amountReceived: 0, pendingAmount: 0 });
    const [previousDues, setPreviousDues] = useState(0);
    const [showPartialPayment, setShowPartialPayment] = useState(false);

    const getFeeComponentsAndStructure = () => {
        recalculateTotal([]);
        setFeeStructures([]);
        setFeeComponents([]);
        setRemainingFeeComponents([]);
        setShowDiscount(false);
        setIsFormSubmitted(false);
        setShowAddFeeComponent(false);
        setShowPartialPayment(false);
        BillingService.getBillingDetails(studentId).then(data => {
            if (data.previousDues) {
                setPreviousDues(data.previousDues);
            }
            recalculateTotal(data.feeStructures, fees.discount, data.previousDues);
            setFeeStructures(data.feeStructures);
            setFeeComponents(data.feeComponents);
            setRemainingFeeComponents(data.feeComponents.filter(fc => !data.feeStructures.some(fs => fs.feeComponentId == fc.id)));
        });
    }

    useEffect(() => {
        if (isOpen && classId)
            getFeeComponentsAndStructure();
    }, [isOpen, classId])

    const addNewFeeComponent = () => {
        setFeeStructures([...feeStructures, { isEditable: true, classId: classId, name: "", payFrequency: "onetime", amount: "" }])
    }

    const removeFeeComponent = (index) => {
        const newFeeStructures = [...feeStructures];
        newFeeStructures.splice(index, 1);
        setFeeStructures(newFeeStructures);
        setRemainingFeeComponents(feeComponents.filter(fc => !newFeeStructures.some(fs => fs.feeComponentId == fc.id)));
        recalculateTotal(newFeeStructures, fees.discount, previousDues);
    }

    const selectFromFeeComponents = (e) => {
        const { value } = e.target;
        const component = feeComponents.find(fc => fc.id == value);
        const newFeeStructures = [...feeStructures, { isEditable: true, classId: classId, feeComponentId: value, name: component.name, payFrequency: component.payFrequency, amount: component.amount }];
        setFeeStructures(newFeeStructures);
        setShowAddFeeComponent(false);
        setRemainingFeeComponents(feeComponents.filter(fc => !newFeeStructures.some(fs => fs.feeComponentId == fc.id)));
        recalculateTotal(newFeeStructures, fees.discount, previousDues);
    }

    const handleInputChange = (index, e) => {
        const { name, value } = e.target;
        const updatedStructures = [...feeStructures];
        updatedStructures[index][name] = value;
        setFeeStructures(updatedStructures);
        recalculateTotal(updatedStructures, fees.discount, previousDues);
    }

    const handleFeeChange = (e) => {
        const { name, value } = e.target;
        setFees((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    const handleDiscountChange = (e) => {
        const { value } = e.target;
        recalculateTotal(feeStructures, value, previousDues);
    }

    const removeDiscount = () => {
        setShowDiscount(false);
        recalculateTotal(feeStructures, 0, previousDues);
    }

    const handleAmountReceived = (e) => {
        const { value } = e.target;
        setFees((prev) => ({ ...prev, amountReceived: +value, pendingAmount: fees.total - (+value) }));
    }

    const recalculateTotal = (allComponents, discount, previousDues) => {
        let subTotal = 0;
        allComponents.forEach(fs => {
            subTotal += (+fs.amount || 0);
        });

        subTotal += (+previousDues);

        const total = subTotal - (+discount);

        setFees((prev) => ({ ...prev, subTotal: subTotal, total: total, discount: discount, amountReceived: total, pendingAmount: 0 }));
    }

    const payFee = () => {
        const paymentDetails = {
            studentId: studentId,
            subTotal: fees.subTotal,
            discount: fees.discount,
            total: fees.total,
            paymentMethod: fees.paymentMethod,
            note: fees.note,
            transactionId: fees.transactionId,
            amountReceived: fees.amountReceived,
            pendingAmount: fees.pendingAmount
        };

        showLoader();
        BillingService.payBill(studentId, paymentDetails).then(data => {
            showToaster("success", "Payment successful");
            hideLoader();
            closeModal();
        }).catch(error => { });
    }

    return (
        <div id="addOrUpdateFeeStructureModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
            <div className="relative p-4 w-full max-w-2xl h-full">
                {/* <!-- Modal content --> */}
                <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                    {/* <!-- Modal header --> */}
                    <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Payment
                        </h3>
                        <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                            <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    {/* <!-- Modal body --> */}
                    <div>
                        <div>
                            <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="ps-3 py-3">S.No.</th>
                                        <th scope="col" className="px-6 py-3">Name</th>
                                        {/*<th scope="col" className="px-6 py-3">Frequency</th>*/}
                                        <th scope="col" className="px-6 py-3 text-right">Amount</th>
                                        <th scope="col" className="px-6 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {feeStructures.map((feeStructure, index) =>
                                        <tr key={index}>
                                            <td className="ps-3 col-w-10">{index + 1}</td>
                                            <td className="px-6 py-2 col-w-50">
                                                {!feeStructure.isEditable &&
                                                    <p className="font-medium text-gray-900 whitespace-nowrap dark:text-white">{feeStructure.name}</p>
                                                }
                                                {feeStructure.isEditable &&
                                                    <input type="text" name="name" id="name" className={`bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !feeStructure.name ? 'border-red-300' : ''}`} placeholder="" required="" value={feeStructure.name} onChange={(e) => handleInputChange(index, e)} />
                                                }
                                            </td>
                                            {/*<td className="px-4 py-2">*/}
                                            {/*    <select name="payFrequency" id="payFrequency" className="bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={feeStructure.payFrequency} onChange={(e) => handleInputChange(index, e)}>*/}
                                            {/*        <option value="" disabled>Select option</option>*/}
                                            {/*        {Constants.PayFequency.map(pf => <option key={pf.id} value={pf.id}>{pf.name}</option>)}*/}
                                            {/*    </select>*/}
                                            {/*</td>*/}
                                            <td className="px-6 py-2 col-w-30 text-right">
                                                {!feeStructure.isEditable &&
                                                    <p className="text-gray-900 whitespace-nowrap dark:text-white">{feeStructure.amount}</p>
                                                }
                                                {feeStructure.isEditable &&
                                                    <input type="text" name="amount" id="amount" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="" required="" value={feeStructure.amount} onChange={(e) => handleInputChange(index, e)} />
                                                }
                                            </td>
                                            <td className="px-4 py-2 flex items-center">
                                                {feeStructure.isEditable &&
                                                    <span className="text-sm text-red-600 dark:hover:text-white ml-3">
                                                        <svg onClick={() => removeFeeComponent(index)} className="w-4 h-4 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                                                        </svg>
                                                    </span>
                                                }
                                            </td>
                                        </tr>
                                    )}
                                    {previousDues > 0 &&
                                        <tr>
                                            <td className="ps-3 col-w-10">{feeStructures.length + 1}</td>
                                            <td className="px-6 py-2 col-w-50">
                                                <p className="font-medium text-gray-900 whitespace-nowrap dark:text-white">Previous dues</p>
                                            </td>
                                            <td className="px-6 py-2 col-w-30 text-right">
                                                <p className="text-gray-900 whitespace-nowrap dark:text-white">{previousDues}</p>
                                            </td>
                                            <td className="px-4 py-2 flex items-center">
                                            </td>
                                        </tr>
                                    }
                                    <tr className="border-t">
                                        <td className="ps-3 py-3"></td>
                                        <td className="px-6 py-3 col-w-50">
                                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Sub Total:</p>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {fees.subTotal}</p>
                                        </td>
                                        <td className="px-4 py-3"></td>
                                    </tr>
                                    {true &&
                                        <tr>
                                            <td className="ps-3 col-w-10"></td>
                                            <td className="px-6 py-1 col-w-50">
                                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Discount:</p>
                                            </td>
                                            <td className="px-6 py-1 col-w-30 text-right">
                                                <input type="text" name="name" id="name" className={`bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 text-right ${isFormSubmitted && !feeStructure.name ? 'border-red-300' : ''}`} placeholder="" value={fees.discount  || 0} onChange={handleDiscountChange} />
                                            </td>
                                            <td className="px-4 pt-2 flex items-center">
                                                {/*<span className="text-sm text-red-600 dark:hover:text-white ml-3">*/}
                                                {/*    <svg onClick={removeDiscount} className="w-4 h-4 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">*/}
                                                {/*        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />*/}
                                                {/*    </svg>*/}
                                                {/*</span>*/}
                                            </td>
                                        </tr>
                                    }
                                    <tr className="border-t">
                                        <td className="ps-3 py-3 col-w-10"></td>
                                        <td className="px-6 py-3 col-w-50">
                                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Total:</p>
                                        </td>
                                        <td className="px-6 py-3 col-w-30 text-right">
                                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {fees.total}</p>
                                        </td>
                                        <td className="px-4 py-3"></td>
                                    </tr>

                                    {showPartialPayment && <>
                                        <tr className="border-t">
                                            <td className="ps-3 col-w-10"></td>
                                            <td className="px-6 py-3 col-w-50">
                                                <p className="font-medium text-gray-900 whitespace-nowrap dark:text-white">Pending amount</p>
                                            </td>
                                            <td className="px-6 py-1 col-w-30 text-right">
                                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {fees.pendingAmount}</p>
                                            </td>
                                            <td className="px-4 pt-2 flex items-center">
                                            </td>
                                        </tr>

                                        <tr>
                                            <td className="ps-3 col-w-10"></td>
                                            <td className="px-6 py-1 col-w-50">
                                                <p className="font-medium text-gray-900 whitespace-nowrap dark:text-white">Amount received:</p>
                                            </td>
                                            <td className="px-6 py-1 col-w-30 text-right">
                                                <input type="text" name="name" id="name" className={`bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 text-right font-bold ${isFormSubmitted && !fees.amountReceived ? 'border-red-300' : ''}`} placeholder="" value={fees.amountReceived} onChange={handleAmountReceived} />
                                            </td>
                                            <td className="px-4 pt-2 flex items-center">
                                            </td>
                                        </tr>
                                    </>}

                                    <tr>
                                        <td colSpan="4" className="ps-3 py-3">
                                            {!showPartialPayment && <span className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={() => setShowPartialPayment(true)}>Partial payment</span>}
                                            {/*{showPartialPayment && <span className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={() => setShowPartialPayment(false)}>Hide partial payment</span>}*/}
                                        </td>
                                    </tr>

                                </tbody>
                            </table>
                        </div>
                        <div className="ml-3">
                            {/*<div className="mt-3">*/}
                            {/*    <span className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={addNewFeeComponent}>Add new component</span>*/}
                            {/*</div>*/}
                            {false &&
                                <div className="mt-3">
                                    <span className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={() => setShowDiscount(true)}>Add discount</span>
                                </div>
                            }
                            {/*{remainingFeeComponents.length > 0 &&*/}
                            {/*    <div className="mt-3 flex items-center">*/}
                            {/*        <div className="mr-4">*/}
                            {/*            <span className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={() => setShowAddFeeComponent(true)}>Select from component</span>*/}
                            {/*        </div>*/}
                            {/*        {showAddFeeComponent &&*/}
                            {/*            <select id="category" className="bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded-lg focus:ring-primary-600 focus:border-primary-600 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value="" onChange={selectFromFeeComponents}>*/}
                            {/*                <option value="" disabled>Select component</option>*/}
                            {/*                {remainingFeeComponents.map(fc => <option key={fc.id} value={fc.id}>{fc.name}</option>)}*/}
                            {/*            </select>*/}
                            {/*        }*/}
                            {/*    </div>*/}
                            {/*}*/}
                        </div>
                        <div className="grid gap-4 my-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="paymentMethod" className="block mb-2 text-xs font-medium text-gray-900 dark:text-white">Payment method</label>
                                <select id="paymentMethod" name="paymentMethod" className="bg-gray-50 border border-gray-300 text-gray-900 text-xs w-full rounded-lg focus:ring-primary-600 focus:border-primary-600 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={fees.paymentMethod} onChange={handleFeeChange}>
                                    <option value="" disabled>Select payment method</option>
                                    {Constants.PaymentMethods.map(pm => <option key={pm.id} value={pm.id}>{pm.name}</option>)}
                                </select>
                            </div>
                            {fees.paymentMethod == "online" &&
                                <div>
                                    <label htmlFor="transactionId" className="block mb-2 text-xs font-medium text-gray-900 dark:text-white">Transaction Id</label>
                                    <input type="text" name="transactionId" id="transactionId" className="bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="000000000" value={fees.transactionId} onChange={handleFeeChange} />
                                </div>
                            }
                            <div className="sm:col-span-2">
                                <label htmlFor="note" className="block mb-2 text-xs font-medium text-gray-900 dark:text-white">Comment (Optional)</label>
                                <textarea type="text" name="note" id="note"
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Comment (Optional)" value={fees.note} onChange={handleFeeChange}>
                                </textarea>
                            </div>
                        </div>
                        <div className="flex justify-end mt-6">
                            <button type="button"
                                className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                                onClick={payFee}>
                                Pay
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
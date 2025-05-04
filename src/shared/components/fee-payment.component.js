import { useEffect, useState } from "react";
import { useToaster } from "../contexts";
import { FeesService, PaymentService } from "@/services";

export default function PayStudentFeeComponent({ classId, studentId, closeModal }) {

    const { showToaster } = useToaster();

    const [showAddFeeComponent, setShowAddFeeComponent] = useState(false);
    const [feeStructures, setFeeStructures] = useState([]);
    const [feeComponents, setFeeComponents] = useState([]);
    const [remainingFeeComponents, setRemainingFeeComponents] = useState([]);
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);
    const [showDiscount, setShowDiscount] = useState(false);
    const [fees, setFees] = useState({ subTotal: 0, total: 0, discount: 0 });

    const getFeeComponentsAndStructure = () => {
        FeesService.getClassFeeStructuresAsync(classId).then(data => {
            const feeStructures = data.feeStructures.length > 0 ? data.feeStructures : data.feeComponents;
            recalculateTotal(feeStructures);
            setFeeStructures(feeStructures);
            setFeeComponents(data.feeComponents);
        })
    }

    useEffect(() => {
        if (classId)
            getFeeComponentsAndStructure();
    }, [classId])

    const addNewFeeComponent = () => {
        setFeeStructures([...feeStructures, { isEditable: true, classId: classId, name: "", payFrequency: "onetime", amount: "" }])
    }

    const removeFeeComponent = (index) => {
        const newFeeStructures = [...feeStructures];
        newFeeStructures.splice(index, 1);
        setFeeStructures(newFeeStructures);
        setRemainingFeeComponents(feeComponents.filter(fc => !newFeeStructures.some(fs => fs.feeComponentId == fc.id)));
        recalculateTotal(newFeeStructures);
    }

    const selectFromFeeComponents = (e) => {
        const { value } = e.target;
        const component = feeComponents.find(fc => fc.id == value);
        const newFeeStructures = [...feeStructures, { classId: classId, feeComponentId: value, name: component.name, payFrequency: component.payFrequency, amount: component.amount }];
        setFeeStructures(newFeeStructures);
        setShowAddFeeComponent(false);
        setRemainingFeeComponents(feeComponents.filter(fc => !newFeeStructures.some(fs => fs.feeComponentId == fc.id)));
        recalculateTotal(newFeeStructures);
    }

    const handleInputChange = (index, e) => {
        const { name, value } = e.target;
        const updatedStructures = [...feeStructures];
        updatedStructures[index][name] = value;
        setFeeStructures(updatedStructures);
        recalculateTotal(updatedStructures);
    }

    const handleDiscountChange = (e) => {
        const { value } = e.target;
        recalculateTotal(feeStructures, value);
    }

    const removeDiscount = () => {
        setShowDiscount(false);
        recalculateTotal(feeStructures);
    }

    const recalculateTotal = (allComponents, discount) => {
        let total = 0;
        allComponents.forEach(fs => {
            total += (+fs.amount || 0);
        });

        if (!discount)
            discount = +fees.discount;

        total -= (+discount);

        setFees({ subTotal: total, total: total, discount: discount });
    }

    const payFee = () => {
        const feePayment = {
            studentId: studentId,
            classId: classId,
            subTotal: fees.subTotal,
            discount: fees.discount,
            total: fees.total,
            feeComponents: feeStructures.map(fs => {
                return {
                    id: fs.id,
                    feeComponentId: fs.feeComponentId,
                    name: fs.name,
                    payFrequency: fs.payFrequency,
                    amount: fs.amount
                }
            }),
        };

        PaymentService.saveFeePaymentAsync(feePayment).then(data => {
            showToaster("success", "Fee component save successfully");
            closeModal();
        });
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
                                                <svg className="w-4 h-4 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.779 17.779 4.36 19.918 6.5 13.5m4.279 4.279 8.364-8.643a3.027 3.027 0 0 0-2.14-5.165 3.03 3.03 0 0 0-2.14.886L6.5 13.5m4.279 4.279L6.499 13.5m2.14 2.14 6.213-6.504M12.75 7.04 17 11.28" />
                                                </svg>
                                                <span className="text-sm text-red-600 dark:hover:text-white ml-3">
                                                    <svg onClick={() => removeFeeComponent(index)} className="w-4 h-4 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                                                    </svg>
                                                </span>
                                            </td>
                                        </tr>
                                    )}
                                    <tr className="border-t">
                                        <td className="ps-3 py-3"></td>
                                        <td className="px-6 py-3 col-w-50">
                                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Sub Total</p>
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {fees.subTotal}</p>
                                        </td>
                                        <td className="px-4 py-3"></td>
                                    </tr>
                                    {showDiscount &&
                                        <tr>
                                            <td className="ps-3 col-w-10"></td>
                                            <td className="px-6 py-1 col-w-50">
                                                <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Discount</p>
                                            </td>
                                            <td className="px-6 py-1 col-w-30 text-right">
                                                <input type="number" name="name" id="name" className={`bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 text-right ${isFormSubmitted && !feeStructure.name ? 'border-red-300' : ''}`} placeholder="" required="" onChange={handleDiscountChange} />
                                            </td>
                                            <td className="px-4 pt-2 flex items-center">
                                                <span className="text-sm text-red-600 dark:hover:text-white ml-3">
                                                    <svg onClick={removeDiscount} className="w-4 h-4 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                                                    </svg>
                                                </span>
                                            </td>
                                        </tr>
                                    }
                                    <tr className="border-t">
                                        <td className="ps-3 py-3 col-w-10"></td>
                                        <td className="px-6 py-3 col-w-50">
                                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Total</p>
                                        </td>
                                        <td className="px-6 py-3 col-w-30 text-right">
                                            <p className="font-bold text-gray-900 whitespace-nowrap dark:text-white">Rs. {fees.total}</p>
                                        </td>
                                        <td className="px-4 py-3"></td>
                                    </tr>

                                    <tr>
                                        <td colSpan="4" className="py-2">

                                        </td>
                                    </tr>


                                </tbody>
                            </table>
                        </div>
                        <div className="ml-3">
                            <div className="mt-3">
                                <span className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={addNewFeeComponent}>Add new component</span>
                            </div>
                            {!showDiscount &&
                                <div className="mt-3">
                                    <span className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={() => setShowDiscount(true)}>Add discount</span>
                                </div>
                            }
                            {remainingFeeComponents.length > 0 &&
                                <div className="mt-3 flex items-center">
                                    <div className="mr-4">
                                        <span className="text-sm font-medium text-primary-600 dark:text-primary-500 cursor-pointer" onClick={() => setShowAddFeeComponent(true)}>Select from component</span>
                                    </div>
                                    {showAddFeeComponent &&
                                        <select id="category" className="bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded-lg focus:ring-primary-600 focus:border-primary-600 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value="" onChange={selectFromFeeComponents}>
                                            <option value="" disabled>Select component</option>
                                            {remainingFeeComponents.map(fc => <option key={fc.id} value={fc.id}>{fc.name}</option>)}
                                        </select>
                                    }
                                </div>
                            }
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
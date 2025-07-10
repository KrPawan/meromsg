import { FeesService } from "@/services";
import { useEffect, useState } from "react";
import { useToaster } from "../contexts";
import { Constants } from "../models";

export default function AddOrUpdateFeeStructureModal({ feeComponents, closeModal, selectedClass, fetchData, isVisible }) {

    const { showToaster } = useToaster();

    const [showAddFeeComponent, setShowAddFeeComponent] = useState(false);
    const [feeStructures, setFeeStructures] = useState([]);
    const [remainingFeeComponents, setRemainingFeeComponents] = useState([]);
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);

    useEffect(() => {
        if (isVisible && selectedClass) {
            setFeeStructures(selectedClass.feeStructures);
            setRemainingFeeComponents(feeComponents.filter(fc => !selectedClass.feeStructures.some(fs => fs.feeComponentId == fc.id)));
        }
    }, [isVisible, selectedClass]);

    const addNewFeeComponent = () => {
        setFeeStructures([...feeStructures, { classId: selectedClass.id, name: "", payFrequency: "monthly", amount: "" }])
    }

    const removeFeeComponent = (index) => {
        const newFeeStructures = [...feeStructures];
        newFeeStructures.splice(index, 1);
        setFeeStructures(newFeeStructures);
        setRemainingFeeComponents(feeComponents.filter(fc => !newFeeStructures.some(fs => fs.feeComponentId == fc.id)));
    }

    const selectFromFeeComponents = (e) => {
        const { value } = e.target;
        const component = feeComponents.find(fc => fc.id == value);
        const newFeeStructures = [...feeStructures, { classId: selectedClass.id, feeComponentId: value, name: component.name, payFrequency: component.payFrequency, amount: component.amount }];
        setFeeStructures(newFeeStructures);
        setShowAddFeeComponent(false);
        setRemainingFeeComponents(feeComponents.filter(fc => !newFeeStructures.some(fs => fs.feeComponentId == fc.id)));
    }

    const handleInputChange = (index, e) => {
        const { name, value } = e.target;
        const updatedStructures = [...feeStructures];
        updatedStructures[index][name] = value;
        setFeeStructures(updatedStructures);
    };

    const isFormValid = () => {
        let tempErrors = {};
        if (!feeStructure.name) tempErrors.name = "Component name is required";
        if (!feeStructure.payFrequency) tempErrors.payFrequency = "Last name is required";

        setErrors(tempErrors);
        return Object.keys(tempErrors) == 0;
    }

    const saveFeeStructures = () => {
        setIsFormSubmitted(true);
        if (feeStructures.some(fs => !fs.name)) return;

        FeesService.saveFeeStructuresAsync(selectedClass.id, feeStructures).then(data => {
            showToaster("success", "Fee component save successfully");
            closeModal();
            fetchData();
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
                            Configure fee structure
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
                                        <th scope="col" className="px-6 py-3">Name</th>
                                        <th scope="col" className="px-6 py-3">Frequency</th>
                                        <th scope="col" className="px-6 py-3">Amount</th>
                                        <th scope="col" className="px-6 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {feeStructures.map((feeStructure, index) =>
                                        <tr key={index}>
                                            <td className="px-4 py-2">
                                                <input type="text" name="name" id="name" className={`bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !feeStructure.name ? 'border-red-300' : ''}`} placeholder="" required="" value={feeStructure.name} onChange={(e) => handleInputChange(index, e)} />
                                            </td>
                                            <td className="px-4 py-2">
                                                <select name="payFrequency" id="payFrequency" className="bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value={feeStructure.payFrequency} onChange={(e) => handleInputChange(index, e)}>
                                                    <option value="" disabled>Select option</option>
                                                    {Constants.PayFequency.map(pf => <option key={pf.id} value={pf.id}>{pf.name}</option>)}
                                                </select>
                                            </td>
                                            <td className="px-4 py-2">
                                                <input type="text" name="amount" id="amount" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full text-xs dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="" required="" value={feeStructure.amount} onChange={(e) => handleInputChange(index, e)} />
                                            </td>
                                            <td className="px-4 py-2 flex items-center">
                                                <span className="text-sm text-red-600 dark:hover:text-white ml-3">
                                                    <svg onClick={() => removeFeeComponent(index)} className="w-5 h-5 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                                                    </svg>
                                                </span>
                                            </td>
                                        </tr>
                                    )}

                                    <tr>
                                        <td colSpan="4" className="py-2">
                                            <a className="text-sm font-medium text-primary-600 dark:text-primary-500 ml-3 cursor-pointer" onClick={addNewFeeComponent}>Add New</a>
                                        </td>
                                    </tr>
                                    <tr>
                                        {remainingFeeComponents.length > 0 &&
                                            <td colSpan="2" className="py-2">
                                                <a className="text-sm font-medium text-primary-600 dark:text-primary-500 ml-3 cursor-pointer" onClick={() => setShowAddFeeComponent(true)}>Select from component</a>
                                            </td>
                                        }
                                        {showAddFeeComponent && remainingFeeComponents.length > 0 &&
                                            <td>
                                                <select id="category" className="bg-gray-50 border border-gray-300 text-gray-900 text-xs rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" value="" onChange={selectFromFeeComponents}>
                                                    <option value="" disabled>Select component</option>
                                                    {remainingFeeComponents.map(fc => <option key={fc.id} value={fc.id}>{fc.name}</option>)}
                                                </select>
                                            </td>
                                        }
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div className="flex justify-end mt-8">
                            <button type="button"
                                className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-semibold rounded-lg text-base px-6 py-2.5 shadow-md transition-all duration-150 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800"
                                onClick={saveFeeStructures}>
                                Save changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
import { FeesService } from "@/services";
import { NoResultFoundComponent } from "@/shared/components";
import { useLoader, useRoleGuard, useToaster } from "@/shared/contexts";
import { DeleteConfirmationModal } from "@/shared/modals";
import { Constants } from "@/shared/models";
import { useEffect, useRef, useState } from "react";

export default function FeeComponentsComponent() {
    const modalRef = useRef();

    const [allFeeComponents, setAllFeeComponents] = useState([]);
    const [filteredFeeComponents, setFilteredFeeComponents] = useState([]);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const { hasPrivilege } = useRoleGuard();
    const [selectedFeeComponent, setSelectedFeeComponent] = useState();
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    const fetchAllFeeComponents = async () => {
        setIsDataLoading(true);
        FeesService.getAllFeeComponentsAsync().then(data => {
            data.forEach(d => {
                d.payFrequencyName = Constants.PayFequency.find(f => f.id == d.payFrequency).name;
            })
            setAllFeeComponents(data);
            setFilteredFeeComponents(data);
            setIsDataLoading(false);
        }).catch(error => { })
    }

    useEffect(() => {
        fetchAllFeeComponents();
    }, []);

    const openModal = (id) => {
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            onHide: () => {
                modalRef.current = null;
                setIsPopupOpen(false);
            },
            onShow: () => {
                setIsPopupOpen(true);
            },
            onToggle: () => {
                console.log('modal has been toggled');
            }
        }

        if (!modalRef.current) {
            modalRef.current = new Modal(modalElement, modalOptions);
        }

        modalRef.current.show();
    }

    const closeModal = () => {
        if (modalRef.current) {
            modalRef.current.hide();
            modalRef.current = null;
        }
    }

    const filterFeeComponents = (searchKey) => {
        if (!searchKey) {
            setFilteredFeeComponents(allFeeComponents);
        } else {
            searchKey = searchKey.toLowerCase();
            const data = allFeeComponents.filter(s => s.name.toLowerCase().includes(searchKey));
            setFilteredFeeComponents(data);
        }
    }

    const deleteFeeComponet = () => {
        showLoader();
        FeesService.deleteFeeComponentAsync(selectedFeeComponent.id).then(data => {
            hideLoader();
            closeModal();
            showToaster("success", "Fee component deleted successfully");
            fetchAllFeeComponents();
        }).catch(error => { })
    }

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    {/* <!-- Start coding here --> */}
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden p-4">
                        <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 mb-6">
                            <div className="w-full md:w-1/2">
                                <form className="flex items-center">
                                    <label htmlFor="simple-search" className="sr-only">Search</label>
                                    <div className="relative w-full">
                                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                            <svg aria-hidden="true" className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <input type="text" id="simple-search" placeholder="Search"
                                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                            onChange={(e) => { filterFeeComponents(e.target.value) }} />
                                    </div>
                                </form>
                            </div>
                            <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 items-stretch md:items-center justify-end md:space-x-3 flex-shrink-0">
                                <button type="button"
                                    onClick={() => { openModal('addOrUpdateFeeComponentModal'); setSelectedFeeComponent(null); }}
                                    className="flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    <svg className="h-3.5 w-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                        <path clipRule="evenodd" fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
                                    </svg>
                                    New Component
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-4 py-3">S. No.</th>
                                        <th scope="col" className="px-4 py-3">Component</th>
                                        <th scope="col" className="px-4 py-3">Occurance</th>
                                        <th scope="col" className="px-4 py-3">Default value</th>
                                        <th scope="col" className="px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className={isDataLoading ? "animate-pulse" : ""}>
                                    {!isDataLoading && (filteredFeeComponents.length > 0) && filteredFeeComponents.map((component, index) => <FeeComponentsRowItem key={component.id} index={index + 1} component={component} openModal={openModal} setSelectedComponent={setSelectedFeeComponent} />)}
                                    {isDataLoading && Array.from(Array(20).keys()).map(key => <FeeComponentsRowItemShimmer key={key} />)}
                                </tbody>
                            </table>
                            {!isDataLoading && (filteredFeeComponents.length === 0) && <NoResultFoundComponent />}
                        </div>
                    </div>
                </div>
            </section>
            {<AddOrUpdateFeeComponentsComponent closeModal={closeModal} selectedComponent={selectedFeeComponent} fetchData={fetchAllFeeComponents} showToaster={showToaster} isOpen={isPopupOpen} />}
            {<DeleteConfirmationModal onYesSelected={deleteFeeComponet} onNoSelected={closeModal} closeModal={closeModal} />}
        </>
    )
}

function FeeComponentsRowItem({ index, component, openModal, setSelectedComponent }) {
    return (
        <>
            <tr className="border-b dark:border-gray-700">
                <td className="px-4 py-3">{index}</td>
                <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">{component.name}</td>
                <td className="px-4 py-3">{component.payFrequencyName}</td>
                <td className="px-4 py-3">{component.amount || 'NA'}</td>
                <td className="px-4 py-3 flex items-center">
                    <svg onClick={() => { openModal('addOrUpdateFeeComponentModal'); setSelectedComponent(component); }} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                    </svg>

                    <span className="text-sm text-red-600 dark:hover:text-white ml-3">
                        <svg onClick={() => { openModal('deleteConfimationModal'); setSelectedComponent(component); }} className="w-5 h-5 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                        </svg>
                    </span>
                </td>
            </tr>
        </>
    );
}

function FeeComponentsRowItemShimmer() {
    return (
        <tr className="border-b dark:border-gray-700">
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-44"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-36"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-36"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-44"></div>
            </td>
        </tr>
    );
}

function AddOrUpdateFeeComponentsComponent({ closeModal, selectedComponent, fetchData, showToaster, isOpen }) {

    const [feeComponent, setFeeComponent] = useState({ name: "", payFrequency: "monthly", amount: "", occurances: [], isApplicableForAll: false });
    const [occuranceDetails, setOccuranceDetails] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen && selectedComponent) {
            setFeeComponent(selectedComponent);
            if (selectedComponent.payFrequency == "quaterly" || selectedComponent.payFrequency == "halfyearly")
                setOccuranceDetails({ showOccuranceSelecttion: true, occurance: Constants.PayFequency.find(m => m.id == selectedComponent.payFrequency).occurance });
            else
                setOccuranceDetails({ showOccuranceSelecttion: false, occurance: 0 });

        } else {
            setFeeComponent({ name: "", payFrequency: "monthly", amount: "", occurances: [], isApplicableForAll: false });
            setOccuranceDetails({ showOccuranceSelecttion: false, occurance: 0 });
        }

    }, [isOpen, selectedComponent]);

    const handleInputChange = (e) => {
        let { name, value, checked } = e.target;
        if (name == 'isApplicableForAll') {
            value = checked;
        }

        if (name == "payFrequency") {
            if (value == "quaterly" || value == "halfyearly") {
                setOccuranceDetails({ showOccuranceSelecttion: true, occurance: Constants.PayFequency.find(m => m.id == value).occurance });
            } else {
                setOccuranceDetails({ showOccuranceSelecttion: false, occurance: 0 });
            }

            setFeeComponent((prev) => ({
                ...prev,
                [name]: value,
                occurances: []
            }));
        } else {
            setFeeComponent((prev) => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const addOccurance = (e) => {
        const { value } = e.target;
        let newOccurance = [...feeComponent.occurances, value];
        setFeeComponent((prev) => ({
            ...prev,
            occurances: newOccurance
        }));
    }

    const removeOccurance = (id) => {
        let newOccurance = feeComponent.occurances.filter(o => o != id);
        setFeeComponent((prev) => ({
            ...prev,
            occurances: newOccurance
        }));
    }

    const isFormValid = () => {
        let tempErrors = {};
        if (!feeComponent.name) tempErrors.name = "Component name is required";
        if (!feeComponent.payFrequency) tempErrors.payFrequency = "Last name is required";

        setErrors(tempErrors);
        return Object.keys(tempErrors) == 0;
    }

    const saveFeeComponent = async () => {
        if (!isFormValid()) return;

        (selectedComponent ?
            FeesService.updateFeeComponentAsync(feeComponent.id, feeComponent) :
            FeesService.saveFeeComponentAsync(feeComponent)
        ).then(data => {
            showToaster("success", "Fee component saved successfully");
            closeModal();
            fetchData();
        }).catch(error => {
            showToaster("error", "Error in saving fee component");
        });
    }

    return (
        <div id="addOrUpdateFeeComponentModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
            <div className="relative p-4 w-full max-w-2xl h-full">
                {/* <!-- Modal content --> */}
                <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                    {/* <!-- Modal header --> */}
                    <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Add Fee Component
                        </h3>
                        <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                            <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    {/* <!-- Modal body --> */}
                    <div>
                        <div className="grid gap-4 mb-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Component name</label>
                                <input type="text" name="name" id="name" value={feeComponent.name}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="Component name" required=""
                                    onChange={handleInputChange} />
                                {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
                            </div>
                            <div>
                                <label htmlFor="amount" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Default amount</label>
                                <input type="text" name="amount" id="amount" value={feeComponent.amount}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="1000" required=""
                                    onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="payFrequency" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Pay frequency</label>
                                <select id="payFrequency" name="payFrequency" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={handleInputChange} value={feeComponent.payFrequency}>
                                    {Constants.PayFequency.map(freq => <option key={freq.id} value={freq.id}>{freq.name}</option>)}
                                </select>
                                {errors.payFrequency && <p className="text-red-500 text-xs">{errors.payFrequency}</p>}
                            </div>

                            {occuranceDetails && occuranceDetails.showOccuranceSelecttion &&
                                <div className="sm:col-span-2">
                                    <label htmlFor="occurance" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Occurance <span className="text-xs">(Exactly {occuranceDetails.occurance} allowed)</span></label>
                                    <div className="flex items-center">
                                        <select id="occurance" name="occurance" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 mr-4"
                                            onChange={addOccurance} disabled={occuranceDetails.occurance == feeComponent.occurances.length}>
                                            <option value="" disabled>Select month</option>
                                            {Constants.MonthsOfYear.map(month => <option key={month.id} value={month.id}>{month.name}</option>)}
                                        </select>
                                        <div className="flex">
                                            {Constants.MonthsOfYear.filter(month => feeComponent.occurances.some(id => id == month.id)).map(month =>
                                                <span key={month.id} id="badge-dismiss-dark" className="inline-flex items-center px-2 py-1 mr-4 text-sm font-medium text-gray-800 bg-gray-100 rounded-lg dark:bg-gray-700 dark:text-gray-300">
                                                    {month.name}
                                                    <button type="button" className="inline-flex items-center p-1 ms-2 text-sm text-gray-400 bg-transparent rounded-xs hover:bg-gray-200 hover:text-gray-900 dark:hover:bg-gray-600 dark:hover:text-gray-300" data-dismiss-target="#badge-dismiss-dark" aria-label="Remove" onClick={() => removeOccurance(month.id)}>
                                                        <svg className="w-2 h-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
                                                        </svg>
                                                        <span className="sr-only">Remove badge</span>
                                                    </button>
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            }
                            <div className="flex items-end mb-2">
                                <div className="flex items-center">
                                    <input id="isApplicableForAll" name="isApplicableForAll" type="checkbox"
                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                        onChange={handleInputChange} checked={feeComponent.isApplicableForAll} />
                                    <label htmlFor="isApplicableForAll" className="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Applicable for all students?</label>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button type="button"
                                className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                                onClick={saveFeeComponent}>
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
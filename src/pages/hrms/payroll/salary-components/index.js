import { PayrollService } from "@/services";
import { NoResultFoundComponent } from "@/shared/components";
import { useLoader, useRoleGuard, useToaster } from "@/shared/contexts";
import { DeleteConfirmationModal } from "@/shared/modals";
import { Constants } from "@/shared/models";
import { useEffect, useRef, useState } from "react";

export default function SalaryComponentsComponent() {
    const modalRef = useRef();

    const [allSalaryComponents, setAllSalaryComponents] = useState([]);
    const [filteredSalaryComponents, setFilteredSalaryComponents] = useState([]);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const { hasPrivilege } = useRoleGuard();
    const [selectedSalaryComponent, setSelectedSalaryComponent] = useState();
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    const fetchAllSalaryComponents = async () => {
        setIsDataLoading(true);
        PayrollService.getAllSalaryComponentsAsync().then(data => {
            data.forEach(d => {
                d.componentTypeName = Constants.SalaryComponentType.find(ct => ct.id == d.componentType)?.name || d.componentType;
                d.calculationTypeName = Constants.SalaryCalculationType.find(ct => ct.id == d.calculationType)?.name || d.calculationType;
            })
            setAllSalaryComponents(data);
            setFilteredSalaryComponents(data);
            setIsDataLoading(false);
        }).catch(error => { })
    }

    useEffect(() => {
        fetchAllSalaryComponents();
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

    const filterSalaryComponents = (searchKey) => {
        if (!searchKey) {
            setFilteredSalaryComponents(allSalaryComponents);
        } else {
            searchKey = searchKey.toLowerCase();
            const data = allSalaryComponents.filter(s => s.name.toLowerCase().includes(searchKey));
            setFilteredSalaryComponents(data);
        }
    }

    const deleteFeeComponet = () => {
        showLoader();
        PayrollService.deleteSalaryComponentAsync(selectedSalaryComponent.id).then(data => {
            hideLoader();
            closeModal();
            showToaster("success", "Fee component deleted successfully");
            fetchAllSalaryComponents();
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
                                            onChange={(e) => { filterSalaryComponents(e.target.value) }} />
                                    </div>
                                </form>
                            </div>
                            <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 items-stretch md:items-center justify-end md:space-x-3 flex-shrink-0">
                                <button type="button"
                                    onClick={() => { openModal('addOrUpdateSalaryComponentModal'); setSelectedSalaryComponent(null); }}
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
                                        <th scope="col" className="px-4 py-3">Component name</th>
                                        <th scope="col" className="px-4 py-3">Component type</th>
                                        <th scope="col" className="px-4 py-3">Calculation type</th>
                                        <th scope="col" className="px-4 py-3">Value</th>
                                        <th scope="col" className="px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className={isDataLoading ? "animate-pulse" : ""}>
                                    {!isDataLoading && (filteredSalaryComponents.length > 0) && filteredSalaryComponents.map((component, index) => <SalaryComponentsRowItem key={component.id} index={index + 1} component={component} openModal={openModal} setSelectedComponent={setSelectedSalaryComponent} />)}
                                    {isDataLoading && Array.from(Array(20).keys()).map(key => <SalaryComponentsRowItemShimmer key={key} />)}
                                </tbody>
                            </table>
                            {!isDataLoading && (filteredSalaryComponents.length === 0) && <NoResultFoundComponent />}
                        </div>
                    </div>
                </div>
            </section>
            {<AddOrUpdateSalaryComponentsComponent closeModal={closeModal} selectedComponent={selectedSalaryComponent} fetchData={fetchAllSalaryComponents} showToaster={showToaster} isOpen={isPopupOpen} />}
            {<DeleteConfirmationModal onYesSelected={deleteFeeComponet} onNoSelected={closeModal} closeModal={closeModal} />}
        </>
    )
}

function SalaryComponentsRowItem({ index, component, openModal, setSelectedComponent }) {
    return (
        <>
            <tr className="border-b dark:border-gray-700">
                <td className="px-4 py-3">{index}</td>
                <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">{component.name}</td>
                <td className="px-4 py-3">{component.componentTypeName}</td>
                <td className="px-4 py-3">{component.calculationTypeName}</td>
                <td className="px-4 py-3">{component.value || 'NA'}</td>
                <td className="px-4 py-3 flex items-center">
                    <svg onClick={() => { openModal('addOrUpdateSalaryComponentModal'); setSelectedComponent(component); }} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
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

function SalaryComponentsRowItemShimmer() {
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
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-36"></div>
            </td>
            <td className="px-4 py-3 h-8">
                <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-44"></div>
            </td>
        </tr>
    );
}

function AddOrUpdateSalaryComponentsComponent({ closeModal, selectedComponent, fetchData, showToaster, isOpen }) {

    const [salaryComponent, setSalaryComponent] = useState({ name: "", componentType: "allowance", calculationType: "fixed", value: "" });
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);

    useEffect(() => {
        if (isOpen && selectedComponent) {
            setSalaryComponent(selectedComponent);
        } else {
            setSalaryComponent({ name: "", componentType: "allowance", calculationType: "fixed", value: "" });
        }

    }, [isOpen, selectedComponent]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setSalaryComponent((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const isFormValid = () => {
        return salaryComponent.name && salaryComponent.componentType && salaryComponent.calculationType;
    }

    const saveSalaryComponent = async () => {
        console.log(salaryComponent)
        setIsFormSubmitted(true);
        if (!isFormValid()) return;

        (selectedComponent ?
            PayrollService.updateSalaryComponentAsync(salaryComponent.id, salaryComponent) :
            PayrollService.saveSalaryComponentAsync(salaryComponent)
        ).then(data => {
            showToaster("success", "Fee component saved successfully");
            closeModal();
            fetchData();
        }).catch(error => {
            showToaster("error", "Error in saving fee component");
        });
    }

    return (
        <div id="addOrUpdateSalaryComponentModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
            <div className="relative p-4 w-full max-w-2xl h-full">
                {/* <!-- Modal content --> */}
                <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                    {/* <!-- Modal header --> */}
                    <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Add salary Component
                        </h3>
                        <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                            <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    {/* <!-- Modal body --> */}
                    <div>
                        <div className="grid gap-4 mb-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Component name</label>
                                <input type="text" name="name" id="name" value={salaryComponent.name}
                                    className={`bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500`}
                                    placeholder="Component name" required=""
                                    onChange={handleInputChange} />
                                {/*{errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}*/}
                            </div>
                            <div>
                                <label htmlFor="componentType" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Component type</label>
                                <select id="componentType" name="componentType" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={handleInputChange} value={salaryComponent.componentType}>
                                    {Constants.SalaryComponentType.map(comp => <option key={comp.id} value={comp.id}>{comp.name}</option>)}
                                </select>
                                {/*{errors.payFrequency && <p className="text-red-500 text-xs">{errors.payFrequency}</p>}*/}
                            </div>
                            <div>
                                <label htmlFor="calculationType" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Calculation type</label>
                                <select id="calculationType" name="calculationType" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={handleInputChange} value={salaryComponent.calculationType}>
                                    {Constants.SalaryCalculationType.map(comp => <option key={comp.id} value={comp.id}>{comp.name}</option>)}
                                </select>
                                {/*{errors.payFrequency && <p className="text-red-500 text-xs">{errors.payFrequency}</p>}*/}
                            </div>
                            <div>
                                <label htmlFor="value" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Value {salaryComponent.calculationType == 'fixed' ? '(in amount)' : '(in percentage)'}</label>
                                <input type="text" name="value" id="value" value={salaryComponent.value}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    placeholder="1000" required=""
                                    onChange={handleInputChange} />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button type="button"
                                className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                                onClick={saveSalaryComponent}>
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
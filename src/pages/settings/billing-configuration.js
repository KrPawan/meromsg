import { NumberConfigurationService, OrgService } from "@/services";
import { SmartDatePickerComponent } from "@/shared/components";
import { useLoader, useToaster } from "@/shared/contexts";
import { useEffect, useState } from "react";

export default function BillingConfigurationComponent() {
    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-xl overflow-hidden sm:p-8 p-6">
                        <FiscalYearConfigurationComponent />
                        <div className="my-8">
                            <BillNumberConfigurationComponent />
                        </div>
                        <ReceiptNumberConfigurationComponent />
                    </div>
                </div>
            </section>
        </>
    )
}

function FiscalYearConfigurationComponent() {

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();

    const [fiscalYearDetail, setFiscalYearDetail] = useState({ name: "", startDate: "", endDate: "", status: "" });
    const [isEdit, setIsEdit] = useState(false);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);

    const getFiscalYearDetail = () => {
        setIsDataLoading(true);
        OrgService.getFiscalYearDetailAsync().then(data => {
            if (data)
                setFiscalYearDetail(data);
            else
                setFiscalYearDetail({ name: "", startDate: "", endDate: "", status: "" });
            setIsDataLoading(false);
        }).catch(err => { });
    }

    useEffect(() => {
        getFiscalYearDetail();
    }, [])

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFiscalYearDetail((prev) => ({ ...prev, [id]: value }));
    }

    const saveOrUpdateFiscalYearDetail = async () => {
        setIsFormSubmitted(true);
        if (!fiscalYearDetail.name || !fiscalYearDetail.startDate || !fiscalYearDetail.endDate) {
            return;
        }

        showLoader();
        if (fiscalYearDetail.id) {
            OrgService.updateFiscalYearDetailAsync(fiscalYearDetail.id, fiscalYearDetail).then(data => {
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration updated successfully");
                getFiscalYearDetail();
            }).catch(error => { });
        } else {
            OrgService.saveFiscalYearDetailAsync(fiscalYearDetail).then(data => {
                setFiscalYearDetail((prev) => ({ ...prev, id: data }));
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration added successfully");
                getFiscalYearDetail();
            }).catch(error => { });
        }
    }

    return (
        <>
            <div className="flex items-center justify-between pb-4">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                        <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <h2 className="font-bold text-xl text-gray-900 dark:text-white">Fiscal Year Configuration</h2>
                </div>
                {!isEdit &&
                    <button
                        onClick={() => setIsEdit(true)}
                        className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600"
                    >
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                        </svg>
                        Edit
                    </button>
                }
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-600 dark:text-gray-400 h-full">
                {!isEdit &&
                    <div className={`grid gap-6 mb-8 sm:grid-cols-2 ${isDataLoading ? 'animate-pulse' : ''}`}>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Name</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{fiscalYearDetail.name || 'Not configured'}</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Start date</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{fiscalYearDetail.startDate || 'Not configured'}</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">End date</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{fiscalYearDetail.endDate || 'Not configured'}</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Status</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && (
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${fiscalYearDetail.status === 'ACTIVE'
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                    }`}>
                                    {fiscalYearDetail.status || 'Not configured'}
                                </span>
                            )}
                        </div>
                    </div>
                }
                {isEdit &&
                    <>
                        <div className="grid gap-6 mb-8 sm:grid-cols-2">
                            <div>
                                <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                                <input type="text" name="name" id="name" className={`bg-white dark:bg-gray-800 border text-gray-900 text-sm rounded-lg block w-full p-3 dark:placeholder-gray-400 dark:text-white ${isFormSubmitted && !fiscalYearDetail.name ? 'border-red-300 focus:border-red-600 dark:border-red-600 dark:focus:border-red-500 focus:ring-red-600 dark:focus:ring-red-500' : 'border-gray-300 focus:border-primary-600 dark:border-gray-600 dark:focus:border-primary-500 focus:ring-primary-600 dark:focus:ring-primary-500'}`} placeholder="Fiscal year name" required="" value={fiscalYearDetail.name} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="startDate" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Start date</label>
                                <SmartDatePickerComponent id="startDate" placeholder="Select start date" className={`bg-white dark:bg-gray-800 border text-gray-900 text-sm rounded-lg block w-full p-3 dark:placeholder-gray-400 dark:text-white ${isFormSubmitted && !fiscalYearDetail.startDate ? 'border-red-300 focus:ring-red-600 focus:border-red-600 dark:border-red-600 dark:focus:ring-red-500 dark:focus:border-red-500' : 'border-gray-300 focus:ring-primary-600 focus:border-primary-600 dark:border-gray-600 dark:focus:ring-primary-500 dark:focus:border-primary-500'}`}
                                    onChange={handleInputChange} value={fiscalYearDetail.startDate} />
                            </div>
                            <div>
                                <label htmlFor="endDate" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">End date</label>
                                <SmartDatePickerComponent id="endDate" placeholder="Select end date" className={`bg-white dark:bg-gray-800 border text-gray-900 text-sm rounded-lg block w-full p-3 dark:placeholder-gray-400 dark:text-white ${isFormSubmitted && !fiscalYearDetail.endDate ? 'border-red-300 focus:ring-red-600 focus:border-red-600 dark:border-red-600 dark:focus:ring-red-500 dark:focus:border-red-500' : 'border-gray-300 focus:ring-primary-600 focus:border-primary-600 dark:border-gray-600 dark:focus:ring-primary-500 dark:focus:border-primary-500'}`}
                                    onChange={handleInputChange} value={fiscalYearDetail.endDate} />
                            </div>
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button onClick={() => setIsEdit(false)} className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600">
                                Cancel
                            </button>
                            <button onClick={saveOrUpdateFiscalYearDetail} className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 rounded-lg dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Save changes
                            </button>
                        </div>
                    </>
                }
            </div>
        </>
    )
}

function BillNumberConfigurationComponent() {

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();

    const [billNumberConfiguration, setBillNumberConfiguration] = useState({ prefix: "", suffix: "", startingNumber: "", lastUsedNumber: "" });
    const [isEdit, setIsEdit] = useState(false);
    const [isDataLoading, setIsDataLoading] = useState(true);

    useEffect(() => {
        setIsDataLoading(true);
        NumberConfigurationService.getBillNumberConfigurationAsync().then(data => {
            if (data)
                setBillNumberConfiguration(data);
            setIsDataLoading(false);
        }).catch(err => { })
    }, [])

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setBillNumberConfiguration((prev) => ({ ...prev, [name]: value }));
    }

    const saveOrUpdateBillNumberConfiguration = async (e) => {
        e.preventDefault();
        showLoader();
        if (billNumberConfiguration.id) {
            NumberConfigurationService.updateBillNumberConfigurationAsync(billNumberConfiguration.id, billNumberConfiguration).then(data => {
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration updated successfully");
            }).catch(error => { })
        } else {
            NumberConfigurationService.saveBillNumberConfigurationAsync(billNumberConfiguration).then(data => {
                setBillNumberConfiguration((prev) => ({ ...prev, id: data }));
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration added successfully");
            }).catch(error => { })
        }
    }

    return (
        <>
            <div className="flex items-center justify-between pb-4">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                        <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <h2 className="font-bold text-xl text-gray-900 dark:text-white">Bill Number Configuration</h2>
                </div>
                {!isEdit &&
                    <button
                        onClick={() => setIsEdit(true)}
                        className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600"
                    >
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                        </svg>
                        Edit
                    </button>
                }
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-600 dark:text-gray-400 h-full">
                {!isEdit &&
                    <div className={`grid gap-6 mb-8 sm:grid-cols-2 ${isDataLoading ? 'animate-pulse' : ''}`}>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Prefix</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{billNumberConfiguration.prefix || 'Not configured'}</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Suffix</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{billNumberConfiguration.suffix || 'Not configured'}</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Starting Number</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{billNumberConfiguration.startingNumber || 'Not configured'}</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Last Used Number</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{billNumberConfiguration.lastUsedNumber || 'Not configured'}</p>}
                        </div>
                    </div>
                }
                {isEdit &&
                    <form onSubmit={saveOrUpdateBillNumberConfiguration}>
                        <div className="grid gap-6 mb-8 sm:grid-cols-2">
                            <div>
                                <label htmlFor="prefix" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Prefix</label>
                                <input type="text" name="prefix" id="prefix" className="bg-white dark:bg-gray-800 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-3 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Bill number prefix" value={billNumberConfiguration.prefix} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="suffix" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Suffix</label>
                                <input type="text" name="suffix" id="suffix" className="bg-white dark:bg-gray-800 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-3 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Bill number suffix" value={billNumberConfiguration.suffix} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="startingNumber" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Starting Number</label>
                                <input type="number" name="startingNumber" id="startingNumber" className="bg-white dark:bg-gray-800 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-3 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Starting number" required value={billNumberConfiguration.startingNumber} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="lastUsedNumber" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Last Used Number</label>
                                <input type="text" name="lastUsedNumber" id="lastUsedNumber" className="bg-gray-100 dark:bg-gray-800 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-3 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Last used number" value={billNumberConfiguration.lastUsedNumber} readOnly />
                            </div>
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button onClick={() => setIsEdit(false)} className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600">
                                Cancel
                            </button>
                            <button type="submit" className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 rounded-lg dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Save changes
                            </button>
                        </div>
                    </form>
                }
            </div>
        </>
    )
}

function ReceiptNumberConfigurationComponent() {

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();

    const [receiptNumberConfiguration, setReceiptNumberConfiguration] = useState({ prefix: "", suffix: "", startingNumber: "", lastUsedNumber: "" });
    const [isEdit, setIsEdit] = useState(false);
    const [isDataLoading, setIsDataLoading] = useState(true);

    useEffect(() => {
        setIsDataLoading(true);
        NumberConfigurationService.getReceiptNumberConfigurationAsync().then(data => {
            if (data)
                setReceiptNumberConfiguration(data);
            setIsDataLoading(false);
        }).catch(err => { });
    }, [])

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setReceiptNumberConfiguration((prev) => ({ ...prev, [name]: value }));
    }

    const saveOrUpdateReceiptNumberConfiguration = async (e) => {
        e.preventDefault();
        showLoader();
        if (receiptNumberConfiguration.id) {
            NumberConfigurationService.updateReceiptNumberConfigurationAsync(receiptNumberConfiguration.id, receiptNumberConfiguration).then(data => {
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration updated successfully");
            }).catch(error => { })
        } else {
            NumberConfigurationService.saveReceiptNumberConfigurationAsync(receiptNumberConfiguration).then(data => {
                setReceiptNumberConfiguration((prev) => ({ ...prev, id: data }));
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration added successfully");
            }).catch(error => { })
        }
    }

    return (
        <>
            <div className="flex items-center justify-between pb-4">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                        <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <h2 className="font-bold text-xl text-gray-900 dark:text-white">Receipt Number Configuration</h2>
                </div>
                {!isEdit &&
                    <button
                        onClick={() => setIsEdit(true)}
                        className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600"
                    >
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                        </svg>
                        Edit
                    </button>
                }
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-600 dark:text-gray-400 h-full">
                {!isEdit &&
                    <div className="grid gap-6 mb-8 sm:grid-cols-2">
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Prefix</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{receiptNumberConfiguration.prefix || 'Not configured'}</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Suffix</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{receiptNumberConfiguration.suffix || 'Not configured'}</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Starting Number</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{receiptNumberConfiguration.startingNumber || 'Not configured'}</p>}
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                            <p className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Last Used Number</p>
                            {isDataLoading && <div className="h-4 bg-gray-300 rounded dark:bg-gray-600 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-900 text-sm dark:text-white">{receiptNumberConfiguration.lastUsedNumber || 'Not configured'}</p>}
                        </div>
                    </div>
                }
                {isEdit &&
                    <form onSubmit={saveOrUpdateReceiptNumberConfiguration}>
                        <div className="grid gap-6 mb-8 sm:grid-cols-2">
                            <div>
                                <label htmlFor="prefix" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Prefix</label>
                                <input type="text" name="prefix" id="prefix" className="bg-white dark:bg-gray-800 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-3 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Receipt number prefix" value={receiptNumberConfiguration.prefix} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="suffix" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Suffix</label>
                                <input type="text" name="suffix" id="suffix" className="bg-white dark:bg-gray-800 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-3 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Receipt number suffix" value={receiptNumberConfiguration.suffix} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="startingNumber" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Starting Number</label>
                                <input type="number" name="startingNumber" id="startingNumber" className="bg-white dark:bg-gray-800 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-3 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Starting number" required value={receiptNumberConfiguration.startingNumber} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="lastUsedNumber" className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Last Used Number</label>
                                <input type="text" name="lastUsedNumber" id="lastUsedNumber" className="bg-gray-100 dark:bg-gray-800 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-3 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Last used number" value={receiptNumberConfiguration.lastUsedNumber} readOnly />
                            </div>
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button onClick={() => setIsEdit(false)} className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:ring-gray-300 rounded-lg border border-gray-200 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600">
                                Cancel
                            </button>
                            <button type="submit" className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 rounded-lg dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Save changes
                            </button>
                        </div>
                    </form>
                }
            </div>
        </>
    )
}
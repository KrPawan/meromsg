import { NumberConfigurationService, OrgService } from "@/services";
import { useLoader, useToaster } from "@/shared/contexts";
import { useEffect, useState } from "react";
import { DatePickerComponent } from "../../shared/components";

export default function BillingConfigurationComponent() {
    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden sm:p-8 p-6">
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
            <div className="flex items-center justify-between pb-1">
                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center">Fiscal Year Configuration</h2>
                {!isEdit &&
                    <svg onClick={() => setIsEdit(true)} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer mr-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                    </svg>
                }
            </div>
            <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 h-full">
                {!isEdit &&
                    <div className={`grid gap-4 mb-8 sm:grid-cols-2 ${isDataLoading ? 'animate-pulse' : ''}`}>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Name</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{fiscalYearDetail.name || 'NA'}</p>}
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Start date</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{fiscalYearDetail.startDate || 'NA'}</p>}
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">End date</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{fiscalYearDetail.endDate || 'NA'}</p>}
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Status</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{fiscalYearDetail.status || 'NA'}</p>}
                        </div>
                    </div>
                }
                {isEdit &&
                    <>
                        <div className="grid gap-4 mb-8 sm:grid-cols-2">
                            <div>
                                <label htmlFor="name" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Name</label>
                                <input type="text" name="name" id="name" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Fiscal year name" required="" value={fiscalYearDetail.name} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="suffix" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Start date</label>
                                <DatePickerComponent id="startDate" placeholder="Select start date" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={handleInputChange} value={fiscalYearDetail.startDate} />
                            </div>
                            <div>
                                <label htmlFor="startingNumber" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">End date</label>
                                <DatePickerComponent id="endDate" placeholder="Select end date" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    onChange={handleInputChange} value={fiscalYearDetail.endDate} />
                            </div>

                        </div>
                        <div className="flex justify-end">
                            <div>
                                <button onClick={() => setIsEdit(false)} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800 mr-3">
                                    Cancel
                                </button>
                                <button onClick={saveOrUpdateFiscalYearDetail} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Save changes
                                </button>
                            </div>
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

    const saveOrUpdateBillNumberConfiguration = async () => {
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
            <div className="flex items-center justify-between pb-1">
                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center">Bill Number Configuration</h2>
                {!isEdit &&
                    <svg onClick={() => setIsEdit(true)} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer mr-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                    </svg>
                }
            </div>
            <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 h-full">
                {!isEdit &&
                    <div className={`grid gap-4 mb-8 sm:grid-cols-2 ${isDataLoading ? 'animate-pulse' : ''}`}>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Prefix</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{billNumberConfiguration.prefix || 'NA'}</p>}
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Suffix</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{billNumberConfiguration.suffix || 'NA'}</p>}
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Starting Number</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{billNumberConfiguration.startingNumber || 'NA'}</p>}
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Last Used Number</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{billNumberConfiguration.lastUsedNumber || 'NA'}</p>}
                        </div>
                    </div>
                }
                {isEdit &&
                    <>
                        <div className="grid gap-4 mb-8 sm:grid-cols-2">
                            <div>
                                <label htmlFor="prefix" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Prefix</label>
                                <input type="text" name="prefix" id="prefix" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number prefix" required="" value={billNumberConfiguration.prefix} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="suffix" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Suffix</label>
                                <input type="text" name="suffix" id="suffix" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number suffix" required="" value={billNumberConfiguration.suffix} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="startingNumber" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Starting Number</label>
                                <input type="number" name="startingNumber" id="startingNumber" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number starting number" required="" value={billNumberConfiguration.startingNumber} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="lastUsedNumber" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Last Used Number</label>
                                <input type="text" name="lastUsedNumber" id="lastUsedNumber" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Last used roll number" required="" value={billNumberConfiguration.lastUsedNumber} readOnly />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <div>
                                <button onClick={() => setIsEdit(false)} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800 mr-3">
                                    Cancel
                                </button>
                                <button onClick={saveOrUpdateBillNumberConfiguration} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Save changes
                                </button>
                            </div>
                        </div>
                    </>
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

    const saveOrUpdateReceiptNumberConfiguration = async () => {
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
            <div className="flex items-center justify-between pb-1">
                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center">Receipt Number Configuration</h2>
                {!isEdit &&
                    <svg onClick={() => setIsEdit(true)} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer mr-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                    </svg>
                }
            </div>
            <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 h-full">
                {!isEdit &&
                    <div className="grid gap-4 mb-8 sm:grid-cols-2">
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Prefix</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {<p className="text-gray-600 text-sm dark:text-gray-400">{receiptNumberConfiguration.prefix || 'NA'}</p>}
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Suffix</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{receiptNumberConfiguration.suffix || 'NA'}</p>}
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Starting Number</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{receiptNumberConfiguration.startingNumber || 'NA'}</p>}
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Last Used Number</p>
                            {isDataLoading && <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-32"></div>}
                            {!isDataLoading && <p className="text-gray-600 text-sm dark:text-gray-400">{receiptNumberConfiguration.lastUsedNumber || 'NA'}</p>}
                        </div>
                    </div>
                }
                {isEdit &&
                    <>
                        <div className="grid gap-4 mb-8 sm:grid-cols-2">
                            <div>
                                <label htmlFor="prefix" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Prefix</label>
                                <input type="text" name="prefix" id="prefix" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number prefix" required="" value={receiptNumberConfiguration.prefix} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="suffix" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Suffix</label>
                                <input type="text" name="suffix" id="suffix" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number suffix" required="" value={receiptNumberConfiguration.suffix} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="startingNumber" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Starting Number</label>
                                <input type="number" name="startingNumber" id="startingNumber" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number starting number" required="" value={receiptNumberConfiguration.startingNumber} onChange={handleInputChange} />
                            </div>
                            <div>
                                <label htmlFor="lastUsedNumber" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Last Used Number</label>
                                <input type="text" name="lastUsedNumber" id="lastUsedNumber" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Last used roll number" required="" value={receiptNumberConfiguration.lastUsedNumber} readOnly />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <div>
                                <button onClick={() => setIsEdit(false)} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800 mr-3">
                                    Cancel
                                </button>
                                <button onClick={saveOrUpdateReceiptNumberConfiguration} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Save changes
                                </button>
                            </div>
                        </div>
                    </>
                }
            </div>
        </>
    )
}
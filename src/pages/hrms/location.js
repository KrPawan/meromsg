import { OrgService } from '@/services';
import { NoResultFoundComponent } from '@/shared/components';
import { useToaster } from '@/shared/contexts';
import { DeleteConfirmationModal } from '@/shared/modals';
import { Modal } from 'flowbite';
import { useEffect, useRef, useState } from 'react';

export default function LocationComponent() {

    const { showToaster } = useToaster();
    const modalRef = useRef();
    const [allLocations, setAllLocations] = useState([]);
    const [filteredLocations, setFilteredLocations] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const getAllLocations = () => {
        setIsDataLoading(true);
        OrgService.getAllLocationsAsync().then(data => {
            setSelectedLocation(null);
            setAllLocations(data);
            setFilteredLocations(data);
            setIsDataLoading(false);
        }).catch(error => { })
    }

    useEffect(() => {
        getAllLocations();
    }, []);

    const openModal = (id) => {
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            onHide: () => {
                modalRef.current = null;
                setIsModalOpen(false);
            },
            onShow: () => {
                setIsModalOpen(true);
            },
            onToggle: () => {
                console.log('modal has been toggled');
            }
        }

        modalRef.current = new Modal(modalElement, modalOptions);

        modalRef.current.show();
    }

    const closeModal = () => {
        if (modalRef.current) {
            setSelectedLocation(null);
            modalRef.current.hide();
            modalRef.current = null;
        }
    }

    const filterLocations = (searckKey) => {
        if (searckKey) {
            searckKey = searckKey.toLowerCase();
            const filteredData = allLocations.filter(role => role.name.toLowerCase().includes(searckKey));
            setFilteredLocations(filteredData);
        } else {
            setFilteredLocations(allLocations);
        }
    }

    const deleteLocation = () => {
        OrgService.deleteLocationAsync(selectedLocation.id).then(data => {
            showToaster("success", "Location deleted successfully");
            closeModal();
            getAllLocations();
        }).catch(error => {
            showToaster("error", error);
            closeModal();
        })
    }

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 md:space-x-4 pt-5 pb-6">
                        <div className="w-full md:w-1/2">
                            <form className="flex items-center">
                                <label htmlFor="simple-search" className="sr-only">Search</label>
                                <div className="relative w-full">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                        <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <input type="text" id="simple-search" placeholder="Search" onChange={(e) => filterLocations(e.target.value)}
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                    />
                                </div>
                            </form>
                        </div>
                        <div className="w-full md:w-auto flex flex-col md:flex-row space-y-2 md:space-y-0 items-stretch md:items-center justify-end md:space-x-3 flex-shrink-0">
                            <button type="button" onClick={() => openModal('addOrUpdateLocationModal')}
                                className="flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                <svg className="h-3.5 w-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path clipRule="evenodd" fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
                                </svg>
                                New
                            </button>
                        </div>
                    </div>
                    <div>
                        {isDataLoading && Array.from(Array(5).keys()).map(key => <LocationCardItemShimmer key={key} />)}
                        {!isDataLoading && filteredLocations.length > 0 && filteredLocations.map(location => <LocationCardItem key={location.id} location={location} setSelectedLocation={setSelectedLocation} openModal={openModal} />)}
                        {!isDataLoading && filteredLocations.length == 0 && <NoResultFoundComponent />}
                    </div>
                </div>
            </section>

            {allLocations && <AddOrUpdateLocationModal ref={modalRef} closeModal={closeModal} selectedLocation={selectedLocation} fetchData={getAllLocations} isModalOpen={isModalOpen} />}
            {allLocations && <DeleteConfirmationModal onYesSelected={deleteLocation} onNoSelected={closeModal} closeModal={closeModal} />}
        </>
    )
}

function LocationCardItem({ location, setSelectedLocation, openModal }) {
    return (
        <div className="mb-3 bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{location.name}</h2>
                <div className="flex items-center gap-1">
                    <svg onClick={() => { setSelectedLocation(location); openModal("addOrUpdateLocationModal"); }}
                        className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                    </svg>
                    <span className="w-6 h-6 text-red-600 dark:hover:text-white cursor-pointer">
                        <svg onClick={() => { setSelectedLocation(location); openModal("deleteConfimationModal") }} className="w-5 h-5 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z" />
                        </svg>
                    </span>
                </div>
            </div>
            <p className="text-xs mb-2">{location.description}</p>
            <div className="grid gap-4 sm:grid-cols-3 text-sm">
                <div>
                    <p>Street address</p>
                    <p>{location.city || 'NA'}</p>
                </div>
                <div>
                    <p>City</p>
                    <p>{location.city || 'NA'}</p>
                </div>
                <div>
                    <p>State</p>
                    <p>{location.state || 'NA'}</p>
                </div>
                <div>
                    <p>Postal code</p>
                    <p>{location.postalCode || 'NA'}</p>
                </div>
                <div>
                    <p>Country</p>
                    <p>{location.country || 'NA'}</p>
                </div>
            </div>
        </div>
    )
}

function LocationCardItemShimmer() {
    return (
        <div className="mb-3 bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
            <div className="h-6 bg-gray-200 rounded-full dark:bg-gray-700 w-36 mb-2"></div>
            <div className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-64 mb-2"></div>
        </div>
    )
}

function AddOrUpdateLocationModal({ selectedLocation, closeModal, fetchData, isModalOpen }) {

    const { showToaster } = useToaster();

    const [location, setLocation] = useState(selectedLocation ?? { name: "", description: "", streetAddress: "", city: "", state: "", postalCode: "", country: "" });
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);

    useEffect(() => {
        if (selectedLocation && isModalOpen) {
            setLocation(selectedLocation);
        } else {
            setLocation({ name: "", description: "", streetAddress: "", city: "", state: "", postalCode: "", country: "" });
        }
        setIsFormSubmitted(false);
    }, [selectedLocation, isModalOpen]);

    const saveOrUpdateLocation = () => {
        setIsFormSubmitted(true);
        if (!location.name) return;

        (selectedLocation ?
            OrgService.updateLocationAsync(selectedLocation.id, location) :
            OrgService.saveLocationAsync(location)
        ).then(data => {
            showToaster("success", selectedLocation ? "Location updated successfully" : "Location added successfully");
            closeModal();
            fetchData();
        }).catch(error => {
            showToaster("error", error)
        })
    }

    const handleInputChange = (e) => {
        const { value, name } = e.target;
        setLocation((prev) => ({
            ...prev,
            [name]: value
        }))

    }

    return (<>
        {/* <!-- Main modal --> */}
        <div id="addOrUpdateLocationModal" tabIndex="-1" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
            <div className="relative p-4 w-full max-w-2xl h-full">
                {/* <!-- Modal content --> */}
                <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                    {/* <!-- Modal header --> */}
                    <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {selectedLocation ? "Update location" : "Create new location"}
                        </h3>
                        <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                    </div>
                    {/* <!-- Modal body --> */}
                    <div>
                        <div className="grid gap-4 mb-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label htmlFor="name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Name</label>
                                <input type="text" name="name" id="name" value={location.name} onChange={handleInputChange}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !location.name ? 'border-red-600 focus:border-red-600 dark:border-red-600' : 'border-gray-300 focus:border-primary-600 dark:border-gray-600'}`} placeholder="Location name" />
                            </div>
                            <div>
                                <label htmlFor="city" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">City</label>
                                <input type="text" name="city" id="city" value={location.city} onChange={handleInputChange}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !location.city ? 'border-red-600 focus:border-red-600 dark:border-red-600' : 'border-gray-300 focus:border-primary-600 dark:border-gray-600'}`} placeholder="City name" />
                            </div>
                            <div>
                                <label htmlFor="state" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">State</label>
                                <input type="text" name="state" id="state" value={location.state} onChange={handleInputChange}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !location.state ? 'border-red-600 focus:border-red-600 dark:border-red-600' : 'border-gray-300 focus:border-primary-600 dark:border-gray-600'}`} placeholder="State name" />
                            </div>
                            <div>
                                <label htmlFor="postalCode" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Postal Code</label>
                                <input type="text" name="postalCode" id="postalCode" value={location.postalCode} onChange={handleInputChange}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !location.postalCode ? 'border-red-600 focus:border-red-600 dark:border-red-600' : 'border-gray-300 focus:border-primary-600 dark:border-gray-600'}`} placeholder="Postal code" />
                            </div>
                            <div>
                                <label htmlFor="country" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Country</label>
                                <input type="text" name="country" id="country" value={location.country} onChange={handleInputChange}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !location.country ? 'border-red-600 focus:border-red-600 dark:border-red-600' : 'border-gray-300 focus:border-primary-600 dark:border-gray-600'}`} placeholder="Country name" />
                            </div>
                            <div className="sm:col-span-2">
                                <label htmlFor="streetAddress" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Street Address</label>
                                <input type="text" name="streetAddress" id="streetAddress" value={location.streetAddress} onChange={handleInputChange}
                                    className={`bg-gray-50 border text-gray-900 text-sm rounded-lg focus:ring-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 ${isFormSubmitted && !location.streetAddress ? 'border-red-600 focus:border-red-600 dark:border-red-600' : 'border-gray-300 focus:border-primary-600 dark:border-gray-600'}`} placeholder="Street Address" />
                            </div>
                            <div className="sm:col-span-2">
                                <label htmlFor="description" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Description</label>
                                <textarea id="description" rows="2" name="description" value={location.description} onChange={handleInputChange}
                                    className="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Description here..."></textarea>
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button type="button" onClick={saveOrUpdateLocation} className="text-white inline-flex items-center bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">
                                {selectedLocation ? "Update" : "Save"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </>)
}

import { FileUploadService, UserService } from '@/services';
import { useToaster } from '@/shared/contexts';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import { AddOrUpdateUserModal } from '@/shared/modals';

export default function UserDetails() {

    let modalRef = useRef();
    const router = useRouter();

    const { showToaster } = useToaster();
    const { userid } = router.query; // Get studentid from URL

    const [currentUser, setCurrentUser] = useState();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchUserDetails = async () => {
        UserService.getUserAsync(userid).then(data => {
            setCurrentUser(data);
        }).catch(err => {
            showToaster("error", err);
        });
    };

    useEffect(() => {
        if (userid) {
            fetchUserDetails();
        }
    }, [userid]);

    const openModal = (id) => {
        const modalElement = document.querySelector(`#${id}`);
        const modalOptions = {
            // placement: 'bottom-right',
            // backdrop: 'dynamic',
            // backdropClasses: 'bg-gray-900/50 dark:bg-gray-900/80 fixed inset-0 z-40',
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

    return (
        <div>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden">
                        <div className="lg:grid lg:grid-cols-2 lg:gap-8 xl:gap-16 py-8">
                            {currentUser && <UserProfile currentUser={currentUser} openModal={openModal} setCurrentUser={setCurrentUser} />}
                            {!currentUser && <UserProfileShimmer />}
                        </div>
                    </div>
                </div>
            </section>
            {currentUser && <AddOrUpdateUserModal closeModal={closeModal} selectedUser={currentUser} fetchData={fetchUserDetails} isModalOpen={isModalOpen} />}
        </div>
    )
}

function UserProfile({ currentUser, openModal, setCurrentUser }) {

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!e.target.files[0]) return;

        const formData = new FormData();
        formData.append('file', e.target.files[0]);

        FileUploadService.uploadFile(`action=profileimage&id=${currentUser.id}&type=user`, formData).then(data => {
            setCurrentUser((prev) => ({ ...prev, imageUrl: data.imageUrl }))
        }).catch(error => {
            console.log(error);
        })
    };

    return (<>
        <div className="shrink-0 max-w-md lg:max-w-lg mx-auto">
            <div className="text-center text-gray-500 dark:text-gray-400">
                {/*<svg className="mx-auto w-36 h-36 text-gray-400 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">*/}
                {/*    <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />*/}
                {/*</svg>*/}
                <label htmlFor="dropzone-file">
                    <div className="mx-auto w-36 h-36 text-gray-400 dark:text-white group relative flex items-center justify-center">
                        {/*<!-- Default SVG (Visible by default) -->*/}

                        {!currentUser.imageUrl &&
                            <svg className="absolute inset-0 w-36 h-36 text-gray-400 dark:text-white transition-opacity duration-300 group-hover:opacity-0"
                                xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd"
                                    d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z"
                                    clipRule="evenodd" />
                            </svg>
                        }
                        {currentUser.imageUrl &&
                            <img className="mx-auto object-contain mb-4 w-36 h-36 rounded-full transition-opacity duration-300 group-hover:opacity-0" src={currentUser.imageUrl} alt={currentUser.firstName} />
                        }

                        {/*<!-- Hover SVG (Visible only on hover) -->*/}
                        <svg
                            className="w-11 h-11 text-gray-500 dark:text-gray-400 absolute transition-opacity duration-300 opacity-0 group-hover:opacity-100 cursor-pointer"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 20 16">
                            <path
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2" />
                        </svg>
                    </div>
                    <input id="dropzone-file" type="file" className="hidden" onChange={handleUpload} />
                </label>



                <h3 className="mb-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                    <span>{currentUser.firstName} {currentUser.lastName}</span>
                </h3>
                {/* <p>Roll no: {currentStudent.rollno ?? "NA"}</p>
                <p>Class: {currentStudent.classid ?? "NA"} {currentStudent.sectionid ?? ""}</p> */}
                <ul className="flex justify-center mt-4 space-x-4">
                    <li>
                        <span onClick={() => openModal("addOrUpdateUserModal")} className="flex items-center p-2 text-base font-medium text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group cursor-pointer">
                            {/* <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg> */}
                            <svg className="w-6 h-6 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd" d="M5 8a4 4 0 1 1 7.796 1.263l-2.533 2.534A4 4 0 0 1 5 8Zm4.06 5H7a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h2.172a2.999 2.999 0 0 1-.114-1.588l.674-3.372a3 3 0 0 1 .82-1.533L9.06 13Zm9.032-5a2.907 2.907 0 0 0-2.056.852L9.967 14.92a1 1 0 0 0-.273.51l-.675 3.373a1 1 0 0 0 1.177 1.177l3.372-.675a1 1 0 0 0 .511-.273l6.07-6.07a2.91 2.91 0 0 0-.944-4.742A2.907 2.907 0 0 0 18.092 8Z" clipRule="evenodd" />
                            </svg>

                        </span>
                    </li>
                </ul>
            </div>
        </div>

        <div className="mt-6 sm:mt-8 lg:mt-0 flex justify-center p-6">
            <div>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Email: {currentUser.email}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Phone number: {currentUser.phoneNumber}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Date of birth: {currentUser.dateOfBirth}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Qualification: {currentUser.qualification}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Experience: {currentUser.experience}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Date of joining: {currentUser.dateOfJoining}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Specilization: {currentUser.specilization}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Emergency contact: {currentUser.emergencyContact}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Current address: {currentUser.currentAddress}
                </p>
                <p className="mb-6 text-gray-500 dark:text-gray-400">
                    Permanent address: {currentUser.permanentAddress}
                </p>
            </div>
        </div>
    </>)
}

function UserProfileShimmer() {
    return (<>
        <div className="shrink-0 max-w-md lg:max-w-lg mx-auto animate-pulse">
            <div className="text-center text-gray-500 dark:text-gray-400">
                <svg className="mx-auto w-36 h-36 text-gray-400 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                </svg>

                <div className="mt-3 flex justify-center">
                    <div className="mb-1 h-4 bg-gray-400 rounded-full dark:bg-gray-700 w-36"></div>
                </div>

                <ul className="flex justify-center mt-4 space-x-4">
                    <li>
                        <span className="flex items-center p-2">
                            <svg className="w-6 h-6 text-gray-400 transition duration-75 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd" d="M5 8a4 4 0 1 1 7.796 1.263l-2.533 2.534A4 4 0 0 1 5 8Zm4.06 5H7a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h2.172a2.999 2.999 0 0 1-.114-1.588l.674-3.372a3 3 0 0 1 .82-1.533L9.06 13Zm9.032-5a2.907 2.907 0 0 0-2.056.852L9.967 14.92a1 1 0 0 0-.273.51l-.675 3.373a1 1 0 0 0 1.177 1.177l3.372-.675a1 1 0 0 0 .511-.273l6.07-6.07a2.91 2.91 0 0 0-.944-4.742A2.907 2.907 0 0 0 18.092 8Z" clipRule="evenodd" />
                            </svg>
                        </span>
                    </li>
                    <li>
                        <a className="flex items-center p-2">
                            <svg className="w-6 h-6 text-gray-400 transition duration-75 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 17.345a4.76 4.76 0 0 0 2.558 1.618c2.274.589 4.512-.446 4.999-2.31.487-1.866-1.273-3.9-3.546-4.49-2.273-.59-4.034-2.623-3.547-4.488.486-1.865 2.724-2.899 4.998-2.31.982.236 1.87.793 2.538 1.592m-3.879 12.171V21m0-18v2.2" />
                            </svg>
                        </a>
                    </li>
                </ul>
            </div>
        </div>

        <div className="mt-6 sm:mt-8 lg:mt-0 flex justify-center">
            <div className="animate-pulse">
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
                <div className="h-2 mb-6 bg-gray-400 rounded-full dark:bg-gray-700 w-44"></div>
            </div>
        </div>
    </>)
}
import { DutySheetService, FileUploadService, HRMSService, PayrollService, UserService } from '@/services';
import { SmartDatePickerComponent } from '@/shared/components';
import { useToaster } from '@/shared/contexts';
import { AddOrUpdateUserModal, AddUpdateDutySheetModal, DeleteConfirmationModal } from '@/shared/modals';
import { Constants } from '@/shared/models';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';

export default function UserDetails() {

    let modalRef = useRef();
    const router = useRouter();

    const { showToaster } = useToaster();
    const { userid } = router.query; // Get studentid from URL

    const [currentUser, setCurrentUser] = useState();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [attendanceLogs, setAttendanceLogs] = useState([]);
    const [attendanceLoading, setAttendanceLoading] = useState(false);
    const [attendanceError, setAttendanceError] = useState(null);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [leaveLoading, setLeaveLoading] = useState(false);
    const [leaveError, setLeaveError] = useState(null);
    const [activeTab, setActiveTab] = useState('profile');
    const [dutySheets, setDutySheets] = useState([]);
    const [dutySheetLoading, setDutySheetLoading] = useState(false);
    const [dutySheetError, setDutySheetError] = useState(null);
    const [isDutySheetModalOpen, setIsDutySheetModalOpen] = useState(false);
    const [selectedDutySheet, setSelectedDutySheet] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [dutySheetToDelete, setDutySheetToDelete] = useState(null);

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

    useEffect(() => {
        if (currentUser?.id) {
            setAttendanceLoading(true);
            setAttendanceError(null);
            // Fetch last 30 days attendance logs
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(endDate.getDate() - 29);
            HRMSService.getEmployeeAttendanceAsync(currentUser.id, startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0])
                .then(data => setAttendanceLogs(data || []))
                .catch(err => setAttendanceError('Failed to load attendance logs'))
                .finally(() => setAttendanceLoading(false));
            // Fetch leave requests
            setLeaveLoading(true);
            setLeaveError(null);
            HRMSService.getEmployeeLeaveApplicationsAsync(currentUser.id)
                .then(data => setLeaveRequests(data || []))
                .catch(err => setLeaveError('Failed to load leave requests'))
                .finally(() => setLeaveLoading(false));
            // Fetch duty sheets
            setDutySheetLoading(true);
            setDutySheetError(null);
            DutySheetService.getDutySheetsByUserId(currentUser.id)
                .then(data => setDutySheets(data || []))
                .catch(err => setDutySheetError('Failed to load duty sheets'))
                .finally(() => setDutySheetLoading(false));
        }
    }, [currentUser?.id]);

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

    const getDayName = (day) => {
        const days = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        return days[day] || 'Unknown';
    };

    return (
        <div>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="bg-white dark:bg-gray-800 relative shadow-lg sm:rounded-lg overflow-hidden">
                        <div className="lg:grid lg:gap-8 xl:gap-16 py-8">
                            {currentUser && <UserProfile currentUser={currentUser} openModal={openModal} setCurrentUser={setCurrentUser} activeTab={activeTab} setActiveTab={setActiveTab} attendanceLoading={attendanceLoading} attendanceError={attendanceError} attendanceLogs={attendanceLogs} leaveRequests={leaveRequests} leaveLoading={leaveLoading} leaveError={leaveError} dutySheets={dutySheets} dutySheetLoading={dutySheetLoading} dutySheetError={dutySheetError} setIsDutySheetModalOpen={setIsDutySheetModalOpen} setSelectedDutySheet={setSelectedDutySheet} setIsDeleteModalOpen={setIsDeleteModalOpen} setDutySheetToDelete={setDutySheetToDelete} />}
                            {!currentUser && <UserProfileShimmer />}
                        </div>
                    </div>
                </div>
            </section>
            {currentUser && <AddOrUpdateUserModal closeModal={closeModal} selectedUser={currentUser} fetchData={fetchUserDetails} isModalOpen={isModalOpen} />}
            {currentUser && <AddUpdateDutySheetModal isOpen={isDutySheetModalOpen} onClose={() => setIsDutySheetModalOpen(false)} dutySheet={selectedDutySheet} userId={currentUser.id} onSuccess={() => {
                setDutySheetLoading(true);
                DutySheetService.getDutySheetsByUserId(currentUser.id)
                    .then(data => setDutySheets(data || []))
                    .catch(err => setDutySheetError('Failed to load duty sheets'))
                    .finally(() => setDutySheetLoading(false));
            }} />}
            {currentUser && <DeleteConfirmationModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={async () => {
                try {
                    await DutySheetService.deleteDutySheet(dutySheetToDelete.id);
                    showToaster('success', 'Duty sheet deleted successfully');
                    setDutySheetLoading(true);
                    DutySheetService.getDutySheetsByUserId(currentUser.id)
                        .then(data => setDutySheets(data || []))
                        .catch(err => setDutySheetError('Failed to load duty sheets'))
                        .finally(() => setDutySheetLoading(false));
                } catch (error) {
                    showToaster('error', 'Failed to delete duty sheet');
                } finally {
                    setIsDeleteModalOpen(false);
                    setDutySheetToDelete(null);
                }
            }} title="Delete Duty Sheet" message={`Are you sure you want to delete this duty sheet for ${dutySheetToDelete ? getDayName(dutySheetToDelete.day) : ''} Period ${dutySheetToDelete?.periodId}?`} />}
        </div>
    )
}

function UserProfile({ currentUser, openModal, setCurrentUser, activeTab, setActiveTab, attendanceLoading, attendanceError, attendanceLogs, leaveRequests, leaveLoading, leaveError, dutySheets, dutySheetLoading, dutySheetError, setIsDutySheetModalOpen, setSelectedDutySheet, setIsDeleteModalOpen, setDutySheetToDelete }) {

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

    useEffect(() => {
        window.initFlowbite && window.initFlowbite();
    }, [])

    const [shiftHistory, setShiftHistory] = useState([]);
    const [currentShift, setCurrentShift] = useState(null);
    const [shiftForm, setShiftForm] = useState({ shiftStart: '', shiftEnd: '', effectiveFrom: '' });
    const [shiftLoading, setShiftLoading] = useState(false);
    const [shiftError, setShiftError] = useState(null);
    const [shiftSuccess, setShiftSuccess] = useState(null);

    useEffect(() => {
        if (currentUser?.id && activeTab === 'shift') {
            loadShiftData();
        }
    }, [currentUser?.id, activeTab]);

    const loadShiftData = async () => {
        setShiftLoading(true);
        setShiftError(null);
        setShiftSuccess(null);
        try {
            const today = new Date().toISOString().split('T')[0];
            const shift = await HRMSService.getCurrentEmployeeShiftAsync(currentUser.id, today);
            setCurrentShift(shift);
            const history = await HRMSService.getEmployeeShiftHistoryAsync(currentUser.id);
            setShiftHistory(history);
        } catch (err) {
            setShiftError('Failed to load shift data');
        } finally {
            setShiftLoading(false);
        }
    };

    const handleShiftFormChange = (e) => {
        const { name, value } = e.target;
        setShiftForm(prev => ({ ...prev, [name]: value }));
    };

    const handleAssignShift = async (e) => {
        e.preventDefault();
        setShiftLoading(true);
        setShiftError(null);
        setShiftSuccess(null);
        try {
            await HRMSService.assignEmployeeShiftAsync(currentUser.id, shiftForm.shiftStart, shiftForm.shiftEnd, shiftForm.effectiveFrom);
            setShiftSuccess('Shift assigned successfully');
            setShiftForm({ shiftStart: '', shiftEnd: '', effectiveFrom: '' });
            loadShiftData();
        } catch (err) {
            setShiftError('Failed to assign shift');
        } finally {
            setShiftLoading(false);
        }
    };

    const getDutyTypeDisplay = (dutyType) => {
        const types = {
            'classroom': 'Classroom Duty',
            'examination': 'Examination Duty',
            'library': 'Library Duty',
            'laboratory': 'Laboratory Duty',
            'sports': 'Sports Duty',
            'canteen': 'Canteen Duty',
            'gate': 'Gate Duty',
            'other': 'Other'
        };
        return types[dutyType] || dutyType;
    };

    const getDayName = (day) => {
        const days = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        return days[day] || 'Unknown';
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

        <div className="p-6">
            <div className="mb-4 border-b border-gray-200 dark:border-gray-700">
                <ul className="flex flex-wrap -mb-px text-sm font-medium text-center" id="default-tab" role="tablist">
                    <li className="me-2" role="presentation">
                        <button className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'profile' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300'}`} onClick={() => setActiveTab('profile')} id="profile-tab" type="button" role="tab" aria-controls="profile" aria-selected={activeTab === 'profile'}>Profile</button>
                    </li>
                    <li className="me-2" role="presentation">
                        <button className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'payroll' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300'}`} onClick={() => setActiveTab('payroll')} id="payroll-tab" type="button" role="tab" aria-controls="payroll" aria-selected={activeTab === 'payroll'}>Payroll</button>
                    </li>
                    <li className="me-2" role="presentation">
                        <button className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'attendance' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300'}`} onClick={() => setActiveTab('attendance')} id="attendance-tab" type="button" role="tab" aria-controls="attendance" aria-selected={activeTab === 'attendance'}>Attendance</button>
                    </li>
                    <li className="me-2" role="presentation">
                        <button className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'shift' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300'}`} onClick={() => setActiveTab('shift')} id="shift-tab" type="button" role="tab" aria-controls="shift" aria-selected={activeTab === 'shift'}>Shift</button>
                    </li>
                    <li className="me-2" role="presentation">
                        <button className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'duty-sheet' ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300'}`} onClick={() => setActiveTab('duty-sheet')} id="duty-sheet-tab" type="button" role="tab" aria-controls="duty-sheet" aria-selected={activeTab === 'duty-sheet'}>Duty Sheet</button>
                    </li>
                </ul>
            </div>
            <div id="default-tab-content">
                <div className={activeTab === 'profile' ? '' : 'hidden'} id="profile" role="tabpanel" aria-labelledby="profile-tab">
                    <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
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
                <div className={activeTab === 'payroll' ? '' : 'hidden'} id="payroll" role="tabpanel" aria-labelledby="payroll-tab">
                    <EmployeePayroll userId={currentUser.id} />
                </div>
                <div className={activeTab === 'attendance' ? '' : 'hidden'} id="attendance" role="tabpanel" aria-labelledby="attendance-tab">
                    <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Attendance Logs (Last 30 Days)</h4>
                        {attendanceLoading ? (
                            <div className="text-center py-6 text-gray-400">Loading attendance logs...</div>
                        ) : attendanceError ? (
                            <div className="text-center py-6 text-red-500">{attendanceError}</div>
                        ) : attendanceLogs.length === 0 ? (
                            <div className="text-center py-6 text-gray-400">No attendance records found.</div>
                        ) : (
                            <div className="overflow-x-auto mb-8">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead>
                                        <tr>
                                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {attendanceLogs.map((log, idx) => (
                                            <tr key={idx}>
                                                <td className="px-4 py-2 whitespace-nowrap text-gray-900 dark:text-white">{log.date}</td>
                                                <td className="px-4 py-2 whitespace-nowrap">
                                                    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${log.status === 'Present' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : log.status === 'Absent' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'}`}>{log.status}</span>
                                                </td>
                                                <td className="px-4 py-2 whitespace-nowrap text-gray-500 dark:text-gray-300">{log.remarks || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Leave Requests</h4>
                        {leaveLoading ? (
                            <div className="text-center py-6 text-gray-400">Loading leave requests...</div>
                        ) : leaveError ? (
                            <div className="text-center py-6 text-red-500">{leaveError}</div>
                        ) : leaveRequests.length === 0 ? (
                            <div className="text-center py-6 text-gray-400">No leave requests found.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead>
                                        <tr>
                                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">From</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">To</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {leaveRequests.map((leave, idx) => (
                                            <tr key={idx}>
                                                <td className="px-4 py-2 whitespace-nowrap text-gray-900 dark:text-white">{leave.leaveTypeName || leave.type || '-'}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-gray-500 dark:text-gray-300">{leave.fromDate}</td>
                                                <td className="px-4 py-2 whitespace-nowrap text-gray-500 dark:text-gray-300">{leave.toDate}</td>
                                                <td className="px-4 py-2 whitespace-nowrap">
                                                    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${leave.status === 'Approved' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : leave.status === 'Rejected' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'}`}>{leave.status}</span>
                                                </td>
                                                <td className="px-4 py-2 whitespace-nowrap text-gray-500 dark:text-gray-300">{leave.remarks || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
                <div className={activeTab === 'shift' ? '' : 'hidden'} id="shift" role="tabpanel" aria-labelledby="shift-tab">
                    <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Shift Management</h4>
                        {shiftLoading ? (
                            <div className="text-center py-6 text-gray-400">Loading shift data...</div>
                        ) : shiftError ? (
                            <div className="text-center py-6 text-red-500">{shiftError}</div>
                        ) : (
                            <>
                                <div className="mb-6">
                                    <h5 className="font-semibold text-gray-800 dark:text-white mb-2">Current Shift</h5>
                                    {currentShift ? (
                                        <div className="mb-2 text-gray-700 dark:text-gray-200">
                                            <span className="mr-4">Clock-in: <span className="font-bold">{currentShift.shiftStart}</span></span>
                                            <span>Clock-out: <span className="font-bold">{currentShift.shiftEnd}</span></span>
                                            <span className="ml-4 text-xs text-gray-500">(Effective from: {currentShift.effectiveFrom})</span>
                                        </div>
                                    ) : (
                                        <div className="text-gray-400">No shift assigned yet.</div>
                                    )}
                                </div>
                                <form className="mb-8 flex flex-col md:flex-row md:items-end md:space-x-4 space-y-2 md:space-y-0" onSubmit={handleAssignShift}>
                                    <div>
                                        <div class="relative">
                                            <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                                                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input type="time" name="shiftStart" value={shiftForm.shiftStart} onChange={handleShiftFormChange} className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                                        </div>
                                    </div>
                                    <div>
                                        <div class="relative">
                                            <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                                                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input type="time" name="shiftEnd" value={shiftForm.shiftEnd} onChange={handleShiftFormChange} className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Effective From</label>
                                        <SmartDatePickerComponent
                                            id="effectiveFrom"
                                            name="effectiveFrom"
                                            value={shiftForm.effectiveFrom}
                                            onChange={handleShiftFormChange}
                                            className="w-full"
                                            placeholder="Select effective date"
                                            required
                                        />
                                    </div>
                                    <button type="submit" className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">Assign Shift</button>
                                </form>
                                {shiftSuccess && <div className="text-green-600 mb-4">{shiftSuccess}</div>}
                                <h5 className="font-semibold text-gray-800 dark:text-white mb-2">Shift History</h5>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead>
                                            <tr>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Clock-in</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Clock-out</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Effective From</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                            {shiftHistory.length === 0 ? (
                                                <tr><td colSpan={3} className="text-center py-4 text-gray-400">No shift history found.</td></tr>
                                            ) : shiftHistory.map((shift, idx) => (
                                                <tr key={idx}>
                                                    <td className="px-4 py-2 whitespace-nowrap text-gray-900 dark:text-white">{shift.shiftStart}</td>
                                                    <td className="px-4 py-2 whitespace-nowrap text-gray-900 dark:text-white">{shift.shiftEnd}</td>
                                                    <td className="px-4 py-2 whitespace-nowrap text-gray-500 dark:text-gray-300">{shift.effectiveFrom}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </div>
                </div>
                <div className={activeTab === 'duty-sheet' ? '' : 'hidden'} id="duty-sheet" role="tabpanel" aria-labelledby="duty-sheet-tab">
                    <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                        <div className="flex justify-between items-center mb-6">
                            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Duty Sheet</h4>
                            <button
                                onClick={() => {
                                    setSelectedDutySheet(null);
                                    setIsDutySheetModalOpen(true);
                                }}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Add Duty
                            </button>
                        </div>

                        {dutySheetLoading ? (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                <p className="mt-2 text-gray-500 dark:text-gray-400">Loading duty sheets...</p>
                            </div>
                        ) : dutySheetError ? (
                            <div className="text-center py-8">
                                <p className="text-red-500">{dutySheetError}</p>
                            </div>
                        ) : dutySheets.length === 0 ? (
                            <div className="text-center py-8">
                                <div className="text-gray-400 dark:text-gray-500 mb-4">
                                    <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                                <p className="text-gray-500 dark:text-gray-400">No duty sheets found.</p>
                                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Click "Add Duty" to create the first duty assignment.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {dutySheets.map((dutySheet) => (
                                    <div
                                        key={dutySheet.id}
                                        className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow"
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                                        {getDayName(dutySheet.day)}
                                                    </span>
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                                        Period {dutySheet.periodId}
                                                    </span>
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                                                        {getDutyTypeDisplay(dutySheet.dutyType)}
                                                    </span>
                                                </div>
                                                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                                    {getDutyTypeDisplay(dutySheet.dutyType)}
                                                </h4>
                                                {dutySheet.location && (
                                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                                        📍 {dutySheet.location}
                                                    </p>
                                                )}
                                                {dutySheet.description && (
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        {dutySheet.description}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        setSelectedDutySheet(dutySheet);
                                                        setIsDutySheetModalOpen(true);
                                                    }}
                                                    className="p-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                                                    title="Edit duty sheet"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setDutySheetToDelete(dutySheet);
                                                        setIsDeleteModalOpen(true);
                                                    }}
                                                    className="p-2 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                                    title="Delete duty sheet"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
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

function EmployeePayroll({ userId }) {
    const [salaryComponents, setSalaryComponents] = useState([]);
    const [employeeSalary, setEmployeeSalary] = useState({
        basicSalary: 0,
        allowances: [],
        deductions: [],
        bonuses: [],
        totalSalary: 0,
        netSalary: 0
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const modalRef = useRef();
    const { showToaster } = useToaster();

    useEffect(() => {
        fetchSalaryComponents();
        fetchEmployeeSalary();
    }, [userId]);

    const fetchSalaryComponents = async () => {
        try {
            const components = await PayrollService.getAllSalaryComponentsAsync();
            setSalaryComponents(components);

            // Initialize employee salary structure
            const allowances = components.filter(c => c.componentType === 'allowance');
            const deductions = components.filter(c => c.componentType === 'deduction');
            const bonuses = components.filter(c => c.componentType === 'bonus');

            setEmployeeSalary(prev => ({
                ...prev,
                allowances: allowances.map(a => ({ ...a, amount: 0, isActive: false })),
                deductions: deductions.map(d => ({ ...d, amount: 0, isActive: false })),
                bonuses: bonuses.map(b => ({
                    ...b,
                    amount: 0,
                    isActive: false,
                    bonusType: 'onetime', // 'onetime' or 'partial'
                    monthlyDistribution: []
                }))
            }));
        } catch (error) {
            console.error('Error fetching salary components:', error);
            showToaster("error", "Failed to load salary components");
        }
    };

    const fetchEmployeeSalary = async () => {
        try {
            const savedSalary = await PayrollService.getEmployeeSalaryAsync(userId);
            if (savedSalary) {
                const salaryStructure = savedSalary.salaryStructure || {};
                setEmployeeSalary(prev => ({
                    basicSalary: savedSalary.basicSalary || 0,
                    allowances: prev.allowances.map(a => {
                        const savedAllowance = salaryStructure.allowances?.find(sa => sa.id == a.id);
                        return {
                            ...a,
                            amount: savedAllowance?.amount || 0,
                            isActive: savedAllowance ? true : false
                        };
                    }),
                    deductions: prev.deductions.map(d => {
                        const savedDeduction = salaryStructure.deductions?.find(sd => sd.id == d.id);
                        return {
                            ...d,
                            amount: savedDeduction?.amount || 0,
                            isActive: savedDeduction ? true : false
                        };
                    }),
                    bonuses: prev.bonuses.map(b => {
                        const savedBonus = salaryStructure.bonuses?.find(sb => sb.id == b.id);
                        return {
                            ...b,
                            amount: savedBonus?.amount || 0,
                            isActive: savedBonus ? true : false,
                            bonusType: savedBonus?.bonusType || 'onetime',
                            monthlyDistribution: savedBonus?.monthlyDistribution || []
                        };
                    }),
                    totalSalary: salaryStructure.totalSalary || 0,
                    netSalary: salaryStructure.netSalary || 0
                }));
            }
            console.log(savedSalary)
        } catch (error) {
            console.error('Error fetching employee salary:', error);
            // Don't show error toast as it might be a new employee
        } finally {
            setIsLoading(false);
        }
    };

    const handleBasicSalaryChange = (value) => {
        const basicSalary = parseFloat(value) || 0;
        setEmployeeSalary(prev => ({
            ...prev,
            basicSalary,
            totalSalary: calculateTotalSalary(basicSalary, prev.allowances, prev.deductions, prev.bonuses),
            netSalary: calculateNetSalary(basicSalary, prev.allowances, prev.deductions, prev.bonuses)
        }));
    };

    const handleComponentChange = (componentId, type, field, value) => {
        setEmployeeSalary(prev => {
            const components = type === 'allowance' ? prev.allowances :
                type === 'deduction' ? prev.deductions : prev.bonuses;
            const updatedComponents = components.map(c =>
                c.id == componentId ? { ...c, [field]: (field === 'isActive' || field === 'bonusType') ? value : parseFloat(value) || 0 } : c
            );

            return {
                ...prev,
                [type === 'allowance' ? 'allowances' : type === 'deduction' ? 'deductions' : 'bonuses']: updatedComponents,
                totalSalary: calculateTotalSalary(prev.basicSalary,
                    type === 'allowance' ? updatedComponents : prev.allowances,
                    type === 'deduction' ? updatedComponents : prev.deductions,
                    type === 'bonus' ? updatedComponents : prev.bonuses),
                netSalary: calculateNetSalary(prev.basicSalary,
                    type === 'allowance' ? updatedComponents : prev.allowances,
                    type === 'deduction' ? updatedComponents : prev.deductions,
                    type === 'bonus' ? updatedComponents : prev.bonuses)
            };
        });
    };

    const handleBonusMonthAdd = (componentId, monthId, monthName) => {
        setEmployeeSalary(prev => {
            const bonus = prev.bonuses.find(b => b.id == componentId);
            const updatedBonuses = prev.bonuses.map(b =>
                b.id == componentId ? {
                    ...b,
                    monthlyDistribution: b.bonusType === 'onetime' ?
                        // For one-time bonuses, replace the distribution with single month
                        [{
                            monthId: monthId,
                            monthName: monthName,
                            amount: b.amount // Use full bonus amount
                        }] :
                        // For partial bonuses, add to existing distribution
                        [...(b.monthlyDistribution || []), {
                            monthId: monthId,
                            monthName: monthName,
                            amount: 0
                        }]
                } : b
            );

            return {
                ...prev,
                bonuses: updatedBonuses,
                totalSalary: calculateTotalSalary(prev.basicSalary, prev.allowances, prev.deductions, updatedBonuses),
                netSalary: calculateNetSalary(prev.basicSalary, prev.allowances, prev.deductions, updatedBonuses)
            };
        });
    };

    const handleBonusMonthRemove = (componentId, monthIndex) => {
        setEmployeeSalary(prev => {
            const updatedBonuses = prev.bonuses.map(b =>
                b.id == componentId ? {
                    ...b,
                    monthlyDistribution: b.monthlyDistribution.filter((_, index) => index !== monthIndex)
                } : b
            );

            return {
                ...prev,
                bonuses: updatedBonuses,
                totalSalary: calculateTotalSalary(prev.basicSalary, prev.allowances, prev.deductions, updatedBonuses),
                netSalary: calculateNetSalary(prev.basicSalary, prev.allowances, prev.deductions, updatedBonuses)
            };
        });
    };

    const handleBonusMonthAmountChange = (componentId, monthIndex, amount) => {
        setEmployeeSalary(prev => {
            const updatedBonuses = prev.bonuses.map(b =>
                b.id == componentId ? {
                    ...b,
                    monthlyDistribution: b.monthlyDistribution.map((month, index) =>
                        index == monthIndex ? { ...month, amount: amount } : month
                    )
                } : b
            );

            return {
                ...prev,
                bonuses: updatedBonuses,
                totalSalary: calculateTotalSalary(prev.basicSalary, prev.allowances, prev.deductions, updatedBonuses),
                netSalary: calculateNetSalary(prev.basicSalary, prev.allowances, prev.deductions, updatedBonuses)
            };
        });
    };

    const handleBonusDistributeEqually = (componentId) => {
        setEmployeeSalary(prev => {
            const bonus = prev.bonuses.find(b => b.id == componentId);
            if (!bonus || !bonus.monthlyDistribution || bonus.monthlyDistribution.length === 0) return prev;

            const equalAmount = bonus.amount / bonus.monthlyDistribution.length;
            const updatedBonuses = prev.bonuses.map(b =>
                b.id == componentId ? {
                    ...b,
                    monthlyDistribution: b.monthlyDistribution.map(month => ({
                        ...month,
                        amount: equalAmount
                    }))
                } : b
            );

            return {
                ...prev,
                bonuses: updatedBonuses,
                totalSalary: calculateTotalSalary(prev.basicSalary, prev.allowances, prev.deductions, updatedBonuses),
                netSalary: calculateNetSalary(prev.basicSalary, prev.allowances, prev.deductions, updatedBonuses)
            };
        });
    };

    const calculateTotalSalary = (basicSalary, allowances, deductions, bonuses) => {
        const allowanceTotal = allowances
            .filter(a => a.isActive)
            .reduce((sum, a) => {
                if (a.calculationType === 'percentage') {
                    return sum + (+basicSalary * a.amount / 100);
                }
                return sum + a.amount;
            }, 0);

        const bonusTotal = bonuses
            .filter(b => b.isActive && b.monthlyDistribution && b.monthlyDistribution.length > 0)
            .reduce((sum, b) => {
                if (b.bonusType === 'onetime') {
                    // For one-time bonuses, use the full amount
                    return sum + b.amount;
                } else {
                    // For partial bonuses, sum the monthly distribution
                    return sum + b.monthlyDistribution.reduce((monthSum, month) => monthSum + month.amount, 0);
                }
            }, 0);

        return +basicSalary + allowanceTotal + bonusTotal;
    };

    const calculateNetSalary = (basicSalary, allowances, deductions, bonuses) => {
        const totalSalary = calculateTotalSalary(basicSalary, allowances, deductions, bonuses);
        const deductionTotal = deductions
            .filter(d => d.isActive)
            .reduce((sum, d) => {
                if (d.calculationType === 'percentage') {
                    return sum + (totalSalary * d.amount / 100);
                }
                return sum + d.amount;
            }, 0);

        return totalSalary - deductionTotal;
    };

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

        if (!modalRef.current) {
            modalRef.current = new Modal(modalElement, modalOptions);
        }

        modalRef.current.show();
    };

    const closeModal = () => {
        if (modalRef.current) {
            modalRef.current.hide();
            modalRef.current = null;
        }
    };

    const saveEmployeeSalary = async () => {
        // Validate bonus distributions
        const invalidBonuses = employeeSalary.bonuses.filter(b =>
            b.isActive && b.monthlyDistribution && b.monthlyDistribution.length > 0
        ).filter(b => {
            if (b.bonusType === 'onetime') {
                // For one-time bonuses, just check if a month is selected
                return b.monthlyDistribution.length === 0;
            } else {
                // For partial bonuses, check if distributed amount equals total amount
                const totalDistributed = b.monthlyDistribution.reduce((sum, month) => sum + month.amount, 0);
                return Math.abs(totalDistributed - b.amount) > 0.01; // Allow for small floating point differences
            }
        });

        if (invalidBonuses.length > 0) {
            const oneTimeBonuses = invalidBonuses.filter(b => b.bonusType === 'onetime');
            const partialBonuses = invalidBonuses.filter(b => b.bonusType === 'partial');

            if (oneTimeBonuses.length > 0) {
                showToaster("error", "One-time bonuses must have a payment month selected");
            } else if (partialBonuses.length > 0) {
                showToaster("error", "Partial bonus distribution amounts must equal the total bonus amount");
            }
            return;
        }

        setIsSaving(true);
        try {
            await PayrollService.saveEmployeeSalaryAsync(userId, employeeSalary);
            showToaster("success", "Salary structure saved successfully");
            closeModal();
        } catch (error) {
            console.error('Error saving employee salary:', error);
            showToaster("error", "Failed to save salary structure");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 animate-pulse">
                <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-1/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-1/2 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded dark:bg-gray-700 w-3/4"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Salary Summary Card */}
            <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Salary Summary</h3>
                    <button
                        onClick={() => openModal('saveSalaryModal')}
                        disabled={isSaving}
                        className="flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSaving ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Saving...
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8.586 10l4.293-4.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Save Salary Structure
                            </>
                        )}
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <div className="text-sm text-gray-500 dark:text-gray-400">Basic Salary</div>
                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                            ₹{employeeSalary.basicSalary.toLocaleString()}
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <div className="text-sm text-gray-500 dark:text-gray-400">Total Salary</div>
                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                            ₹{employeeSalary.totalSalary.toLocaleString()}
                        </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <div className="text-sm text-gray-500 dark:text-gray-400">Net Salary</div>
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                            ₹{employeeSalary.netSalary.toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Basic Salary Input */}
            <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Basic Salary</h3>
                <div className="max-w-xs">
                    <label htmlFor="basicSalary" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Basic Salary Amount
                    </label>
                    <input
                        type="text"
                        id="basicSalary"
                        value={employeeSalary.basicSalary}
                        onChange={(e) => handleBasicSalaryChange(e.target.value)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                        placeholder="Enter basic salary"
                    />
                </div>
            </div>

            {/* Allowances Section */}
            {employeeSalary.allowances.length > 0 && (
                <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Allowances</h3>
                    <div className="space-y-4">
                        {employeeSalary.allowances.map((allowance) => (
                            <div key={allowance.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                                <div className="flex items-center space-x-4">
                                    <input
                                        type="checkbox"
                                        id={`allowance-${allowance.id}`}
                                        checked={allowance.isActive}
                                        onChange={(e) => handleComponentChange(allowance.id, 'allowance', 'isActive', e.target.checked)}
                                        className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <label htmlFor={`allowance-${allowance.id}`} className="text-sm font-medium text-gray-900 dark:text-white">
                                        {allowance.name}
                                    </label>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                        ({allowance.calculationType === 'percentage' ? 'Percentage' : 'Fixed Amount'})
                                    </span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="text"
                                        value={allowance.amount}
                                        onChange={(e) => handleComponentChange(allowance.id, 'allowance', 'amount', e.target.value)}
                                        disabled={!allowance.isActive}
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-24 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 disabled:opacity-50"
                                        placeholder={allowance.calculationType === 'percentage' ? '%' : 'Amount'}
                                    />
                                    <span className="text-sm text-gray-500 dark:text-gray-400">
                                        {allowance.calculationType === 'percentage' ? '%' : '₹'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Bonuses Section */}
            {employeeSalary.bonuses.length > 0 && (
                <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Bonuses</h3>
                    <div className="space-y-4">
                        {employeeSalary.bonuses.map((bonus) => (
                            <div key={bonus.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center space-x-4">
                                        <input
                                            type="checkbox"
                                            id={`bonus-${bonus.id}`}
                                            checked={bonus.isActive}
                                            onChange={(e) => handleComponentChange(bonus.id, 'bonus', 'isActive', e.target.checked)}
                                            className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                        />
                                        <label htmlFor={`bonus-${bonus.id}`} className="text-sm font-medium text-gray-900 dark:text-white">
                                            {bonus.name}
                                        </label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <input
                                            type="text"
                                            value={bonus.amount}
                                            onChange={(e) => handleComponentChange(bonus.id, 'bonus', 'amount', e.target.value)}
                                            disabled={!bonus.isActive}
                                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-24 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 disabled:opacity-50"
                                            placeholder="Amount"
                                        />
                                        <span className="text-sm text-gray-500 dark:text-gray-400">₹</span>
                                    </div>
                                </div>

                                {bonus.isActive && (
                                    <div className="ml-8 mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Bonus Type
                                        </label>
                                        <div className="flex items-center space-x-4">
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    name={`bonus-type-${bonus.id}`}
                                                    value="onetime"
                                                    checked={bonus.bonusType === 'onetime'}
                                                    onChange={(e) => handleComponentChange(bonus.id, 'bonus', 'bonusType', e.target.value)}
                                                    className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                />
                                                <span className="ml-2 text-sm text-gray-900 dark:text-white">One Time</span>
                                            </label>
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    name={`bonus-type-${bonus.id}`}
                                                    value="partial"
                                                    checked={bonus.bonusType === 'partial'}
                                                    onChange={(e) => handleComponentChange(bonus.id, 'bonus', 'bonusType', e.target.value)}
                                                    className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                />
                                                <span className="ml-2 text-sm text-gray-900 dark:text-white">Partial Payment</span>
                                            </label>
                                        </div>
                                    </div>
                                )}

                                {bonus.isActive && bonus.bonusType === 'onetime' && (
                                    <div className="ml-8 space-y-3">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Payment Month
                                            </label>
                                            <div className="flex items-center space-x-4">
                                                <select
                                                    value={bonus.monthlyDistribution?.[0]?.monthId || ""}
                                                    onChange={(e) => {
                                                        if (e.target.value) {
                                                            const monthId = parseInt(e.target.value);
                                                            const month = Constants.MonthsOfYear.find(m => m.id == monthId);
                                                            // Clear existing distribution and add new month
                                                            handleBonusMonthAdd(bonus.id, monthId, month.name);
                                                        }
                                                    }}
                                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-48 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                >
                                                    <option value="">Select month</option>
                                                    {Constants.MonthsOfYear.map((month) => (
                                                        <option key={month.id} value={month.id}>
                                                            {month.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {bonus.monthlyDistribution && bonus.monthlyDistribution.length > 0 && (
                                                <div className="bg-green-50 dark:bg-green-900 p-3 rounded-lg mt-2">
                                                    <div className="text-sm text-green-600 dark:text-green-400 mb-2">One Time Payment</div>
                                                    <div className="text-sm">
                                                        <span className="text-gray-500 dark:text-gray-400">Month:</span>
                                                        <span className="ml-2 font-semibold text-gray-900 dark:text-white">
                                                            {bonus.monthlyDistribution[0]?.monthName}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm mt-1">
                                                        <span className="text-gray-500 dark:text-gray-400">Amount:</span>
                                                        <span className="ml-2 font-semibold text-green-600 dark:text-green-400">
                                                            ₹{bonus.amount.toLocaleString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {bonus.isActive && bonus.bonusType === 'partial' && (
                                    <div className="ml-8 space-y-3">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Bonus Distribution
                                            </label>
                                            <div className="flex items-center space-x-4 mb-3">
                                                <select
                                                    value=""
                                                    onChange={(e) => {
                                                        if (e.target.value) {
                                                            const monthId = parseInt(e.target.value);
                                                            const month = Constants.MonthsOfYear.find(m => m.id == monthId);
                                                            if (!bonus.monthlyDistribution?.find(m => m.monthId == monthId)) {
                                                                handleBonusMonthAdd(bonus.id, monthId, month.name);
                                                            }
                                                            e.target.value = "";
                                                        }
                                                    }}
                                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-48 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500"
                                                >
                                                    <option value="">Select month</option>
                                                    {Constants.MonthsOfYear.filter(month =>
                                                        !bonus.monthlyDistribution?.some(m => m.monthId == month.id)
                                                    ).map((month) => (
                                                        <option key={month.id} value={month.id}>
                                                            {month.name}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => handleBonusDistributeEqually(bonus.id)}
                                                    className="text-primary-600 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium"
                                                >
                                                    Distribute Equally
                                                </button>
                                            </div>

                                            {bonus.monthlyDistribution && bonus.monthlyDistribution.length > 0 && (
                                                <div className="space-y-2">
                                                    {bonus.monthlyDistribution.map((monthDist, index) => (
                                                        <div key={monthDist.monthId} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                                            <div className="flex-1">
                                                                <div className="text-sm font-medium text-gray-900 dark:text-white">{monthDist.monthName}</div>
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <input
                                                                    type="number"
                                                                    value={monthDist.amount}
                                                                    onChange={(e) => handleBonusMonthAmountChange(bonus.id, index, parseFloat(e.target.value) || 0)}
                                                                    className="bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-24 p-2 dark:placeholder-gray-400"
                                                                    placeholder="Amount"
                                                                />
                                                                <span className="text-sm text-gray-500 dark:text-gray-400">₹</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleBonusMonthRemove(bonus.id, index)}
                                                                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                                                                >
                                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {bonus.monthlyDistribution && bonus.monthlyDistribution.length > 0 && (
                                                <div className="bg-blue-50 dark:bg-blue-900 p-3 rounded-lg mt-2">
                                                    <div className="text-sm text-blue-600 dark:text-blue-400 mb-2">Summary</div>
                                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Total Bonus:</span>
                                                            <span className="ml-2 font-semibold text-gray-900 dark:text-white">₹{bonus.amount.toLocaleString()}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Distributed:</span>
                                                            <span className="ml-2 font-semibold text-green-600 dark:text-green-400">
                                                                ₹{bonus.monthlyDistribution.reduce((sum, m) => sum + m.amount, 0).toLocaleString()}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Remaining:</span>
                                                            <span className={`ml-2 font-semibold ${(bonus.amount - bonus.monthlyDistribution.reduce((sum, m) => sum + m.amount, 0)) === 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                                ₹{(bonus.amount - bonus.monthlyDistribution.reduce((sum, m) => sum + m.amount, 0)).toLocaleString()}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500 dark:text-gray-400">Months:</span>
                                                            <span className="ml-2 font-semibold text-blue-600 dark:text-blue-400">{bonus.monthlyDistribution.length}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Deductions Section */}
            {employeeSalary.deductions.length > 0 && (
                <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Deductions</h3>
                    <div className="space-y-4">
                        {employeeSalary.deductions.map((deduction) => (
                            <div key={deduction.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                                <div className="flex items-center space-x-4">
                                    <input
                                        type="checkbox"
                                        id={`deduction-${deduction.id}`}
                                        checked={deduction.isActive}
                                        onChange={(e) => handleComponentChange(deduction.id, 'deduction', 'isActive', e.target.checked)}
                                        className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    />
                                    <label htmlFor={`deduction-${deduction.id}`} className="text-sm font-medium text-gray-900 dark:text-white">
                                        {deduction.name}
                                    </label>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                        ({deduction.calculationType === 'percentage' ? 'Percentage' : 'Fixed Amount'})
                                    </span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="text"
                                        value={deduction.amount}
                                        onChange={(e) => handleComponentChange(deduction.id, 'deduction', 'amount', e.target.value)}
                                        disabled={!deduction.isActive}
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-24 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 disabled:opacity-50"
                                        placeholder={deduction.calculationType === 'percentage' ? '%' : 'Amount'}
                                    />
                                    <span className="text-sm text-gray-500 dark:text-gray-400">
                                        {deduction.calculationType === 'percentage' ? '%' : '₹'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Save Salary Modal */}
            <div id="saveSalaryModal" tabIndex="-1" aria-hidden="true" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
                <div className="relative p-4 w-full max-w-md h-full md:h-auto">
                    <div className="relative bg-white rounded-lg shadow dark:bg-gray-800">
                        <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t dark:border-gray-600">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Save Salary Structure
                            </h3>
                            <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ms-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                                <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
                                </svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        <div className="p-4 md:p-5">
                            <p className="text-gray-500 dark:text-gray-400 mb-4">
                                Are you sure you want to save this salary structure for the employee?
                            </p>
                            <div className="flex items-center justify-end space-x-2">
                                <button type="button" className="text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:outline-none focus:ring-gray-200 rounded-lg border border-gray-200 text-sm font-medium px-5 py-2.5 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600" onClick={closeModal}>
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={isSaving}
                                    className="text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800 disabled:opacity-50 disabled:cursor-not-allowed"
                                    onClick={saveEmployeeSalary}
                                >
                                    {isSaving ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
import { ClassService, FeesService, NumberConfigurationService, TimeTableService, UserService } from "@/services";
import { SmartDatePickerComponent, FeeStructureItemComponent, SubjectsComponent, TimeTableItemComponent } from "@/shared/components";
import { useLoader, useToaster } from "@/shared/contexts";
import { FeeStructureHelper, TimeTableHelper } from "@/shared/extensions";
import { AddOrUpdateClassModal, AddOrUpdateFeeStructureModal, ConfigureTimeTableModal } from "@/shared/modals";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

export default function ClassDetailsComponent() {

    let modalRef = useRef();

    const router = useRouter();
    const { classid } = router.query;
    const { data } = useSession();

    const [currentClass, setCurrentClass] = useState({ sections: [], subjects: [], feeStructures: [], timeTables: [] });
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [selectedClass, setSelectedClass] = useState(null);
    const [classTimeTables, setClassTimeTables] = useState([{ isTimeTableConfigured: false, sectionId: 0 }]);
    const [feeComponents, setFeeComponents] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTab, setSelectedTab] = useState('');
    const [shiftOverrides, setShiftOverrides] = useState([]);
    const [globalShifts, setGlobalShifts] = useState([]);
    const [shiftForm, setShiftForm] = useState({ shiftId: '', startTime: '', endTime: '', effectiveFrom: '', id: null });
    const [isShiftEditing, setIsShiftEditing] = useState(false);
    const [shiftLoading, setShiftLoading] = useState(false);
    const [shiftError, setShiftError] = useState(null);

    const getClassTimeTables = () => {
        setIsDataLoading(true);
        Promise.all([ClassService.getClass(classid), TimeTableService.getTimeTables(classid), UserService.getAllUsersAsync()])
            .then(([classData, timeTableData, userData]) => {
                let timeTables = [];
                if (classData.sections.length == 0) {
                    timeTables.push(TimeTableHelper.buildClassTimeTable(classData, null, timeTableData, userData.map(u => { return { id: u.id, name: u.firstName } }), data.org.weekends));
                } else {
                    timeTables = classData.sections.map(section => {
                        return TimeTableHelper.buildClassTimeTable(classData, section, timeTableData, userData.map(u => { return { id: u.id, name: u.firstName } }), data.org.weekends);
                    })
                }

                classData.feeStructures = [];
                setCurrentClass(classData);
                setClassTimeTables(timeTables);
                setIsDataLoading(false);
                getFeeStructure(classData);
            }).catch(error => { });
    }

    const getFeeStructure = (classData) => {
        FeesService.getClassFeeStructuresAsync(classid).then(data => {
            setFeeComponents(data.feeComponents);
            const newClassData = FeeStructureHelper.buildFeeStructures([classData], data.feeComponents, data.feeStructures);
            setCurrentClass(newClassData[0]);
        }).catch(error => { })
    }

    const loadShiftOverrides = () => {
        if (!classid) return;
        setShiftLoading(true);
        Promise.all([
            ClassService.getClassShiftOverridesAsync(classid),
            ClassService.getAllStudentShiftsAsync()
        ]).then(([overrides, shifts]) => {
            setShiftOverrides(overrides);
            setGlobalShifts(shifts);
        }).finally(() => setShiftLoading(false));
    };

    useEffect(() => {
        if (classid) {
            getClassTimeTables();
            window.initFlowbite();
        }
    }, [classid])

    useEffect(() => {
        if (selectedTab === 'shift-override') {
            loadShiftOverrides();
        }
    }, [selectedTab, classid]);

    const handleShiftFormChange = (e) => {
        const { name, value } = e.target;
        setShiftForm(prev => ({ ...prev, [name]: value }));

        // Auto-fill start and end time when shift is selected
        if (name === 'shiftId' && value) {
            const selectedShift = globalShifts.find(shift => shift.id == value);
            if (selectedShift) {
                setShiftForm(prev => ({
                    ...prev,
                    [name]: value,
                    startTime: selectedShift.startTime,
                    endTime: selectedShift.endTime
                }));
            }
        }
    };

    const handleShiftSubmit = async (e) => {
        e.preventDefault();
        setShiftLoading(true);
        setShiftError(null);
        try {
            if (isShiftEditing && shiftForm.id) {
                await ClassService.updateClassShiftOverrideAsync(shiftForm.id, { ...shiftForm });
            } else {
                await ClassService.assignClassShiftOverrideAsync({ classId: classid, ...shiftForm });
            }
            setShiftForm({ shiftId: '', startTime: '', endTime: '', effectiveFrom: '', id: null });
            setIsShiftEditing(false);
            loadShiftOverrides();
        } catch (err) {
            setShiftError('Failed to save shift override');
        } finally {
            setShiftLoading(false);
        }
    };

    const handleShiftEdit = (override) => {
        setShiftForm({ ...override });
        setIsShiftEditing(true);
    };

    const handleShiftDelete = async (id) => {
        setShiftLoading(true);
        setShiftError(null);
        try {
            await ClassService.deleteClassShiftOverrideAsync(id);
            loadShiftOverrides();
        } catch (err) {
            setShiftError('Failed to delete shift override');
        } finally {
            setShiftLoading(false);
        }
    };

    const handleShiftCancel = () => {
        setShiftForm({ shiftId: '', startTime: '', endTime: '', effectiveFrom: '', id: null });
        setIsShiftEditing(false);
    };

    const openModal = (id, cls) => {
        if (id == 'configureTimeTableModal')
            setSelectedClass(cls)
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
            setSelectedClass(null);
            modalRef.current.hide();
            modalRef.current = null;
        }
    }

    const setClassSubjects = (subjects) => {
        setCurrentClass((prev) => ({ ...prev, subjects: subjects }));
    }

    return (
        <>
            <section className="bg-gray-50 dark:bg-gray-900 p-3 sm:p-5">
                <div className="mx-auto max-w-screen-xl px-4 lg:px-4">
                    <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-800 dark:border-gray-700">
                        <div className="mb-8 text-gray-900 dark:text-white text-center">
                            <p className="text-3xl font-bold">{currentClass.name}</p>
                            <div className="flex justify-center mt-2">
                                <svg onClick={() => { openModal("addOrUpdateClassModal"); }} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                                </svg>
                            </div>
                        </div>
                        <div className="grid gap-4 mb-8 sm:grid-cols-2 md:grid-cols-3 text-gray-600 dark:text-gray-400">
                            <div className="text-center">
                                <p className="font-bold text-xl">{currentClass.sections.length}</p>
                                <p className="text-gray-600">No. of sections</p>
                            </div>
                            <div className="text-center">
                                <p className="font-bold text-xl">{currentClass.noOfPeriods}</p>
                                <p className="text-gray-600">No. of periods</p>
                            </div>
                            <div className="text-center">
                                <p className="font-bold text-xl">{currentClass.subjects.length}</p>
                                <p className="text-gray-600">No. of subjects</p>
                            </div>
                        </div>

                        {/*<h2 className="font-bold text-xl text-gray-600 dark:text-white text-center">Sections</h2>*/}
                        {/*<div className="grid gap-4 mb-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 text-gray-600 dark:text-gray-400 text-center">*/}
                        {/*    {currentClass.sections.map(section => <p key={section.id}>{section.name}</p>)}*/}
                        {/*</div>*/}

                        <div className="mb-4 border-b border-gray-200 dark:border-gray-700">
                            <ul className="flex flex-wrap -mb-px text-sm font-medium text-center" id="default-tab" data-tabs-toggle="#default-tab-content" role="tablist">
                                <li className="me-2" role="presentation">
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg" id="time-table-tab" data-tabs-target="#time-table" type="button" role="tab" aria-controls="time-table" aria-selected="false">Time table</button>
                                </li>
                                <li className="me-2" role="presentation" onClick={() => setSelectedTab('subjects')}>
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600" id="subject-tab" data-tabs-target="#subject" type="button" role="tab" aria-controls="subject" aria-selected="false">Subjects</button>
                                </li>
                                <li className="me-2" role="presentation">
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600" id="fee-structure-tab" data-tabs-target="#fee-structure" type="button" role="tab" aria-controls="fee-structure" aria-selected="false">Fee structure</button>
                                </li>
                                <li className="me-2" role="presentation" onClick={() => setSelectedTab('roll-number-configuration')}>
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600" id="roll-number-configuration-tab" data-tabs-target="#roll-number-configuration" type="button" role="tab" aria-controls="roll-number-configuration" aria-selected="false">Roll No. Configuration</button>
                                </li>
                                <li className="me-2" role="presentation" onClick={() => setSelectedTab('shift-override')}>
                                    <button className="inline-block p-4 border-b-2 rounded-t-lg hover:text-gray-600" id="shift-override-tab" data-tabs-target="#shift-override" type="button" role="tab" aria-controls="shift-override" aria-selected="false">Class Shift Override</button>
                                </li>
                            </ul>
                        </div>
                        <div id="default-tab-content">
                            <div className="hidden" id="time-table" role="tabpanel" aria-labelledby="time-table-tab">
                                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center mb-1">Time table</h2>
                                {classTimeTables.map((classTimeTable, index) =>
                                    <div key={index} className="mb-3">
                                        <TimeTableItemComponent key={classTimeTable.sectionId} selectedClass={classTimeTable} openModal={openModal} />
                                    </div>
                                )}
                            </div>
                            <div className="hidden" id="subject" role="tabpanel" aria-labelledby="subject-tab">
                                <SubjectsComponent subjects={currentClass.subjects} showTitle={true} openModal={openModal} />
                            </div>
                            <div className="hidden p-4 rounded-lg bg-gray-50 dark:bg-gray-800" id="fee-structure" role="tabpanel" aria-labelledby="fee-structure-tab">
                                <FeeStructureItemComponent selectedClass={currentClass} openModal={openModal} showTitle={true} />
                            </div>
                            <div className="hidden p-4 rounded-lg bg-gray-50 dark:bg-gray-800" id="roll-number-configuration" role="tabpanel" aria-labelledby="roll-number-configuration-tab">
                                <RollNumberConfigurationComponent classId={classid} selectedTab={selectedTab} />
                            </div>
                            <div className="hidden p-4 rounded-lg bg-gray-50 dark:bg-gray-800" id="shift-override" role="tabpanel" aria-labelledby="shift-override-tab">
                                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center mb-4">Class Shift Override</h2>

                                {/* Current Shift Information */}
                                {shiftOverrides.length === 0 && globalShifts.length > 0 && (
                                    <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg">
                                        <div className="flex items-center">
                                            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                            </svg>
                                            <span className="text-blue-800 dark:text-blue-200 font-medium">Currently using Global Student Shift</span>
                                        </div>
                                        <div className="mt-2 text-sm text-blue-700 dark:text-blue-300">
                                            {globalShifts.map((shift, index) => (
                                                <div key={shift.id} className="mt-1">
                                                    <span className="font-medium">{shift.name}:</span> {shift.startTime} - {shift.endTime}
                                                    {shift.effectiveFrom && <span className="ml-2 text-xs">(Effective from {shift.effectiveFrom})</span>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <form onSubmit={handleShiftSubmit} className="mb-8 flex flex-col md:flex-row md:items-end md:space-x-4 space-y-2 md:space-y-0">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Shift</label>
                                        <select name="shiftId" value={shiftForm.shiftId} onChange={handleShiftFormChange} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white" required>
                                            <option value="">Select shift</option>
                                            {globalShifts.map(shift => <option key={shift.id} value={shift.id}>{shift.name} ({shift.startTime} - {shift.endTime})</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <div class="relative">
                                            <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                                                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input type="time" name="startTime" value={shiftForm.startTime} onChange={handleShiftFormChange} className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                                        </div>
                                    </div>
                                    <div>
                                        <div class="relative">
                                            <div class="absolute inset-y-0 end-0 top-0 flex items-center pe-3.5 pointer-events-none">
                                                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                                    <path fillRule="evenodd" d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm11-4a1 1 0 1 0-2 0v4a1 1 0 0 0 .293.707l3 3a1 1 0 0 0 1.414-1.414L13 11.586V8Z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <input type="time" name="endTime" value={shiftForm.endTime} onChange={handleShiftFormChange} className="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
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
                                    <button type="submit" className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">{isShiftEditing ? 'Update' : 'Assign'} Shift</button>
                                    {isShiftEditing && <button type="button" onClick={handleShiftCancel} className="ml-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg">Cancel</button>}
                                </form>
                                {shiftError && <div className="text-red-600 mb-4">{shiftError}</div>}
                                <div className="overflow-x-auto rounded-xl shadow-md bg-white dark:bg-gray-800">
                                    <table className="w-full text-sm text-left text-gray-700 dark:text-gray-200">
                                        <thead className="text-xs text-blue-700 uppercase bg-gradient-to-r from-blue-100 to-purple-100 dark:from-gray-800 dark:to-gray-900 dark:text-blue-300">
                                            <tr>
                                                <th className="px-6 py-4">Shift</th>
                                                <th className="px-6 py-4">Start Time</th>
                                                <th className="px-6 py-4">End Time</th>
                                                <th className="px-6 py-4">Effective From</th>
                                                <th className="px-6 py-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {shiftLoading ? (
                                                <tr><td colSpan={5} className="text-center py-8">Loading...</td></tr>
                                            ) : shiftOverrides.length === 0 ? (
                                                <tr><td colSpan={5} className="text-center py-8 text-gray-400">No shift overrides found.</td></tr>
                                            ) : shiftOverrides.map((override) => {
                                                const shift = globalShifts.find(s => s.id == override.shiftId);
                                                return (
                                                    <tr key={override.id} className="border-b dark:border-gray-700">
                                                        <td className="px-6 py-3 font-medium text-gray-900 whitespace-nowrap dark:text-white">{shift ? shift.name : override.shiftId}</td>
                                                        <td className="px-6 py-3">{override.startTime}</td>
                                                        <td className="px-6 py-3">{override.endTime}</td>
                                                        <td className="px-6 py-3">{override.effectiveFrom}</td>
                                                        <td className="px-6 py-3">
                                                            <button onClick={() => handleShiftEdit(override)} className="text-indigo-600 hover:underline mr-4">Edit</button>
                                                            <button onClick={() => handleShiftDelete(override.id)} className="text-red-600 hover:underline">Delete</button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>
            {currentClass && <ConfigureTimeTableModal ref={modalRef} selectedClass={selectedClass} fetchData={getClassTimeTables} closeModal={closeModal} />}
            {currentClass && <AddOrUpdateClassModal ref={modalRef} selectedClass={currentClass} fetchData={getClassTimeTables} closeModal={closeModal} isModalOpen={isModalOpen} />}
            {(currentClass && feeComponents && feeComponents.length > 0) && <AddOrUpdateFeeStructureModal ref={modalRef} selectedClass={currentClass} feeComponents={feeComponents} fetchData={getClassTimeTables} closeModal={closeModal} isVisible={isModalOpen} />}
            {currentClass && <AddOrUpdateSubjectsModal ref={modalRef} classId={classid} closeModal={closeModal} setClassSubjects={setClassSubjects} />}
        </>
    )
}

function RollNumberConfigurationComponent({ classId, selectedTab }) {

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();

    const [rollNumberConfiguration, setRollNumberConfiguration] = useState({ classId: classId, prefix: "", suffix: "", startingNumber: "", lastUsedNumber: "" });
    const [isEdit, setIsEdit] = useState(false);

    useEffect(() => {
        if (classId && selectedTab == 'roll-number-configuration') {
            NumberConfigurationService.getRollNumberConfigurationAsync(classId).then(data => {
                if (data)
                    setRollNumberConfiguration(data);
            }).catch(err => { })
        }
    }, [classId, selectedTab])

    const handleRollNumberConfigurationInputChange = (e) => {
        const { name, value } = e.target;
        setRollNumberConfiguration((prev) => ({ ...prev, [name]: value }));
    }

    const saveOrUpdateRollNumberConfiguration = async () => {
        showLoader();
        if (rollNumberConfiguration.id) {
            NumberConfigurationService.updateRollNumberConfigurationAsync(rollNumberConfiguration.id, rollNumberConfiguration).then(data => {
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration updated successfully");
            }).catch(error => { })
        } else {
            NumberConfigurationService.saveRollNumberConfigurationAsync(rollNumberConfiguration).then(data => {
                setRollNumberConfiguration((prev) => ({ ...prev, id: data }));
                setIsEdit(false);
                hideLoader();
                showToaster("success", "Configuration added successfully");
            }).catch(error => { })
        }
    }

    return (
        <>
            <div className="flex items-center justify-between pb-1">
                <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center">Roll Number Configuration</h2>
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
                            <p className="text-gray-600 text-sm dark:text-gray-400">{rollNumberConfiguration.prefix || 'NA'}</p>
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Suffix</p>
                            <p className="text-gray-600 text-sm dark:text-gray-400">{rollNumberConfiguration.suffix || 'NA'}</p>
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Starting Number</p>
                            <p className="text-gray-600 text-sm dark:text-gray-400">{rollNumberConfiguration.startingNumber || 'NA'}</p>
                        </div>
                        <div>
                            <p className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Last Used Number</p>
                            <p className="text-gray-600 text-sm dark:text-gray-400">{rollNumberConfiguration.lastUsedNumber || 'NA'}</p>
                        </div>
                    </div>
                }
                {isEdit &&
                    <>
                        <div className="grid gap-4 mb-8 sm:grid-cols-2">
                            <div>
                                <label htmlFor="prefix" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Prefix</label>
                                <input type="text" name="prefix" id="prefix" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number prefix" required="" value={rollNumberConfiguration.prefix} onChange={handleRollNumberConfigurationInputChange} />
                            </div>
                            <div>
                                <label htmlFor="suffix" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Suffix</label>
                                <input type="text" name="suffix" id="suffix" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number suffix" required="" value={rollNumberConfiguration.suffix} onChange={handleRollNumberConfigurationInputChange} />
                            </div>
                            <div>
                                <label htmlFor="startingNumber" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Starting Number</label>
                                <input type="number" name="startingNumber" id="startingNumber" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Roll number starting number" required="" value={rollNumberConfiguration.startingNumber} onChange={handleRollNumberConfigurationInputChange} />
                            </div>
                            <div>
                                <label htmlFor="lastUsedNumber" className="block mb-1 text-sm font-medium text-gray-900 dark:text-white">Last Used Number</label>
                                <input type="text" name="lastUsedNumber" id="lastUsedNumber" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Last used roll number" required="" value={rollNumberConfiguration.lastUsedNumber} readOnly />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <div>
                                <button onClick={() => setIsEdit(false)} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800 mr-3">
                                    Cancel
                                </button>
                                <button onClick={saveOrUpdateRollNumberConfiguration} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Save changes
                                </button>
                            </div>
                        </div>
                    </>
                }
            </div>
        </>
    );
}

function AddOrUpdateSubjectsModal({ classId, closeModal, setClassSubjects }) {

    const { showToaster } = useToaster();
    const { showLoader, hideLoader } = useLoader();
    const [subjects, setSubjects] = useState([]);

    useEffect(() => {
        if (classId) {
            ClassService.getSubjectsAsync(classId).then(data => {
                if (data)
                    setSubjects(data);
                else
                    setSubjects([]);
            }).catch(error => { });
        }
    }, [classId]);

    const addSubject = () => {
        const updatedSubjects = [...subjects, { name: "", bookName: "", bookPublication: "" }];
        setSubjects(updatedSubjects);
    };

    const removeSubject = (index) => {
        const updatedSubjects = [...subjects];
        updatedSubjects.splice(index, 1);
        setSubjects(updatedSubjects);
    };

    const handleSubjectChange = (index, target) => {
        const { name, value } = target;
        const updatedSubjects = [...subjects];
        updatedSubjects[index][name] = value ? value : null;
        setSubjects(updatedSubjects)
    };

    const saveOrUpdateSubjects = async () => {
        showLoader();
        ClassService.updateSubjectsAsync(classId, subjects).then(() => {
            hideLoader();
            closeModal();
            showToaster("success", "Subjects added successfully");
            setClassSubjects(subjects)
        }).catch(error => { })
    }

    return (
        <>
            {/* <!-- Main modal --> */}
            <div id="addOrUpdateSubjectsModal" tabIndex="-1" role="dialog" className="hidden overflow-y-auto overflow-x-hidden fixed top-0 right-0 left-0 z-50 justify-center items-center w-full md:inset-0 h-modal md:h-full">
                <div className="relative p-4 w-full max-w-2xl h-full">
                    {/* <!-- Modal content --> */}
                    <div className="relative p-4 bg-white rounded-lg shadow dark:bg-gray-800 sm:p-5">
                        {/* <!-- Modal header --> */}
                        <div className="flex justify-between items-center pb-4 mb-4 rounded-t border-b sm:mb-5 dark:border-gray-600">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Configure subjects
                            </h3>
                            <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-gray-600 dark:hover:text-white" onClick={closeModal}>
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                        </div>
                        {/* <!-- Modal body --> */}
                        <div>
                            <div className="grid gap-4 mb-8 sm:grid-cols-2">
                                <div className="sm:col-span-2 grid gap-2 mt-2">
                                    {subjects.map((sub, index) =>
                                        <div key={index} className="sm:col-span-2 flex items-center gap-4">
                                            <input type="text" name="name" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Subject name" required="" value={sub.name} onChange={(e) => handleSubjectChange(index, e.target)} />
                                            <input type="text" name="bookName" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Book name" required="" value={sub.bookName} onChange={(e) => handleSubjectChange(index, e.target)} />
                                            <input type="text" name="bookPublication" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Publication" required="" value={sub.bookPublication} onChange={(e) => handleSubjectChange(index, e.target)} />
                                            <span className="text-sm text-red-600 dark:hover:text-white">
                                                <svg onClick={() => removeSubject(index)} className="me-1.5 h-4 w-4 cursor-pointer" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"></path>
                                                </svg>
                                            </span>
                                        </div>
                                    )}
                                    <a className="text-sm font-medium text-primary-600 dark:text-primary-500 mt-3 cursor-pointer" onClick={addSubject}>+ Add New</a>
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button onClick={saveOrUpdateSubjects} className="inline-flex items-center rounded-lg text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
import { useRoleGuard } from "../contexts"
import { Permissions } from "../models";

export default function FeeStructureItemComponent({ selectedClass, showTitle, openModal }) {

    const { hasPrivilege } = useRoleGuard();

    return (
        <>
            <div className="bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 h-full">
                <div className="relative overflow-x-auto">
                    {showTitle &&
                        <div className="flex items-center justify-between pb-4">
                            <p className="text-lg font-semibold">{selectedClass.name} {selectedClass.sectionName && `(${selectedClass.sectionName})`}</p>
                            {hasPrivilege(Permissions.MANAGEFEESTRUCTURE) &&
                                <svg onClick={() => { openModal("addOrUpdateFeeStructureModal", selectedClass) }} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer mr-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                                </svg>
                            }
                        </div>
                    }
                    <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Detail</th>
                                <th scope="col" className="px-6 py-3">Frequency</th>
                                <th scope="col" className="px-6 py-3">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {selectedClass.feeStructures.map((fs, index) => (
                                <tr key={index} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200">
                                    <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                        {fs.name}
                                    </th>
                                    <td className="px-6 py-4">{fs.payFrequencyName}</td>
                                    <td className="px-6 py-4">{fs.amount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}


export function FeeStructureItemShimmer() {
    return (
        <>
            <div className="mb-3 bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800 animate-pulse">
                <div className="relative overflow-x-auto">
                    <div className="flex items-center justify-between pb-4">
                        <p className="h-4 bg-gray-200 rounded-full dark:bg-gray-700 w-32"></p>
                    </div>
                    <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                        <tbody>
                            {Array.from(Array(5)).map((fs, index) => (
                                <tr key={index} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200">
                                    <td className="px-6 py-4">
                                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-11"></p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-8"></p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="h-2 bg-gray-200 rounded-full dark:bg-gray-700 w-8"></p>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}
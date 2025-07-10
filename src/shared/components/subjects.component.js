import { useRoleGuard } from "../contexts";
import { Permissions } from "../models";

export default function SubjectsComponent({ subjects, showTitle, openModal }) {

    const { hasPrivilege } = useRoleGuard();

    return (
        <>
            {showTitle &&
                <div className="flex items-center justify-between pb-1">
                    <h2 className="font-bold text-xl text-gray-600 dark:text-white text-center">Subjects</h2>
                    {hasPrivilege(Permissions.MANAGECLASSES) &&
                        <svg onClick={() => openModal('addOrUpdateSubjectsModal')} className="w-6 h-6 text-gray-600 dark:text-white cursor-pointer mr-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m14.304 4.844 2.852 2.852M7 7H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4.5m2.409-9.91a2.017 2.017 0 0 1 0 2.853l-6.844 6.844L8 14l.713-3.565 6.844-6.844a2.015 2.015 0 0 1 2.852 0Z" />
                        </svg>
                    }
                </div>
            }
            <div className="mb-8 bg-white shadow-lg w-full p-6 font-medium text-gray-500 border border-gray-200 rounded-xl dark:border-gray-700 dark:text-gray-400 dark:bg-gray-800">
                <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">

                            </th>
                            <th scope="col" className="px-6 py-3">
                                Book Name
                            </th>
                            <th scope="col" className="px-6 py-3">
                                Book Publication
                            </th>

                        </tr>
                    </thead>
                    <tbody>
                        {subjects.map(subject =>
                            <tr key={subject.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200">
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    {subject.name}
                                </th>
                                <td className="px-6 py-4">{subject.bookName || "-"}</td>
                                <td className="px-6 py-4">{subject.bookPublication || "-"}</td>
                            </tr>)
                        }
                    </tbody>
                </table>
                {subjects.length == 0 &&
                    <div className="text-center flex items-center justify-center h-48">
                        <div>
                            <p className="mb-4 text-3xl font-light text-gray-500 dark:text-gray-400">Subjects are not added yet</p>
                            {hasPrivilege(Permissions.MANAGECLASSES) &&
                                <button onClick={() => { openModal('addOrUpdateSubjectsModal') }} type="button" className="text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-none dark:focus:ring-primary-800">
                                    Configure
                                </button>
                            }
                        </div>
                    </div>
                }
            </div>
        </>
    )
}
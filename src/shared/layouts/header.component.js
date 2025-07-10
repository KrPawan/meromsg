import { signOut } from "next-auth/react";
import { ThemeToggleComponent } from "../components";
import Link from "next/link";

export default function HeaderComponent({ user, org }) {
    return (
        <nav className="bg-white border-b border-gray-200 px-4 py-2.5 dark:bg-gray-800 dark:border-gray-700 fixed left-0 right-0 top-0 z-50 shadow-md">
            <div className="flex flex-wrap justify-between items-center">
                <div className="flex justify-start items-center gap-4">
                    <button
                        data-drawer-target="drawer-navigation"
                        data-drawer-toggle="drawer-navigation"
                        aria-controls="drawer-navigation"
                        className="p-2 text-gray-600 rounded-lg cursor-pointer md:hidden hover:text-primary-700 hover:bg-primary-50 focus:bg-primary-100 focus:ring-2 focus:ring-primary-200 dark:focus:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
                    >
                        {/* Hamburger icon */}
                        <svg aria-hidden="true" className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd"></path>
                        </svg>
                        <span className="sr-only">Toggle sidebar</span>
                    </button>
                    <a href="/" className="flex items-center gap-3 mr-4">
                        <img src="/images/logo.png" className="h-9 w-9 rounded shadow-sm" alt="Logo" />
                        <span className="self-center text-2xl font-bold whitespace-nowrap dark:text-white text-primary-900 tracking-tight">{org.fullName}</span>
                    </a>
                    <form action="#" method="GET" className="hidden md:block md:pl-2">
                        <label htmlFor="topbar-search" className="sr-only">Search</label>
                        <div className="relative md:w-64 md:w-96">
                            <div className="flex absolute inset-y-0 left-0 items-center pl-3 pointer-events-none">
                                <svg className="w-5 h-5 text-gray-400 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"></path>
                                </svg>
                            </div>
                            <input
                                type="text"
                                name="search"
                                id="topbar-search"
                                className="bg-gray-100 border border-gray-200 text-gray-900 text-sm rounded-full focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2.5 transition-all duration-150 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500 shadow-sm"
                                placeholder="Search"
                            />
                        </div>
                    </form>
                </div>
                <div className="flex items-center lg:order-2 gap-3">
                    <button
                        type="button"
                        data-drawer-toggle="drawer-navigation"
                        aria-controls="drawer-navigation"
                        className="p-2 text-gray-500 rounded-lg md:hidden hover:text-primary-700 hover:bg-primary-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700 focus:ring-2 focus:ring-primary-200"
                    >
                        <span className="sr-only">Toggle search</span>
                        <svg aria-hidden="true" className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path clipRule="evenodd" fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"></path>
                        </svg>
                    </button>
                    <button
                        type="button"
                        className="flex mx-3 text-sm rounded-full md:mr-0 focus:ring-4 focus:ring-primary-200 dark:focus:ring-primary-700 border-2 border-primary-100 dark:border-gray-700 hover:shadow-lg transition-all duration-150"
                        id="user-menu-button"
                        aria-expanded="false"
                        data-dropdown-toggle="dropdown"
                    >
                        <span className="sr-only">Open user menu</span>
                        {!user.imageUrl &&
                            <svg className="w-9 h-9 rounded-full text-gray-400 dark:text-white bg-gray-100 dark:bg-gray-700" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />
                            </svg>
                        }
                        {user.imageUrl && <img className="w-9 h-9 rounded-full object-cover border-2 border-primary-200 shadow-sm" src={user.imageUrl} alt="user photo" />}
                    </button>
                    {/* <!-- Dropdown menu --> */}
                    <div id="dropdown"
                        className="hidden z-50 my-4 w-56 text-base list-none bg-white rounded-xl divide-y divide-gray-100 shadow-lg dark:bg-gray-700 dark:divide-gray-600">
                        <div className="py-3 px-4">
                            <span className="block text-sm font-semibold text-gray-900 dark:text-white">{user.name}</span>
                            <span className="block text-sm text-gray-500 truncate dark:text-gray-300">{user.email}</span>
                        </div>
                        <ul className="py-1 text-gray-700 dark:text-gray-300" aria-labelledby="dropdown">
                            <li>
                                <Link href="/profile" className="block py-2 px-4 text-sm rounded-lg hover:bg-primary-50 dark:hover:bg-primary-700 dark:text-gray-400 dark:hover:text-white transition-all duration-150">My profile</Link>
                            </li>
                            <li>
                                <a href="#" className="block py-2 px-4 text-sm rounded-lg hover:bg-primary-50 dark:hover:bg-primary-700 dark:text-gray-400 dark:hover:text-white transition-all duration-150">Account settings</a>
                            </li>
                        </ul>
                        <ul className="py-1 text-gray-700 dark:text-gray-300" aria-labelledby="dropdown">
                            <li className="block py-2 px-4 text-sm rounded-lg hover:bg-primary-50 dark:hover:bg-primary-700 dark:text-gray-400 dark:hover:text-white transition-all duration-150">
                                <ThemeToggleComponent />
                            </li>
                            <li className="block py-2 px-4 text-sm rounded-lg hover:bg-primary-50 dark:hover:bg-primary-700 dark:text-gray-400 dark:hover:text-white cursor-pointer transition-all duration-150">
                                <a onClick={() => signOut({ callbackUrl: "/sign-in" })}>Sign out</a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </nav>
    );
}
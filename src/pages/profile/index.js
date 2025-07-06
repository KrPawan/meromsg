import { FileUploadService, PayrollService, UserService } from '@/services';
import { useLoader, useToaster } from '@/shared/contexts';
import { useEffect, useState } from 'react';

export default function ProfilePage() {
    const { showLoader, hideLoader } = useLoader();
    const { showToaster } = useToaster();

    const [userDetails, setUserDetails] = useState(null);
    const [salaryDetails, setSalaryDetails] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile');

    useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = () => {
        showLoader();
        setIsLoading(true);

        // Fetch user details and salary in parallel
        Promise.all([UserService.getMyProfileAsync(), PayrollService.getMySalaryAsync()])
            .then(([userData, salaryData]) => {
                setUserDetails(userData);
                setSalaryDetails(salaryData);
            }).catch(error => {
                showToaster('error', 'Failed to load profile data');
            }).finally(() => {
                hideLoader();
                setIsLoading(false);
            })
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    const getSalaryBreakdown = () => {
        if (!salaryDetails?.salaryStructure) return { allowances: [], deductions: [], bonuses: [] };

        try {
            const structure = typeof salaryDetails.salaryStructure === 'string'
                ? JSON.parse(salaryDetails.salaryStructure)
                : salaryDetails.salaryStructure;

            return {
                allowances: structure.allowances || [],
                deductions: structure.deductions || [],
                bonuses: structure.bonuses || []
            };
        } catch (error) {
            console.error('Error parsing salary structure:', error);
            return { allowances: [], deductions: [], bonuses: [] };
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!e.target.files[0]) return;

        const formData = new FormData();
        formData.append('file', e.target.files[0]);

        FileUploadService.uploadFile(`action=profileimage&id=${userDetails.id}&type=user`, formData).then(data => {
            setUserDetails((prev) => ({ ...prev, imageUrl: data.imageUrl }))
        }).catch(error => {
            console.log(error);
        })
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 p-4">
                <div className="max-w-4xl mx-auto pt-20">
                    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-200/50 dark:border-gray-700/50 animate-pulse">
                        <div className="text-center mb-8">
                            <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-4"></div>
                            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto"></div>
                        </div>
                        <div className="space-y-4">
                            {Array.from(Array(6).keys()).map(key => (
                                <div key={key} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const salaryBreakdown = getSalaryBreakdown();

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 p-4">
            <div className="max-w-4xl mx-auto pt-4">
                {/* Profile Header */}
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-200/50 dark:border-gray-700/50 mb-6">
                    <div className="text-center">
                        {/* Profile Image */}
                        <label htmlFor="dropzone-file">
                            <div className="mx-auto w-36 h-36 text-gray-400 dark:text-white group relative flex items-center justify-center">
                                {/*<!-- Default SVG (Visible by default) -->*/}

                                {!userDetails.imageUrl &&
                                    <svg className="absolute inset-0 w-36 h-36 text-gray-400 dark:text-white transition-opacity duration-300 group-hover:opacity-0"
                                        xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                                        <path fillRule="evenodd"
                                            d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z"
                                            clipRule="evenodd" />
                                    </svg>
                                }
                                {userDetails.imageUrl &&
                                    <img className="mx-auto object-contain mb-4 w-36 h-36 rounded-full transition-opacity duration-300 group-hover:opacity-0" src={userDetails.imageUrl} alt={userDetails.firstName} />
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
                        {/*<div className="mb-6">*/}
                        {/*    {!userDetails?.imageUrl ? (*/}
                        {/*        <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto flex items-center justify-center">*/}
                        {/*            <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 24 24">*/}
                        {/*                <path fillRule="evenodd" d="M12 20a7.966 7.966 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.966 7.966 0 0 1 12 20ZM2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12Zm10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7Z" clipRule="evenodd" />*/}
                        {/*            </svg>*/}
                        {/*        </div>*/}
                        {/*    ) : (*/}
                        {/*        <img*/}
                        {/*            src={userDetails.imageUrl}*/}
                        {/*            alt={`${userDetails.firstName} ${userDetails.lastName}`}*/}
                        {/*            className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-white dark:border-gray-700 shadow-lg"*/}
                        {/*        />*/}
                        {/*    )}*/}
                        {/*</div>*/}

                        {/* User Name and Email */}
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                            {userDetails?.firstName} {userDetails?.lastName}
                        </h1>
                        <p className="text-lg text-gray-600 dark:text-gray-300 mb-4">
                            {userDetails?.email}
                        </p>

                        {/* Quick Stats */}
                        {/*<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">*/}
                        {/*    <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">*/}
                        {/*        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">*/}
                        {/*            {formatCurrency(salaryDetails?.basicSalary)}*/}
                        {/*        </div>*/}
                        {/*        <div className="text-sm text-blue-600 dark:text-blue-400">Basic Salary</div>*/}
                        {/*    </div>*/}
                        {/*    <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4">*/}
                        {/*        <div className="text-2xl font-bold text-green-600 dark:text-green-400">*/}
                        {/*            {formatCurrency(salaryDetails?.salaryStructure ?*/}
                        {/*                (typeof salaryDetails.salaryStructure === 'string' ?*/}
                        {/*                    JSON.parse(salaryDetails.salaryStructure)?.totalSalary :*/}
                        {/*                    salaryDetails.salaryStructure?.totalSalary) : 0)}*/}
                        {/*        </div>*/}
                        {/*        <div className="text-sm text-green-600 dark:text-green-400">Total Salary</div>*/}
                        {/*    </div>*/}
                        {/*    <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-4">*/}
                        {/*        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">*/}
                        {/*            {formatCurrency(salaryDetails?.salaryStructure ?*/}
                        {/*                (typeof salaryDetails.salaryStructure === 'string' ?*/}
                        {/*                    JSON.parse(salaryDetails.salaryStructure)?.netSalary :*/}
                        {/*                    salaryDetails.salaryStructure?.netSalary) : 0)}*/}
                        {/*        </div>*/}
                        {/*        <div className="text-sm text-purple-600 dark:text-purple-400">Net Salary</div>*/}
                        {/*    </div>*/}
                        {/*</div>*/}
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 dark:border-gray-700/50">
                    <div className="border-b border-gray-200 dark:border-gray-700">
                        <nav className="flex space-x-8 px-6" aria-label="Tabs">
                            <button
                                onClick={() => setActiveTab('profile')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'profile'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                            >
                                Profile Details
                            </button>
                            <button
                                onClick={() => setActiveTab('salary')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'salary'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                            >
                                Salary Details
                            </button>
                        </nav>
                    </div>

                    <div className="p-6">
                        {/* Profile Details Tab */}
                        {activeTab === 'profile' && (
                            <div className="space-y-6">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                                    Personal Information
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            First Name
                                        </label>
                                        <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 rounded-lg">
                                            <span className="text-gray-900 dark:text-white">
                                                {userDetails?.firstName || 'Not provided'}
                                            </span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Last Name
                                        </label>
                                        <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 rounded-lg">
                                            <span className="text-gray-900 dark:text-white">
                                                {userDetails?.lastName || 'Not provided'}
                                            </span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Email Address
                                        </label>
                                        <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 rounded-lg">
                                            <span className="text-gray-900 dark:text-white">
                                                {userDetails?.email || 'Not provided'}
                                            </span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Phone Number
                                        </label>
                                        <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 rounded-lg">
                                            <span className="text-gray-900 dark:text-white">
                                                {userDetails?.phoneNumber || 'Not provided'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                                        Account Information
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                User ID
                                            </label>
                                            <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 rounded-lg">
                                                <span className="text-gray-900 dark:text-white font-mono">
                                                    {userDetails?.id || 'Not available'}
                                                </span>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Account Status
                                            </label>
                                            <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 rounded-lg">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                                    Active
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Salary Details Tab */}
                        {activeTab === 'salary' && (
                            <div className="space-y-6">
                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                                    Salary Breakdown
                                </h3>

                                {/* Salary Summary */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                                        <div className="text-sm text-blue-600 dark:text-blue-400 mb-1">Basic Salary</div>
                                        <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                            {formatCurrency(salaryDetails?.basicSalary)}
                                        </div>
                                    </div>
                                    <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4">
                                        <div className="text-sm text-green-600 dark:text-green-400 mb-1">Total Allowances</div>
                                        <div className="text-xl font-bold text-green-600 dark:text-green-400">
                                            {formatCurrency(salaryBreakdown.allowances.reduce((sum, item) => sum + (item.amount || 0), 0))}
                                        </div>
                                    </div>
                                    <div className="bg-red-50 dark:bg-red-900/30 rounded-lg p-4">
                                        <div className="text-sm text-red-600 dark:text-red-400 mb-1">Total Deductions</div>
                                        <div className="text-xl font-bold text-red-600 dark:text-red-400">
                                            {formatCurrency(salaryBreakdown.deductions.reduce((sum, item) => sum + (item.amount || 0), 0))}
                                        </div>
                                    </div>
                                </div>

                                {/* Allowances */}
                                {salaryBreakdown.allowances.length > 0 && (
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                            Allowances
                                        </h4>
                                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                            {salaryBreakdown.allowances.map((allowance, index) => (
                                                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600 last:border-b-0">
                                                    <span className="text-gray-700 dark:text-gray-300">
                                                        {allowance.name}
                                                    </span>
                                                    <span className="font-semibold text-green-600 dark:text-green-400">
                                                        {formatCurrency(allowance.amount)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Deductions */}
                                {salaryBreakdown.deductions.length > 0 && (
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                            Deductions
                                        </h4>
                                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                            {salaryBreakdown.deductions.map((deduction, index) => (
                                                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-600 last:border-b-0">
                                                    <span className="text-gray-700 dark:text-gray-300">
                                                        {deduction.name}
                                                    </span>
                                                    <span className="font-semibold text-red-600 dark:text-red-400">
                                                        {formatCurrency(deduction.amount)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Bonuses */}
                                {salaryBreakdown.bonuses.length > 0 && (
                                    <div>
                                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                            Bonuses
                                        </h4>
                                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-4">
                                            {salaryBreakdown.bonuses.map((bonus, index) => (
                                                <div key={index} className="border-b border-gray-200 dark:border-gray-600 last:border-b-0 pb-4 last:pb-0">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                                                            {bonus.name}
                                                        </span>
                                                        <div className="flex items-center space-x-2">
                                                            <span className="font-semibold text-purple-600 dark:text-purple-400">
                                                                {formatCurrency(bonus.amount)}
                                                            </span>
                                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                                bonus.bonusType === 'onetime' 
                                                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                                                                    : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                                            }`}>
                                                                {bonus.bonusType === 'onetime' ? 'One Time' : 'Partial Payment'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    
                                                    {/* Bonus Type Details */}
                                                    {bonus.bonusType === 'onetime' ? (
                                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                                            One-time payment of {formatCurrency(bonus.amount)}
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                                                Distributed across {bonus.monthlyDistribution?.length || 0} month(s):
                                                            </div>
                                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                                                {bonus.monthlyDistribution?.map((month, monthIndex) => (
                                                                    <div key={monthIndex} className="bg-white dark:bg-gray-600 rounded p-2 text-xs">
                                                                        <div className="font-medium text-gray-700 dark:text-gray-300">
                                                                            {month.monthName}
                                                                        </div>
                                                                        <div className="text-purple-600 dark:text-purple-400 font-semibold">
                                                                            {formatCurrency(month.amount)}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                            {/*<div className="mt-2 text-xs text-gray-500 dark:text-gray-400">*/}
                                                            {/*    Total: {formatCurrency(bonus.monthlyDistribution?.reduce((sum, month) => sum + month.amount, 0) || 0)}*/}
                                                            {/*</div>*/}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Net Salary */}
                                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <div className="text-sm opacity-90">Net Salary</div>
                                            <div className="text-2xl font-bold">
                                                {formatCurrency(salaryDetails?.salaryStructure ?
                                                    (typeof salaryDetails.salaryStructure === 'string' ?
                                                        JSON.parse(salaryDetails.salaryStructure)?.netSalary :
                                                        salaryDetails.salaryStructure?.netSalary) : 0)}
                                            </div>
                                        </div>
                                        <div className="text-4xl">💰</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
} 
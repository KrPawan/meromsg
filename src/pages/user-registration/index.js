import { AccountVerificationService } from "@/services";
import { useLoader } from "@/shared/contexts";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export default function UserRegistrationComponent() {

    const router = useRouter();
    const { registrationKey } = router.query;

    const [userCredentials, setUserCredentials] = useState({ password: "", confirmPassword: "" });
    const [errors, setErrors] = useState({});
    const [isRequestCompleted, setIsRequestCompleted] = useState(false);
    const { showLoader, hideLoader } = useLoader();

    const validateUserRegistrationLink = async () => {
        AccountVerificationService.doesUserRegistrationRequestExistAsync(registrationKey).then(data => {
            hideLoader();
            if (!data) {
                router.push("/link-expired");
            }
        }).catch(error => {
            hideLoader();
        })
    }

    useEffect(() => {
        showLoader();
        if (registrationKey) {
            setUserCredentials((prev) => ({ ...prev, identifier: registrationKey }))
            validateUserRegistrationLink();
        }
    }, [registrationKey])

    const handleInputChange = (e) => {
        const { name, value, required } = e.target;
        if (required) {
            setErrors((prev) => ({
                ...prev,
                [name]: value ? "" : `${name.toCamelCase()} is required`
            }))
        }

        setUserCredentials((prev) => ({
            ...prev,
            [name]: value
        }));
    }

    const isFormValid = () => {
        let tempErrors = {};
        if (!userCredentials.password) tempErrors.password = "Password is required";
        if (!userCredentials.confirmPassword) tempErrors.confirmPassword = "Confirm password is required";
        if (userCredentials.password && userCredentials.confirmPassword && userCredentials.password != userCredentials.confirmPassword) {
            tempErrors['invalidCredentials'] = 'Password and confirm password does not match';
        }

        setErrors(tempErrors);
        return Object.keys(tempErrors).length == 0;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isFormValid()) return;

        showLoader();
        AccountVerificationService.saveUserAccountAsync(userCredentials).then(data => {
            hideLoader();
            if (data && !data.error) {
                setIsRequestCompleted(true);
            } else {
                setErrors((prev) => ({ ...prev, invalidCredentials: data.error }));
            }
        }).catch(error => {
            hideLoader();
        })
    };

    return (
        <section className="bg-gray-50 dark:bg-gray-900 h-screen overflow-hidden">
            <div className="flex items-center justify-center md:h-screen lg:py-0">
                <div className="md:w-1/2 xl:w-2/3 h-screen hidden lg:block">
                    <img src="/images/singin-background.jpg" alt="" className="w-full h-full object-cover" />
                </div>
                <div className="md:w-1/2 xl:w-1/3 px-6 py-8">
                    <div className="p-6 sm:p-8">
                        <div className={isRequestCompleted ? "mb-8" : "mb-6"}>
                            <div className="flex items-center justify-center">
                                <img src="/images/logo.png" alt="" width="200" />
                            </div>
                            {/*<h1 className="text-xl font-bold text-gray-900 md:text-2xl dark:text-white text-center mb-2">SMS</h1>*/}
                            <div className="text-xs text-center">Powered by <strong className="text-primary-700 text-sm">Nidhi Labs</strong></div>
                            {!isRequestCompleted && <p className="text-base font-bold text-primary-700 dark:text-white text-center mt-6">User registration</p>}
                        </div>
                        {!isRequestCompleted &&
                            <form className="space-y-4 md:space-y-6">
                                <div>
                                    <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                                    <input type="password" name="password" id="password" placeholder="••••••••" onChange={handleInputChange}
                                        className={`bg-gray-50 border text-gray-900 rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white ${errors.password ? "border-red-300 dark:border-red-600 focus:ring-red-300 focus:border-red-600 dark:focus:ring-red-900 dark:focus:border-red-600" : "border-gray-300 dark:border-gray-600 focus:ring-primary-600 focus:border-primary-600 dark:focus:ring-blue-500 dark:focus:border-blue-500"}`} required />
                                    {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
                                </div>
                                <div>
                                    <label htmlFor="confirmPassword" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Confirm password</label>
                                    <input type="password" name="confirmPassword" id="confirmPassword" placeholder="••••••••" onChange={handleInputChange}
                                        className={`bg-gray-50 border text-gray-900 rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white ${errors.confirmPassword ? "border-red-300 dark:border-red-600 focus:ring-red-300 focus:border-red-600 dark:focus:ring-red-900 dark:focus:border-red-600" : "border-gray-300 dark:border-gray-600 focus:ring-primary-600 focus:border-primary-600 dark:focus:ring-blue-500 dark:focus:border-blue-500"}`} required />
                                    {errors.confirmPassword && <p className="text-red-500 text-xs">{errors.confirmPassword}</p>}
                                </div>
                                {errors.invalidCredentials && <p className="text-red-500 text-xs">{errors.invalidCredentials}</p>}
                                <button type="submit" onClick={handleSubmit}
                                    className="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">Confirm</button>
                            </form>
                        }
                        {isRequestCompleted &&
                            <div>
                                <div className="text-base font-bold text-green-500 dark:text-white text-center mt-6 mb-8">User registered successfully</div>
                                <button type="submit" onClick={() => router.push("/sign-in")}
                                    className="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">Continue to login</button>
                            </div>
                        }
                    </div>
                </div>
            </div>
        </section>
    );
}

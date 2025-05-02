import { signIn } from "next-auth/react";
import { useState } from "react";

export default function SignInComponent() {

    const [userCredentials, setUserCredentials] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});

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
        if (!userCredentials.email) tempErrors.email = "Email is required";
        if (!userCredentials.password) tempErrors.password = "Password is required";

        setErrors(tempErrors);
        return Object.keys(tempErrors).length == 0;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isFormValid()) return;

        signIn("credentials", { ...userCredentials, "redirect": false }).then(data => {
            if (data.status != 200) {
                setErrors((prev) => ({ ...prev, invalidCredentials: data.error }));
            }
        });
    };

    return (
        <section className="bg-gray-50 dark:bg-gray-900 h-screen overflow-hidden">
            <div className="flex items-center justify-center md:h-screen lg:py-0">
                <div className="md:w-1/2 xl:w-2/3 h-screen hidden lg:block">
                    <img src="/images/singin-background.jpg" alt="" className="w-full h-full object-cover" />
                </div>
                <div className="md:w-1/2 xl:w-1/3 px-6 py-8">
                    <div className="w-full rounded-lg dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                        <div className="p-6 sm:p-8">
                            <div className="mb-8">
                                <div className="flex items-center justify-center">
                                    <img src="/images/logo.png" alt="" width="200" />
                                </div>

                                {/*<h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white text-center mb-2">*/}
                                {/*    SMS*/}
                                {/*</h1>*/}
                                <div className="text-xs text-center">Powered by <strong className="text-primary-700 text-sm">Nidhi Labs</strong></div>
                            </div>
                            <form className="space-y-4 md:space-y-6">
                                <div>
                                    <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Your email</label>
                                    <input type="email" name="email" id="email" placeholder="name@company.com" onChange={handleInputChange}
                                        className={`bg-gray-50 border text-gray-900 rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white ${errors.email ? "border-red-300 dark:border-red-600 focus:ring-red-300 focus:border-red-600 dark:focus:ring-red-900 dark:focus:border-red-600" : "border-gray-300 dark:border-gray-600 focus:ring-primary-600 focus:border-primary-600 dark:focus:ring-blue-500 dark:focus:border-blue-500"}`} required />
                                    {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
                                </div>
                                <div>
                                    <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                                    <input type="password" name="password" id="password" placeholder="••••••••" onChange={handleInputChange}
                                        className={`bg-gray-50 border text-gray-900 rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white ${errors.password ? "border-red-300 dark:border-red-600 focus:ring-red-300 focus:border-red-600 dark:focus:ring-red-900 dark:focus:border-red-600" : "border-gray-300 dark:border-gray-600 focus:ring-primary-600 focus:border-primary-600 dark:focus:ring-blue-500 dark:focus:border-blue-500"}`} required />
                                    {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-start">
                                        <div className="flex items-center h-5">
                                            <input id="remember" aria-describedby="remember" type="checkbox" className="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-primary-300 dark:bg-gray-700 dark:border-gray-600 dark:focus:ring-primary-600 dark:ring-offset-gray-800" required="" />
                                        </div>
                                        <div className="ml-3 text-sm">
                                            <label htmlFor="remember" className="text-gray-500 dark:text-gray-300">Remember me</label>
                                        </div>
                                    </div>
                                    <a href="/forgot-password" className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-500">Forgot password?</a>
                                </div>
                                {errors.invalidCredentials && <p className="text-red-500 text-xs">{errors.invalidCredentials}</p>}
                                <button type="submit" onClick={handleSubmit}
                                    className="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800">Sign in</button>
                                {/* <p className="text-sm font-light text-gray-500 dark:text-gray-400">
                                      Don’t have an account yet? <a href="#" className="font-medium text-primary-600 hover:underline dark:text-primary-500">Sign up</a>
                                    </p> */}
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

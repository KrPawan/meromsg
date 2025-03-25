
import { useState } from "react";
import { useRouter } from 'next/router'
import {signIn} from "next-auth/react"

// const schema = yup.object().shape({
//   email: yup.string().email("Invalid email").required("Email is required"),
//   password: yup.string().required("Password is required"),
// });

export default function SignInComponent() {

  const router = useRouter(); // For programmatic navigation

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await signIn("credentials", {
      redirect: false,
      email: email,
      password: password,
    });
    console.log(result);
    // e.preventDefault();
    // const formData = {
    //   email: e.target.email.value,
    //   password: e.target.password.value,
    // };

    // try {
    //   await schema.validate(formData, { abortEarly: false });
    //   const result = await signIn("credentials", {
    //     redirect: false,
    //     email: formData.email,
    //     password: formData.password,
    //   });

    //   if (result?.error) {
    //     alert(result.error);
    //   } else {
    //     router.push("/"); // ✅ Use router.push instead of window.location.href
    //   }
    // } catch (err) {
    //   alert(err.errors.join("\n"));
    // }
  };

  return (
    <section className="flex flex-col md:flex-row h-screen items-center bg-purple-600 dark:bg-purple-600">
      <div className="bg-indigo-600 hidden lg:block w-full md:w-1/2 xl:w-2/3 h-screen">
        <img
          src="/images/singin-background.jpg"
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      <div className="bg-purple-600 w-full md:max-w-md lg:max-w-full md:mx-auto md:mx-0 md:w-1/2 xl:w-1/3 h-screen px-6 lg:px-16 xl:px-12 flex items-center justify-center">
        <div className="w-full h-100">
          <div className="p-8 space-y-6">
            <div className="text-center">
              {/* <a href="#" className="flex items-center justify-center mb-8 text-2xl font-semibold text-gray-900 dark:text-white">
                <img className="w-full mr-2" src="https://img.freepik.com/premium-vector/school-logo-design_706452-12.jpg" alt="logo" />
                Flowbite
              </a> */}
              <span className="flex items-center justify-center mb-8 text-8xl font-semibold text-prurple-900 dark:text-white">SMS</span>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Welcome back</h1>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-300">
                Manage Your Schools in seconds. Don't have an account?{' '}
                <a href="#" className="font-medium text-primary-600 hover:underline dark:text-primary-500">Sign up</a>
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Email</label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  placeholder="name@company.com"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  required
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                <input
                  type="password"
                  name="password"
                  id="password"
                  placeholder="••••••••"
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  required
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember"
                    type="checkbox"
                    className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 dark:focus:ring-primary-600 dark:ring-offset-gray-800"
                  />
                  <label htmlFor="remember" className="ml-2 text-sm text-gray-500 dark:text-gray-300">Remember me</label>
                </div>
                <a href="#" className="text-sm text-primary-600 hover:underline dark:text-primary-500">Forgot password?</a>
              </div>

              <button
                type="submit"
                className="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
              >
                Sign in to your account
              </button>

              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="flex-1 border-t border-gray-300 dark:border-gray-600"></div>
                  <span className="px-3 text-sm text-gray-500 dark:text-gray-400">or continue with</span>
                  <div className="flex-1 border-t border-gray-300 dark:border-gray-600"></div>
                </div>

                <div className="d-flex">
                  <button
                    type="button"
                    className="flex items-center justify-center w-full p-2.5 text-sm font-medium text-red-900  border  border-red-300 rounded-lg hover:bg-red-100 focus:ring-4 focus:ring-red-200 dark:bg-red-600 dark:text-white dark:border-red-600 dark:hover:bg-red-600"
                  >
                    <svg className="w-4 h-4 mr-2" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.24 10.285V14.4h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.574s3.345-7.574 7.439-7.574c2.33 0 3.891.989 4.785 1.849l3.254-3.138C18.189 1.186 15.479 0 12.24 0c-6.635 0-12 5.365-12 12s5.365 12 12 12c6.926 0 11.52-4.869 11.52-11.726 0-.788-.085-1.39-.189-1.989H12.24z" />
                    </svg>
                    Google
                  </button>
                </div>
              </div>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
}

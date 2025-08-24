import { useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import Image from 'next/image';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    // Check if user is already signed in
    getSession().then((session) => {
      if (session) {
        router.push('/dashboard');
      }
    });
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Invalid credentials');
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative px-4 sm:px-6">
      {/* Background Image */}
      <div className="fixed inset-0 bg-cover bg-center bg-no-repeat animate-subtle-zoom" style={{ backgroundImage: 'url(/images/background.png)' }}>
        <div className="absolute inset-0 bg-black/20 dark:bg-black/40"></div>
        {/* Mobile overlay for better readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent md:hidden"></div>
      </div>

      <div className="relative z-10 w-full max-w-sm sm:max-w-md">
        {/* Logo */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 from-green-500 via-emerald-500 to-teal-500 rounded-3xl shadow-2xl mb-4 sm:mb-6 animate-pulse">
            <Image
              src="/images/nidhimsg-logo.png"
              alt="Nidhi Msg Logo"
              width={100}
              height={100}
              className="rounded-xl w-full h-full object-cover"
            />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent animate-fade-in drop-shadow-lg">
            NidhiMsg
          </h1>
          <p className="text-gray-800 dark:text-gray-200 mt-2 text-base sm:text-lg animate-fade-in-delay font-medium drop-shadow-md">
            Professional messaging platform
          </p>
        </div>

        {/* Sign In Form */}
        <div className="glass p-6 sm:p-8 rounded-3xl shadow-2xl border border-white/30 dark:border-gray-700/50 backdrop-blur-md bg-white/90 dark:bg-gray-800/90">
          <h2 className="text-xl sm:text-2xl font-bold text-center text-gray-900 dark:text-white mb-4 sm:mb-6">
            Welcome Back
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2 drop-shadow-sm">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 sm:px-4 py-3 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/95 dark:bg-gray-700/95 text-gray-900 dark:text-white hover:border-green-300 dark:hover:border-green-500 shadow-lg text-base"
                placeholder="Enter your email"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-2 drop-shadow-sm">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 sm:px-4 py-3 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-white/95 dark:bg-gray-700/95 text-gray-900 dark:text-white hover:border-green-300 dark:hover:border-green-500 shadow-lg text-base"
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 text-center">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white font-semibold py-3 sm:py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 text-base"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Signing in...
                </div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
              Don't have an account?{' '}
              <span className="text-green-600 dark:text-green-400 font-medium">
                Contact administrator
              </span>
            </p>
          </div>
        </div>

        {/* Mobile Tips */}
        <div className="mt-6 text-center lg:hidden">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            💡 Tip: Use landscape mode for better experience on mobile
          </p>
        </div>
      </div>
    </div>
  );
}

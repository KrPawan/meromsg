import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';

export default function Dashboard() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the overview page after a short delay to show the loading state
    const timer = setTimeout(() => {
      router.push('/dashboard/overview');
    }, 1500);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 flex items-center justify-center">
      <div className="text-center">
        <div className="mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-green-400 via-emerald-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl mx-auto mb-6 overflow-hidden">
            <Image 
              src="/images/nidhimsg-logo.png" 
              alt="NidhiMsg Logo" 
              width={80} 
              height={80}
              className="object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-blue-600 bg-clip-text text-transparent mb-2">
            NidhiMsg
          </h1>
          <p className="text-gray-600">Professional Platform</p>
        </div>
        
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-6"></div>
        <p className="text-gray-600 text-lg">Loading your dashboard...</p>
        <p className="text-sm text-gray-500 mt-2">Redirecting to overview...</p>
      </div>
    </div>
  );
}
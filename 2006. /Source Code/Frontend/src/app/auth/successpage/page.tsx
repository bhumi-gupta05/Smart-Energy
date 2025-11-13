'use client';

import Link from 'next/link';
import { FiCheckCircle } from 'react-icons/fi';

export default function SuccessMessage() {
  return (
    <div className="flex flex-grow items-center justify-center min-h-screen bg-[#d0ede4] p-8">
      {/* Success Message Box */}
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8 border-2 border-black text-center">
        {/* Green Check Icon */}
        <FiCheckCircle className="text-green-500 w-16 h-16 mx-auto" />

        {/* Success Message */}
        <h2 className="text-3xl font-bold mt-4">Awesome!</h2>
        <p className="text-gray-700 mt-2">
          Your password has been reset successfully.<br />
          Use your new password to log in.
        </p>

        {/* Back to Login Button */}
        <Link href="/auth/login">
          <button className="mt-6 bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-900">
            Back to login
          </button>
        </Link>
      </div>
    </div>
  );
}

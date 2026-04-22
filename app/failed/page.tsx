"use client";

import Link from "next/link";

export default function FailedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
        <div className="text-6xl mb-4">❌</div>
        <h1 className="text-3xl font-bold text-red-600 mb-2">Payment Failed</h1>
        <p className="text-gray-600 mb-6">Unfortunately, your payment could not be processed.</p>
        <p className="text-sm text-gray-500 mb-8">Please try again or contact support if the problem persists.</p>
        <Link
          href="/"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold inline-block"
        >
          Return to Cart
        </Link>
      </div>
    </div>
  );
}
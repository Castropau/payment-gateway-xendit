"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function SuccessPage() {
  useEffect(() => {
    // Clear cart data when payment is successful
    localStorage.removeItem("cart");
    localStorage.removeItem("pendingCart");
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-green-50 p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-3xl font-bold text-green-600 mb-2">Payment Successful!</h1>
        <p className="text-gray-600 mb-6">Your order has been processed successfully.</p>
        <p className="text-sm text-gray-500 mb-8">Thank you for your purchase!</p>
        <Link
          href="/"
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold inline-block"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
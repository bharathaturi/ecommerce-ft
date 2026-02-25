import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const OrderConfirmationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { orderId, totalAmount, customerName } = location.state || {}; // Destructure safe access

  return (
    <div className="min-h-screen py-10 px-4 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white/95 backdrop-blur-sm border border-white/20 rounded-2xl shadow-xl p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <p className="text-sm font-semibold tracking-[0.2em] uppercase text-green-600 mb-2">
          Order Placed
        </p>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Thank you, {customerName || 'Customer'}!
        </h1>
        <p className="text-gray-600 mb-8 text-lg">
          Your order has been confirmed and will be shipped soon.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-left">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs uppercase tracking-wide text-gray-500">Order ID</p>
            <p className="text-lg font-bold text-indigo-600">#{orderId || 'N/A'}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs uppercase tracking-wide text-gray-500">Total Amount</p>
            <p className="text-lg font-bold text-gray-900">
              {totalAmount ? `Rs. ${Number(totalAmount).toFixed(2)}` : 'N/A'}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/my-orders')}
            className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
          >
            View My Orders
          </button>
          <button
            onClick={() => navigate('/products')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-lg hover:shadow-indigo-500/30"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;

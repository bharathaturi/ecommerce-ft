import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

export default function RazorpayCheckout({ amount, orderId, onSuccess, onError }) {
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const razorpayRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !amount || !orderId) return;

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: amount * 100, // Amount in paise
      currency: 'INR',
      name: 'EcomStore',
      description: `Order #${orderId}`,
      order_id: orderId,
      handler: function (response) {
        onSuccess(response);
      },
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
        contact: user?.phone || '',
      },
      theme: {
        color: '#6366f1', // indigo-500
      },
    };

    const rzp = new window.Razorpay(options);
    razorpayRef.current = rzp;

    rzp.on('payment.failed', function (response) {
      onError(response.error);
    });

    return () => {
      rzp.close();
    };
  }, [amount, orderId, isAuthenticated, user, onSuccess, onError]);

  const handlePayment = () => {
    if (razorpayRef.current) {
      razorpayRef.current.open();
    }
  };

  return (
    <button
      onClick={handlePayment}
      className="btn btn-primary w-full py-4 text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300"
      disabled={!isAuthenticated}
    >
      💳 Pay ₹{(amount || 0).toLocaleString()} Now
    </button>
  );
}

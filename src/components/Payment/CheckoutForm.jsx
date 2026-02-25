// components/Payment/CheckoutForm.jsx
import React, { useState } from 'react';
import paymentService from '../../services/api/paymentService';

const CheckoutForm = ({ order, onPaymentSuccess }) => {
  const [loading, setLoading] = useState(false);

  const loadRazorpay = (src) => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setLoading(true);
    
    try {
      // Load Razorpay SDK
      const res = await loadRazorpay("https://checkout.razorpay.com/v1/checkout.js");
      
      if (!res) {
        alert("Failed to load payment gateway");
        setLoading(false);
        return;
      }

      // Create payment order
      const response = await paymentService.createPaymentOrder(order.orderId);
      const razorpayOrderId = response.data.razorpayOrderId;

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: order.totalAmount * 100,
        currency: "INR",
        name: "E-Commerce Store",
        description: `Order #${order.orderNumber}`,
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            const verifyResponse = await paymentService.verifyPayment({
              orderId: order.orderId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            });
            
            onPaymentSuccess(verifyResponse.data);
          } catch (error) {
            alert("Payment verification failed");
          }
        },
        prefill: {
          name: order.shippingAddress.fullName,
          email: localStorage.getItem('user') ? 
            JSON.parse(localStorage.getItem('user')).email : '',
          contact: order.shippingAddress.phoneNumber
        },
        theme: {
          color: "#3399cc"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Payment error:', error);
      alert("Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handlePayment} 
      disabled={loading}
      className="pay-button"
    >
      {loading ? 'Processing...' : 'Pay Now with Razorpay'}
    </button>
  );
};

export default CheckoutForm;

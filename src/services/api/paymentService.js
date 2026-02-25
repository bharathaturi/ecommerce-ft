import API from './axios';

const paymentService = {
  createPaymentOrder: (orderId) => {
    return API.post('/payments/create-order', {
      orderId,
    });
  },

  verifyPayment: (paymentData) => {
    return API.post('/payments/verify', paymentData);
  },

  getPaymentDetails: (paymentId) => {
    return API.get(`/payments/${paymentId}`);
  },
};

export default paymentService;

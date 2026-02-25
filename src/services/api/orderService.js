import API from './axios';

const orderService = {
  createOrder: (orderData) => {
    return API.post('/orders/create', orderData);
  },

  getMyOrders: (page = 1, size = 10, status = null) => {
    return API.get('/orders', {
      params: {
        page,
        size,
        status,
      },
    });
  },

  getOrderById: (orderId) => {
    return API.get(`/orders/${orderId}`);
  },

  trackOrder: (orderId) => {
    return API.get(`/orders/${orderId}/track`);
  },

  cancelOrder: (orderId) => {
    return API.put(`/orders/${orderId}/cancel`);
  },
};

export default orderService;

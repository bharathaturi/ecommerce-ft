import API from './axios';

const cartService = {
  getCart: () => {
    return API.get('/cart');
  },

  addToCart: (productId, quantity) => {
    return API.post('/cart/add', {
      productId,
      quantity,
    });
  },

  updateCartItem: (cartItemId, quantity) => {
    return API.put(`/cart/items/${cartItemId}`, {
      quantity,
    });
  },

  removeFromCart: (cartItemId) => {
    return API.delete(`/cart/items/${cartItemId}`);
  },

  clearCart: () => {
    return API.delete('/cart');
  },
};

export default cartService;

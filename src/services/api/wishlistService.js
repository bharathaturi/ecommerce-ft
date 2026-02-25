import axios from './axios';

const wishlistService = {
    getWishlist: () => axios.get('/wishlist'),
    addToWishlist: (productId) => axios.post(`/wishlist/add/${productId}`),
    removeFromWishlist: (productId) => axios.delete(`/wishlist/remove/${productId}`),
};

export default wishlistService;

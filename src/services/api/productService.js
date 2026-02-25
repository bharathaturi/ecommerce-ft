import API from './axios';

const productService = {
  getAllProducts: (filters = {}, page = 1, size = 20) => {
    return API.get('/products', {
      params: {
        ...filters,
        page,
        size,
      },
    });
  },

  getProductById: (productId) => {
    return API.get(`/products/${productId}`);
  },

  searchProducts: (keyword, page = 1) => {
    return API.get('/products/search', {
      params: {
        keyword,
        page,
      },
    });
  },

  createProduct: (productData) => {
    return API.post('/admin/products', productData);
  },

  updateProduct: (productId, productData) => {
    return API.put(`/admin/products/${productId}`, productData);
  },

  deleteProduct: (productId) => {
    return API.delete(`/admin/products/${productId}`);
  },
};

export default productService;

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';
import productService from '../services/api/productService';
import wishlistService from '../services/api/wishlistService';

const ProductPage = () => {
  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    category: '',
    search: '',
  });
  const [currentPage, setCurrentPage] = useState(1);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    fetchProducts();
    if (user) {
      fetchWishlist();
    }
  }, [filters, currentPage, user]);

  const fetchWishlist = async () => {
    try {
      const response = await wishlistService.getWishlist();
      const wishlistIds = new Set(response.data.map(item => item.id));
      setWishlist(wishlistIds);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productService.getAllProducts(
        {
          minPrice: filters.minPrice || undefined,
          maxPrice: filters.maxPrice || undefined,
          category: filters.category || undefined,
          search: filters.search || undefined,
        },
        currentPage,
        12
      );
      // Backend returns a simple List<ProductDTO>, not a paginated response
      const data = response.data;
      setProducts(Array.isArray(data) ? data : data.content || []);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
    setCurrentPage(1);
  };

  const handleAddToCart = (product) => {
    dispatch(addToCart({
      product,
      quantity: 1,
    }));
    alert('Product added to cart!');
  };

  const handleToggleWishlist = async (e, product) => {
    e.stopPropagation();
    if (!user) {
      alert('Please login to use wishlist');
      navigate('/login');
      return;
    }

    try {
      if (wishlist.has(product.id)) {
        await wishlistService.removeFromWishlist(product.id);
        setWishlist(prev => {
          const newWishlist = new Set(prev);
          newWishlist.delete(product.id);
          return newWishlist;
        });
        alert('Product removed from wishlist');
      } else {
        await wishlistService.addToWishlist(product.id);
        setWishlist(prev => new Set(prev).add(product.id));
        alert('Product added to wishlist!');
      }
    } catch (error) {
      console.error('Failed to toggle wishlist:', error);
      alert('Failed to update wishlist');
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-4xl font-bold mb-8">Products</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="bg-white p-6 rounded-lg shadow h-fit">
            <h2 className="text-xl font-bold mb-4">Filters</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Search</label>
                <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  placeholder="Search products..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Min Price</label>
                <input
                  type="number"
                  name="minPrice"
                  value={filters.minPrice}
                  onChange={handleFilterChange}
                  placeholder="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Max Price</label>
                <input
                  type="number"
                  name="maxPrice"
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
                  placeholder="100000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">All Categories</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Fashion">Fashion</option>
                  <option value="Home">Home & Garden</option>
                </select>
              </div>

              <button
                onClick={() => setFilters({ minPrice: '', maxPrice: '', category: '', search: '' })}
                className="w-full bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Products Grid */}
          <div className="md:col-span-3">
            {loading ? (
              <div className="text-center py-12">Loading...</div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">No products found</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <div key={product.id} className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow overflow-hidden">
                    <div className="h-48 bg-white flex items-center justify-center overflow-hidden relative">
                      <img
                        src={product.imageUrl || 'https://placehold.co/600x400?text=No+Image'}
                        alt={product.name}
                        className="w-full h-full object-contain"
                      />
                      <button
                        className={`absolute top-2 right-2 p-2 rounded-full bg-white/90 shadow hover:bg-white transition-colors ${wishlist.has(product.id) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                          }`}
                        title={wishlist.has(product.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                        onClick={(e) => handleToggleWishlist(e, product)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill={wishlist.has(product.id) ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                        </svg>
                      </button>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-2">{product.name}</h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>

                      <div className="flex items-center justify-between mb-3">
                        <div>
                          {product.discountPrice ? (
                            <>
                              <span className="text-lg font-bold text-indigo-600">₹{product.discountPrice}</span>
                              <span className="text-xs text-gray-500 line-through ml-2">₹{product.price}</span>
                            </>
                          ) : (
                            <span className="text-lg font-bold text-indigo-600">₹{product.price}</span>
                          )}
                        </div>
                        <span className="text-yellow-500">⭐ {product.rating || 0}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="bg-gray-100 text-gray-800 px-3 py-2 rounded text-sm font-medium hover:bg-gray-200 transition-colors"
                        >
                          Add to Cart
                        </button>
                        <button
                          onClick={() => {
                            dispatch(addToCart({ product, quantity: 1 }));
                            navigate('/checkout');
                          }}
                          className="bg-indigo-600 text-white px-3 py-2 rounded text-sm font-medium hover:bg-indigo-700 transition-colors"
                        >
                          Buy Now
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
